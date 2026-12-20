
const QueryStream = require("pg-query-stream");
const pool = require("../../config/db");
const { buildTransactionQuery } = require("./report.query");

async function streamTransactions(report) {
    const client = await pool.connect();

    try {
        const query = buildTransactionQuery(report);

        const transactionStream = client.query(
            new QueryStream(query.text, query.values, {
                batchSize: 100,
            })
        );

        return {
            stream: transactionStream,

            release: () => {
                client.release();
            },
        };
    } catch (error) {
        client.release();
        throw error;
    }
}

module.exports = { streamTransactions };
