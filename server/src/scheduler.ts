import cron from 'node-cron';
import { JOB_FEED_URLS } from './constants';
import { startNewImport } from './services/import.service';

export const startScheduler = () => {
  // Schedule a task to run at the beginning of every hour ('0 * * * *').
  cron.schedule('0 * * * *', async () => {
    console.log('-------------------------------------------');
    console.log(`[${new Date().toISOString()}] Running hourly job import task...`);
    
    for (const url of JOB_FEED_URLS) {
      try {
        console.log(`[Cron] Triggering import for: ${url}`);
        await startNewImport(url);
      } catch (error) {
        console.error(`[Cron] Failed to trigger import for ${url}:`, error);
        // Continue to the next URL even if one fails
      }
    }
    console.log(`[${new Date().toISOString()}] Hourly job import task finished.`);
    console.log('-------------------------------------------');
  });

  console.log('🕒 Cron scheduler initialized. Waiting for the top of the hour to run imports.');
};
