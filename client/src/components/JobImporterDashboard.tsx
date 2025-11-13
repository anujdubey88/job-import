"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ImportLog } from '../types';
import StatCard from './StatCard';
import ImportHistoryTable from './ImportHistoryTable';
import { FileDownIcon, RocketIcon, SigmaIcon, AlertCircleIcon, CheckCircleIcon, RefreshCwIcon } from './icons/Icons';

const API_URL = 'http://localhost:4000/api';

const JobImporterDashboard: React.FC = () => {
  const [logs, setLogs] = useState<ImportLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const pollingRef = useRef<number | null>(null);

  const fetchLogs = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/imports`);
      if (!response.ok) {
        throw new Error('Failed to fetch import logs. Is the backend server running?');
      }
      const result = await response.json();
      const data: ImportLog[] = Array.isArray(result) ? result : (result.data || []);
      setLogs(data);

      const isStillProcessing = data.some(log => log.status === 'processing');
      if (!isStillProcessing && pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      } else if (isStillProcessing && !pollingRef.current) {
        pollingRef.current = window.setInterval(fetchLogs, 2000);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    
    if(typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('new_import')) {
       if (!pollingRef.current) {
        pollingRef.current = window.setInterval(fetchLogs, 2000);
      }
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [fetchLogs]);

  const latestLog = logs.length > 0 ? logs[0] : null;
  const summaryStats = latestLog ? {
      total: latestLog.totalFetched,
      new: latestLog.new,
      updated: latestLog.updated,
      failed: latestLog.failed
  } : { total: 0, new: 0, updated: 0, failed: 0 };
  
  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <RocketIcon className="w-8 h-8 text-indigo-500" />
              Job Importer Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Live monitoring of job import processes and history. Imports are also run automatically every hour.
            </p>
          </div>
           <Link 
              href="/import"
              className="mt-4 sm:mt-0 flex items-center justify-center gap-2 w-full sm:w-auto bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900"
            >
              <FileDownIcon className="w-5 h-5" />
              <span>Request New Import</span>
          </Link>
        </header>

        {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-slate-700 dark:text-slate-300">Latest Run Summary</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Jobs" value={summaryStats.total.toLocaleString()} icon={<SigmaIcon className="w-7 h-7 text-sky-500" />} />
                <StatCard title="New Records" value={summaryStats.new.toLocaleString()} icon={<CheckCircleIcon className="w-7 h-7 text-green-500" />} />
                <StatCard title="Updated Records" value={summaryStats.updated.toLocaleString()} icon={<RefreshCwIcon className="w-7 h-7 text-amber-500" />} />
                <StatCard title="Failed Records" value={summaryStats.failed.toLocaleString()} icon={<AlertCircleIcon className="w-7 h-7 text-red-500" />} />
            </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4 text-slate-700 dark:text-slate-300">Import History</h2>
          <ImportHistoryTable logs={logs} isLoading={loading} />
        </section>
      </div>
    </div>
  );
};

export default JobImporterDashboard;