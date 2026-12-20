
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const { Worker } = require("bullmq");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const redisConnection = require("../../config/redis");
const pool = require("../../config/db");

const { generateTransactionsCsv } = require("./report.csv");
const { ensureBucket, uploadReport } = require("./report.storage");

const LEASE_DURATION_SECONDS = 120;
const HEARTBEAT_INTERVAL_MS = 30_000;

const reportWorker = new Worker(
    "report-generation",

    async (job) => {
        const { reportJobId, tenantId } = job.data;

        // Every execution receives its own identity.
        const processingToken = crypto.randomUUID();

        let reportClaimed = false;
        let ownershipLost = false;

        let heartbeatTimer = null;
        let heartbeatInFlight = null;

        // Different executions cannot overwrite each other's CSV files.
        const localPath = path.resolve(
            __dirname,
            `../../../tmp/reports/report-${reportJobId}-${processingToken}.csv`
        );

        // Renew the lease while this execution owns the report.
        async function renewLease() {
            if (heartbeatInFlight) {
                return heartbeatInFlight;
            }

            heartbeatInFlight = (async () => {
                try {
                    const result = await pool.query(
                        `UPDATE report_jobs
                         SET lease_expires_at =
                             NOW() + INTERVAL '120 seconds'
                         WHERE id = $1
                           AND tenant_id = $2
                           AND status = 'PROCESSING'
                           AND processing_token = $3
                         RETURNING id`,
                        [reportJobId, tenantId, processingToken]
                    );

                    if (result.rows.length === 0) {
                        ownershipLost = true;

                        throw new Error(
                            `Worker lost ownership of report ${reportJobId}`
                        );
                    }

                } catch (error) {
                    ownershipLost = true;
                    throw error;
                } finally {
                    heartbeatInFlight = null;
                }
            })();

            return heartbeatInFlight;
        }

        function startHeartbeat() {
            heartbeatTimer = setInterval(() => {
                renewLease().catch((error) => {
                    console.error(
                        `Lease renewal failed for report ${reportJobId}:`,
                        error.message
                    );
                });
            }, HEARTBEAT_INTERVAL_MS);
        }

        async function stopHeartbeat() {
            if (heartbeatTimer) {
                clearInterval(heartbeatTimer);
                heartbeatTimer = null;
            }

            if (heartbeatInFlight) {
                await heartbeatInFlight.catch(() => { });
            }
        }

        function assertOwnership() {
            if (ownershipLost) {
                throw new Error(
                    `Worker no longer owns report ${reportJobId}`
                );
            }
        }

        try {
            // 1. Atomically claim the report.
            const result = await pool.query(
                `UPDATE report_jobs
                 SET
                    status = 'PROCESSING',
                    processing_token = $3,
                    lease_expires_at =
                            NOW() + ($4 * INTERVAL '1 second'),
                    started_at = COALESCE(started_at, NOW()),
                    error_message = NULL
                 WHERE id = $1
                   AND tenant_id = $2
                   AND (
                       status = 'QUEUED'
                       OR (
                           status = 'PROCESSING'
                           AND lease_expires_at IS NOT NULL
                           AND lease_expires_at < NOW()
                       )
                   )
                 RETURNING *`,
                [reportJobId, tenantId, processingToken, LEASE_DURATION_SECONDS]
            );

            if (result.rows.length === 0) {
                throw new Error(
                    `Report ${reportJobId} could not be claimed. ` +
                    `It may already be processing or in a terminal state.`
                );
            }

            reportClaimed = true;

            const report = result.rows[0];

            console.log(
                `Processing report ${report.id} with token ${processingToken}`
            );

            // TEMPORARY: Retry mechanism test
            // if (report.filters.testFailure === true) {
            //     throw new Error("TEST_FAILURE: Simulated report processing failure");
            // }
            // 2. Start renewing ownership.
            startHeartbeat();

            await fs.promises.mkdir(path.dirname(localPath), {
                recursive: true,
            });

            // 3. Generate CSV using PostgreSQL streaming.
            const csvResult = await generateTransactionsCsv(
                report,
                localPath
            );

            assertOwnership();

            console.log(
                `CSV generated: ${csvResult.totalRecords} records`
            );

            // 4. Upload the CSV to RustFS.
            await ensureBucket();

            assertOwnership();

            // Token-specific path prevents stale executions
            // from overwriting another execution's uploaded file.
            const objectKey =
                `tenants/${report.tenant_id}/reports/` +
                `${report.id}/attempts/${processingToken}/transactions.csv`;

            const uploadResult = await uploadReport(
                localPath,
                objectKey
            );

            assertOwnership();

            console.log("Report uploaded to RustFS:", objectKey);

            // Stop heartbeat before the final ownership-checked update.
            await stopHeartbeat();

            assertOwnership();

            // 5. Save metadata and mark COMPLETED.
            const completed = await pool.query(
                `UPDATE report_jobs
                 SET
                    status = 'COMPLETED',
                    file_key = $1,
                    file_size_bytes = $2,
                    total_records = $3,
                    completed_at = NOW(),
                    error_message = NULL,
                    processing_token = NULL,
                    lease_expires_at = NULL
                 WHERE id = $4
                   AND tenant_id = $5
                   AND status = 'PROCESSING'
                   AND processing_token = $6
                 RETURNING *`,
                [
                    uploadResult.objectKey,
                    uploadResult.fileSizeBytes,
                    csvResult.totalRecords,
                    report.id,
                    report.tenant_id,
                    processingToken,
                ]
            );

            if (completed.rows.length === 0) {
                throw new Error(
                    `Could not complete report ${report.id}: ownership lost`
                );
            }

            reportClaimed = false;

            console.log(`Report ${report.id} completed successfully`);

            return {
                success: true,
                reportJobId: report.id,
                status: "COMPLETED",
                totalRecords: csvResult.totalRecords,
                fileKey: uploadResult.objectKey,
            };

        } catch (error) {
            console.error(
                `Report ${reportJobId} attempt failed:`,
                error.message
            );

            await stopHeartbeat();

            if (reportClaimed) {
                try {
                    const attemptsExhausted =
                        job.attemptsMade + 1 >= (job.opts.attempts || 1);

                    const nextStatus = attemptsExhausted
                        ? "FAILED"
                        : "QUEUED";

                    const updated = await pool.query(
                        `UPDATE report_jobs
     SET
        status = $1::varchar,
        error_message = $2,
        completed_at = CASE
            WHEN $1::varchar = 'FAILED' THEN NOW()
            ELSE NULL
        END,
        processing_token = NULL,
        lease_expires_at = NULL
     WHERE id = $3
       AND tenant_id = $4
       AND status = 'PROCESSING'
       AND processing_token = $5
     RETURNING id, status`,
                        [
                            nextStatus,
                            error.message,
                            reportJobId,
                            tenantId,
                            processingToken,
                        ]
                    );

                    if (updated.rows.length === 0) {
                        console.warn(
                            `Report ${reportJobId}: failure update skipped; ` +
                            "this execution no longer owns the report."
                        );
                    } else {
                        console.log(
                            `Report ${reportJobId} status changed to ${nextStatus}`
                        );
                    }

                } catch (dbError) {
                    console.error(
                        "Could not update failed report:",
                        dbError.message
                    );
                }
            }

            throw error;

        } finally {
            await stopHeartbeat();

            // Remove only this execution's temporary file.
            await fs.promises.unlink(localPath).catch(() => { });
        }
    },

    {
        connection: redisConnection,
    }
);

reportWorker.on("completed", (job) => {
    console.log(`BullMQ job ${job.id} completed`);
});

reportWorker.on("failed", (job, error) => {
    console.error(
        `BullMQ job ${job?.id} failed:`,
        error.message
    );
});

reportWorker.on("error", (error) => {
    console.error("Worker error:", error);
});

console.log("Report worker is listening for jobs...");
