
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const path = require("path");
const { generateTransactionsCsv } = require("./report.csv");

async function test() {
    const report = {
        tenant_id: "1",
        merchant_id: "1",
        filters: {
            status: "SUCCESS",
            paymentMethod: "UPI",
        },
    };

    const outputPath = path.resolve(
        __dirname,
        "../../../tmp/reports/transactions-test.csv"
    );

    const result = await generateTransactionsCsv(
        report,
        outputPath
    );

    console.log("CSV generated successfully!");
    console.log("File:", result.outputPath);
    console.log("Total records:", result.totalRecords);
}

test().catch((error) => {
    console.error("CSV generation failed:", error);
});
