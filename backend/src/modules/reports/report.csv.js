
const fs = require("fs");
const path = require("path");
const { pipeline } = require("stream/promises");
const { stringify } = require("csv-stringify");

const { streamTransactions } = require("./report.stream");

async function generateTransactionsCsv(report, outputPath) {
    const result = await streamTransactions(report);

    let totalRecords = 0;

    try {
        await fs.promises.mkdir(path.dirname(outputPath), {
            recursive: true,
        });

        const csvStream = stringify({
            header: true,
            columns: [
                "id",
                "provider_name",
                "provider_transaction_id",
                "amount",
                "currency",
                "payment_method",
                "status",
                "failure_code",
                "failure_reason",
                "created_at",
                "succeeded_at",
            ],
        });

        result.stream.on("data", () => {
            totalRecords++;
        });

        const fileStream = fs.createWriteStream(outputPath);

        const { Transform } = require("stream");

        const formatRows = new Transform({
            objectMode: true,

            transform(row, encoding, callback) {
                row.created_at = row.created_at?.toISOString() ?? "";
                row.succeeded_at = row.succeeded_at?.toISOString() ?? "";

                callback(null, row);
            },
        });
        await pipeline(
            result.stream,
            formatRows,
            csvStream,
            fileStream
        );

        return {
            outputPath,
            totalRecords,
        };
    } finally {
        result.release();
    }
}

module.exports = { generateTransactionsCsv };
