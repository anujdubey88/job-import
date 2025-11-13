import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import { logger } from '../utils/logger';

interface JobItem {
    title: string;
    link: string;
    jobId: string;
    pubDate: string;
    description: string;
    company: string;
    job_type: string;
    job_geo: string;
}

export interface ParsedJob {
    jobId: string;
    title: string;
    url: string;
    publicationDate: Date;
    description: string;
    companyName: string;
    jobType?: string;
    location?: string;
}

export const fetchAndParseJobs = async (url: string, retries = 3): Promise<ParsedJob[]> => {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            logger.debug(`Fetching attempt ${attempt}/${retries}`, { url });
            
            const response = await axios.get(url, {
                headers: { 
                    'Accept': 'application/xml, application/rss+xml, text/xml',
                    'User-Agent': 'Job-Importer-Bot/1.0'
                },
                timeout: 30000,
                validateStatus: (status) => status === 200
            });
            
            if (!response.data) {
                throw new Error('Empty response received from feed');
            }

            const parser = new XMLParser({
                ignoreAttributes: false,
                attributeNamePrefix: "@_",
                textNodeName: "#text",
                parseAttributeValue: true,
                trimValues: true
            });

            const jsonObj = parser.parse(response.data);

            let items: any[] = [];
            
            if (jsonObj.rss?.channel?.item) {
                items = Array.isArray(jsonObj.rss.channel.item) 
                    ? jsonObj.rss.channel.item 
                    : [jsonObj.rss.channel.item];
            } else if (jsonObj.feed?.entry) {
                items = Array.isArray(jsonObj.feed.entry) 
                    ? jsonObj.feed.entry 
                    : [jsonObj.feed.entry];
            }

            if (items.length === 0) {
                logger.warn('No items found in feed', { url });
                return [];
            }

            logger.info('Successfully parsed feed', { url, count: items.length });
            
            return items.map((item: any): ParsedJob => {
                let jobId = item.guid?.['#text'] || item.guid || item.link || item.id;
                if (typeof jobId === 'object' && jobId['#text']) {
                    jobId = jobId['#text'];
                }
                
                let pubDate = item.pubDate || item.published || item['dc:date'] || new Date().toISOString();
                
                let description = item.description || item.content || item.summary || item['content:encoded'] || '';
                if (typeof description === 'object' && description['#text']) {
                    description = description['#text'];
                }
                
                description = description.replace(/<[^>]*>/g, '').trim();
                
                let title = item.title || 'Untitled Job';
                if (typeof title === 'object' && title['#text']) {
                    title = title['#text'];
                }
                
                let url = item.link;
                if (typeof url === 'object') {
                    url = url['@_href'] || url['#text'] || '';
                }
                
                let companyName = item['job:company'] 
                    || item.company 
                    || item['dc:creator']
                    || item.author 
                    || 'Unknown Company';
                if (typeof companyName === 'object' && companyName['#text']) {
                    companyName = companyName['#text'];
                }
                
                let jobType = item['job:job_type'] || item.jobType || item.type || undefined;
                if (typeof jobType === 'object' && jobType['#text']) {
                    jobType = jobType['#text'];
                }
                
                let location = item['job:job_geo'] || item.location || item['job:location'] || undefined;
                if (typeof location === 'object' && location['#text']) {
                    location = location['#text'];
                }

                return {
                    jobId: String(jobId),
                    title: String(title).trim(),
                    url: String(url),
                    publicationDate: new Date(pubDate),
                    description: String(description).substring(0, 5000),
                    companyName: String(companyName).trim(),
                    jobType: jobType ? String(jobType).trim() : undefined,
                    location: location ? String(location).trim() : undefined,
                };
            });

        } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error during fetch');
            logger.error(`Fetch attempt ${attempt} failed`, { url, error: lastError.message });
            
            if (attempt < retries) {
                const delayMs = Math.pow(2, attempt) * 1000;
                logger.debug(`Retrying fetch`, { delayMs });
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }
        }
    }
    
    throw lastError || new Error(`Failed to fetch jobs from ${url} after ${retries} attempts`);
};
