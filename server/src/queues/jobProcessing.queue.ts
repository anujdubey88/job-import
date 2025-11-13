import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis';

export const JOB_PROCESSING_QUEUE_NAME = 'job-processing';

export const jobQueue = new Queue(JOB_PROCESSING_QUEUE_NAME, {
    connection: redisConnection,
});
