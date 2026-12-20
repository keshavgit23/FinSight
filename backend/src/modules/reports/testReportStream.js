
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const { streamTransactions } = require("./report.stream");

async function test() {
    const report = {
        tenant_id: "1",
        merchant_id: "1",
        filters: {
            status: "SUCCESS",
            paymentMethod: "UPI",
        },
    };

    const result = await streamTransactions(report);

    let count = 0;

    try {
        for await (const row of result.stream) {
            count++;

            console.log("Transaction:", row);

            if (count === 3) {
                break;
            }
        }

        console.log("Rows read:", count);
    } finally {
        result.stream.destroy();
        result.release();
    }
}

test().catch(console.error);
