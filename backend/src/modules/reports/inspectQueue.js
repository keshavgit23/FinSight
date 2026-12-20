
require("dotenv").config();

const { Queue } = require("bullmq");
const redisConnection = require("../../config/redis");

async function inspectQueue() {
    const queue = new Queue("report-generation", {
        connection: redisConnection,
    });

    try {
        const counts = await queue.getJobCounts(
            "wait",
            "active",
            "completed",
            "failed",
            "delayed"
        );

        console.log("\nQueue counts:");
        console.log(counts);

        const jobs = await queue.getJobs(
            ["wait", "active", "completed", "failed", "delayed"],
            0,
            49,
            true
        );

        console.log("\nJob details:");

       for (const job of jobs) {
    console.log({
        jobId: job.id,
        state: await job.getState(),
        attemptsMade: job.attemptsMade,
        failedReason: job.failedReason,
        returnValue: job.returnvalue,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
    });
}
    } finally {
        await queue.close();
    }
}

inspectQueue().catch(console.error);
