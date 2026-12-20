const reportQueue = require("./report.queue");

const checkQueue = async () => {
    const waitingJobs = await reportQueue.getWaiting();

    console.log("Waiting jobs:", waitingJobs.length);

    waitingJobs.forEach((job) => {
        console.log({
            id: job.id,
            name: job.name,
            data: job.data,
        });
    });

    await reportQueue.close();
};

checkQueue();