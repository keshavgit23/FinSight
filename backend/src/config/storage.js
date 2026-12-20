
const { S3Client } = require("@aws-sdk/client-s3");

const storage = new S3Client({
    endpoint: process.env.RUSTFS_ENDPOINT,
    region: "us-east-1",

    credentials: {
        accessKeyId: process.env.RUSTFS_ACCESS_KEY,
        secretAccessKey: process.env.RUSTFS_SECRET_KEY,
    },

    forcePathStyle: true,
});

module.exports = storage;
