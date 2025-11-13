import connectDB from './config/db';
import { initializeWorker } from './workers/job.worker';
import { logger } from './utils/logger';

logger.info('Starting worker process');
logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);

let worker: any = null;

connectDB().then(() => {
    worker = initializeWorker();
    logger.info('Worker initialized and listening for jobs');
}).catch(err => {
    logger.error('Failed to connect to DB and start worker', err);
    process.exit(1);
});

const gracefulShutdown = async (signal: string) => {
    logger.info(`${signal} received. Starting graceful shutdown`);
    
    if (worker) {
        try {
            await worker.close();
            logger.info('Worker closed successfully');
        } catch (err) {
            logger.error('Error closing worker', err);
        }
    }
    
    process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', { reason, promise });
    process.exit(1);
});

