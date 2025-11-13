import ImportLog from '../models/ImportLog.model';
import { fetchAndParseJobs } from './jobFetcher.service';
import { jobQueue } from '../queues/jobProcessing.queue';
import { logger } from '../utils/logger';

export const startNewImport = async (url: string) => {
    logger.info('Starting new import process', { url });

    const importLog = new ImportLog({
        fileName: url,
        status: 'processing',
        startedAt: new Date(),
    });
    
    try {
        await importLog.save();
        logger.info('Created import log', { importLogId: importLog._id });
    } catch (error) {
        logger.error('Failed to create import log', error);
        throw new Error('Failed to create import log in database');
    }

    try {
        logger.info('Fetching jobs', { url });
        const jobs = await fetchAndParseJobs(url);
        
        if (!jobs || jobs.length === 0) {
            logger.warn('No jobs found', { url });
            importLog.status = 'completed';
            importLog.completedAt = new Date();
            await importLog.save();
            return importLog;
        }

        logger.info('Fetched jobs, adding to queue', { count: jobs.length });

        importLog.totalFetched = jobs.length;
        await importLog.save();

        const maxRetries = parseInt(process.env.MAX_JOB_RETRIES || '3', 10);
        const queueJobs = jobs.map(jobData => ({
            name: `job-${jobData.jobId}`,
            data: {
                importLogId: importLog._id,
                jobData,
            },
            opts: {
                attempts: maxRetries,
                backoff: {
                    type: 'exponential' as const,
                    delay: 2000,
                },
                removeOnComplete: {
                    age: 3600,
                    count: 1000,
                },
                removeOnFail: {
                    age: 86400,
                },
            }
        }));

        await jobQueue.addBulk(queueJobs);
        
        logger.info('Successfully added jobs to queue', { count: jobs.length, importLogId: importLog._id });

        return importLog;

    } catch (error) {
        logger.error('Error during import process', error);
        importLog.status = 'failed';
        importLog.completedAt = new Date();
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        importLog.failures.push({
            jobId: 'initial-fetch',
            reason: `Failed to fetch or queue jobs: ${errorMessage}`
        });
        
        try {
            await importLog.save();
        } catch (saveError) {
            logger.error('Failed to save error state', saveError);
        }
        
        throw error;
    }
};
