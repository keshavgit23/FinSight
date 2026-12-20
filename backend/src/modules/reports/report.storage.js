
const {
    CreateBucketCommand,
    HeadBucketCommand,
    PutObjectCommand,
    GetObjectCommand
} = require("@aws-sdk/client-s3");

const fs = require("fs");
const path = require("path");

const storage = require("../../config/storage");

const bucket = process.env.RUSTFS_BUCKET;

async function ensureBucket() {
    try {
        await storage.send(
            new HeadBucketCommand({
                Bucket: bucket,
            })
        );

        console.log(`Bucket already exists: ${bucket}`);
    } catch (error) {
        if (error.$metadata?.httpStatusCode !== 404 &&
            error.name !== "NotFound") {
            throw error;
        }

        await storage.send(
            new CreateBucketCommand({
                Bucket: bucket,
            })
        );

        console.log(`Bucket created: ${bucket}`);
    }
}

async function uploadReport(localPath, objectKey) {
    const fileStats = await fs.promises.stat(localPath);

    await storage.send(
        new PutObjectCommand({
            Bucket: bucket,
            Key: objectKey,
            Body: fs.createReadStream(localPath),
            ContentType: "text/csv",
            ContentLength: fileStats.size,
        })
    );

    return {
        bucket,
        objectKey,
        fileSizeBytes: fileStats.size,
    };
}

async function downloadReport(objectKey) {
    const response = await storage.send(
        new GetObjectCommand({
            Bucket: bucket,
            Key: objectKey,
        })
    );

    return response;
}
module.exports = {
    ensureBucket,
    uploadReport,
    downloadReport,
};
