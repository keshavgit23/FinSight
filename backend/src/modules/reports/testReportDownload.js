
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../../.env"),
});

const fs = require("fs");
const path = require("path");
const { GetObjectCommand } = require("@aws-sdk/client-s3");

const storage = require("../../config/storage");

async function test() {
    const response = await storage.send(
        new GetObjectCommand({
            Bucket: process.env.RUSTFS_BUCKET,
            Key: "test/transactions-test.csv",
        })
    );

    const outputPath = path.resolve(
        __dirname,
        "../../../tmp/reports/downloaded-test.csv"
    );

    await fs.promises.mkdir(path.dirname(outputPath), {
        recursive: true,
    });

    await response.Body.pipe(
        fs.createWriteStream(outputPath)
    );

    console.log("Download successful!");
    console.log("Saved to:", outputPath);
}

test().catch(console.error);
