const { Queue } = require("bullmq");
const redisConnection = require("../../config/redis");

const reportQueue = new Queue("report-generation", {
    connection: redisConnection,
});

module.exports = reportQueue;