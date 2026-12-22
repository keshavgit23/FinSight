
const pool = require("../../config/db");
const reportQueue = require("./report.queue");
const createReportJob = async ({
    tenantId,
    reportType,
    format,
    filters,
}) => {
    // Separate merchant scope from transaction filters.
    console.log("Filters Before: ", filters);
    const {
        merchantId,
        ...transactionFilters
    } = filters;

    console.log("Filters after: ", filters);
    console.log("Transactional Filters: ", transactionFilters);
    const normalizedMerchantId =
        merchantId === undefined ? null : Number(merchantId);

    // Verify that the merchant belongs to this tenant.
    if (normalizedMerchantId !== null) {
        const merchantResult = await pool.query(
            `SELECT id
             FROM merchants
             WHERE id = $1
               AND tenant_id = $2`,
            [normalizedMerchantId, tenantId]
        );

        if (merchantResult.rows.length === 0) {
            return null;
        }
    }

    // Create the report job.
    const result = await pool.query(
        `INSERT INTO report_jobs (
            tenant_id,
            merchant_id,
            report_type,
            format,
            filters
        )
        VALUES ($1, $2, $3, $4, $5::jsonb)
        RETURNING
            id,
            tenant_id,
            merchant_id,
            report_type,
            format,
            status,
            filters,
            requested_at`,
        [
            tenantId,
            normalizedMerchantId,
            reportType,
            format,
            JSON.stringify(transactionFilters),
        ]
    );
    console.log("Result of reportJob insertion", result);

    const reportJob = result.rows[0];
    console.log("Report Job:", reportJob);

    try {
       const isQueued = await reportQueue.add(
            "generate-report",
            {
                reportJobId: reportJob.id,
                tenantId: reportJob.tenant_id,
            },
            {
                jobId: `report-${reportJob.id}`,
                attempts: 3,
                backoff: {
                    type: "exponential",
                    delay: 5000,
                },
            }
        );
        console.log("Queued: ", isQueued);
    } catch (error) {
        console.error("Failed to enqueue report:", error.message);

        throw new Error(
            `Report was created in database but could not be queued. Job ID: ${reportJob.id}`
        );
    }

    return reportJob;
};
const getReportHistory = async ({
    tenantId,
    limit = 20,
}) => {
    const result = await pool.query(
        `SELECT
            id,
            report_type,
            format,
            status,
            total_records,
            file_size_bytes,
            requested_at,
            started_at,
            completed_at,
            error_message
         FROM report_jobs
         WHERE tenant_id = $1
         ORDER BY requested_at DESC, id DESC
         LIMIT $2`,
        [tenantId, limit]
    );

    return result.rows;
};

const getReportById = async ({
    reportId,
    tenantId,
}) => {
    const result = await pool.query(
        `SELECT
            id,
            tenant_id,
            merchant_id,
            report_type,
            format,
            status,
            filters,
            file_key,
            file_size_bytes,
            total_records,
            error_message,
            requested_at,
            started_at,
            completed_at
         FROM report_jobs
         WHERE id = $1
           AND tenant_id = $2`,
        [reportId, tenantId]
    );

    return result.rows[0] || null;
};

const getMetrics = async ({
  tenantId,
  start_date,
  end_date,
  merchant_id,
}) => {
  const params = [tenantId];
  const conditions = ['tenant_id = $1'];

  // Add optional filters only if the caller provided them
  if (start_date) {
    params.push(start_date);
    conditions.push(`created_at >= $${params.length}`);
  }
  if (end_date) {
    params.push(end_date);
    conditions.push(`created_at <= $${params.length}`);
  }
  if (merchant_id) {
    params.push(merchant_id);
    conditions.push(`merchant_id = $${params.length}`);
  }

  const result = await pool.query(
    `SELECT 
       status, 
       COUNT(*)::int AS count,
       COALESCE(SUM(amount), 0)::numeric(18,2) AS volume
     FROM transactions
     WHERE ${conditions.join(' AND ')}
     GROUP BY status`,
    params
  );

  // Combine the rows into one clean summary object
  const summary = {
    total_count: 0,
    total_volume: 0,
    by_status: {
      SUCCESS: { count: 0, volume: 0 },
      FAILED: { count: 0, volume: 0 },
      PENDING: { count: 0, volume: 0 },
      CANCELLED: { count: 0, volume: 0 },
    },
  };

  for (const row of result.rows) {
    const vol = Number(row.volume);
    summary.total_count += row.count;
    summary.total_volume = Number((summary.total_volume + vol).toFixed(2));

    if (summary.by_status[row.status]) {
      summary.by_status[row.status] = { count: row.count, volume: vol };
    }
  }

  return summary;
};

module.exports = {
    createReportJob,
    getReportHistory,
    getReportById,
    getMetrics
};
