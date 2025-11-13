import { Worker, Job } from 'bullmq';
import mongoose from 'mongoose';
import { redisConnection } from '../config/redis';
import { JOB_PROCESSING_QUEUE_NAME } from '../queues/jobProcessing.queue';
import JobModel from '../models/Job.model';
import ImportLog from '../models/ImportLog.model';
import { logger } from '../utils/logger';

interface JobData {
    importLogId: mongoose.Types.ObjectId;
    jobData: {
        jobId: string;
        title: string;
        url: string;
        publicationDate: Date;
        description: string;
        companyName: string;
        jobType?: string;
        location?: string;
    };
}

const processor = async (job: Job<JobData>) => {
    const { importLogId, jobData } = job.data;

    try {
        const result = await JobModel.findOneAndUpdate(
            { jobId: jobData.jobId },
            { $set: jobData },
            { upsert: true, new: true, runValidators: true }
        );

        const isNew = result.createdAt.getTime() === result.updatedAt.getTime();

        if (isNew) {
            await ImportLog.updateOne({ _id: importLogId }, { $inc: { new: 1 } });
        } else {
            await ImportLog.updateOne({ _id: importLogId }, { $inc: { updated: 1 } });
        }

    } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown processing error';
        logger.error(`Failed to process job ${job.id}`, { importLogId, reason });
        await ImportLog.updateOne(
            { _id: importLogId },
            { 
                $inc: { failed: 1 },
                $push: { failures: { jobId: jobData.jobId, reason } }
            }
        );
    } finally {
        const importLog = await ImportLog.findById(importLogId);
        if (importLog && (importLog.new + importLog.updated + importLog.failed) === importLog.totalFetched) {
            await ImportLog.updateOne(
                { _id: importLogId, status: 'processing' }, 
                { status: 'completed', completedAt: new Date() }
            );
            logger.info('Import run completed', { importLogId });
        }
    }
};

export const initializeWorker = () => {
    const concurrency = parseInt(process.env.QUEUE_CONCURRENCY || '5', 10);
    const maxRate = parseInt(process.env.QUEUE_MAX_RATE || '100', 10);
    const rateDuration = parseInt(process.env.QUEUE_RATE_DURATION || '1000', 10);
    
    logger.info('Initializing worker', { concurrency, maxRate, rateDuration });

    const worker = new Worker<JobData>(JOB_PROCESSING_QUEUE_NAME, processor, {
        connection: redisConnection,
        concurrency,
        limiter: {
            max: maxRate,
            duration: rateDuration,
        },
        settings: {
            backoffStrategy: (attemptsMade: number) => {
                const backoffDelay = parseInt(process.env.RETRY_BACKOFF_DELAY || '5000', 10);
                return Math.min(backoffDelay * Math.pow(2, attemptsMade), 60000);
            },
        },
    });

    worker.on('completed', (job: Job) => {
        logger.debug(`Job completed`, { jobId: job.id });
    });

    worker.on('failed', (job, err) => {
        if (job) {
            const attemptsLeft = (job.opts.attempts || 0) - (job.attemptsMade || 0);
            logger.error(`Job failed`, { jobId: job.id, error: err.message, attemptsLeft });
        } else {
            logger.error('Job failed', { error: err.message });
        }
    });

    worker.on('error', err => {
        logger.error('Worker error', err);
    });
    
    worker.on('stalled', (jobId: string) => {
        logger.warn('Job stalled', { jobId });
    });

    logger.info('Worker ready and listening for jobs');
    
    return worker;
};
