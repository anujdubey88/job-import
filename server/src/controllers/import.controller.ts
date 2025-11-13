import { Request, Response } from 'express';
import { startNewImport } from '../services/import.service';
import ImportLog from '../models/ImportLog.model';
import { JOB_FEED_URLS } from '../constants';
import { logger } from '../utils/logger';

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_WINDOW = 10;

const checkRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const record = rateLimitMap.get(ip);
    
    if (!record || now > record.resetTime) {
        rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
        return true;
    }
    
    if (record.count >= MAX_REQUESTS_PER_WINDOW) {
        return false;
    }
    
    record.count++;
    return true;
};

export const triggerImport = async (req: Request, res: Response) => {
    try {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        if (!checkRateLimit(clientIp)) {
            return res.status(429).json({
                message: 'Too many requests. Please try again later.',
                retryAfter: 60
            });
        }

        let { url } = req.body;

        if (url && typeof url !== 'string') {
            return res.status(400).json({
                message: 'Invalid URL format. URL must be a string.'
            });
        }

        if (!url) {
            url = JOB_FEED_URLS[Math.floor(Math.random() * JOB_FEED_URLS.length)];
            logger.info('No URL provided, selected random', { url });
        }

        if (!JOB_FEED_URLS.includes(url)) {
            return res.status(400).json({
                message: 'The provided URL is not a valid or configured job source.',
                allowedUrls: JOB_FEED_URLS
            });
        }

        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const recentImport = await ImportLog.findOne({
            fileName: url,
            startedAt: { $gte: fiveMinutesAgo },
            status: { $in: ['processing', 'completed'] }
        });

        if (recentImport) {
            logger.info('Recent import exists, returning existing log', { url });
            return res.status(202).json({
                message: 'An import for this source was recently triggered',
                importLog: recentImport
            });
        }

        logger.info('Starting new import', { url });
        const importLog = await startNewImport(url);
        
        res.status(202).json({
            message: 'Import started successfully',
            importLog
        });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        logger.error('Failed to start import', error);
        res.status(500).json({
            message: 'Failed to start import process',
            error: process.env.NODE_ENV === 'development' ? errorMessage : undefined
        });
    }
};

export const getImportHistory = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const skip = (page - 1) * limit;

        const statusFilter = req.query.status as string;
        const query: any = {};
        
        if (statusFilter && ['processing', 'completed', 'failed'].includes(statusFilter)) {
            query.status = statusFilter;
        }

        const [logs, total] = await Promise.all([
            ImportLog.find(query)
                .sort({ startedAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            ImportLog.countDocuments(query)
        ]);

        res.status(200).json({
            data: logs,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        logger.error('Failed to get import history', error);
        res.status(500).json({
            message: 'Failed to retrieve import history',
            error: process.env.NODE_ENV === 'development' ? errorMessage : undefined
        });
    }
};
