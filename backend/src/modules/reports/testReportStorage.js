
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const path = require("path");

const {
    ensureBucket,
    uploadReport,
} = require("./report.storage");

async function test() {
    await ensureBucket();

    const localPath = path.resolve(
        __dirname,
        "../../../tmp/reports/transactions-test.csv"
    );

    const objectKey = "test/transactions-test.csv";

    const result = await uploadReport(
        localPath,
        objectKey
    );

    console.log("Upload successful!");
    console.log(result);
}

test().catch((error) => {
    console.error("Storage test failed:", error);
});
