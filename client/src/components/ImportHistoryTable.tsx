"use client";

import React from 'react';
import { ImportLog } from '../types';
import { ClockIcon, ExternalLinkIcon, LoaderIcon, CheckCircleIcon, AlertCircleIcon } from './icons/Icons';

interface ImportHistoryTableProps {
  logs: ImportLog[];
  isLoading: boolean;
}

const ImportHistoryTable: React.FC<ImportHistoryTableProps> = ({ logs, isLoading }) => {
  
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const StatusIndicator: React.FC<{ status: 'processing' | 'completed' | 'failed' }> = ({ status }) => {
    switch (status) {
      case 'processing':
        return <span className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400"><LoaderIcon className="w-4 h-4 animate-spin" /> Processing</span>;
      case 'completed':
        return <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400"><CheckCircleIcon className="w-4 h-4" /> Completed</span>;
      case 'failed':
        return <span className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"><AlertCircleIcon className="w-4 h-4" /> Failed</span>;
      default:
        return null;
    }
  }

  const TableSkeleton = () => (
    <>
      {[...Array(5)].map((_, i) => (
         <tr key={i} className="animate-pulse">
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div></td>
            <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div></td>
          </tr>
      ))}
    </>
  );

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">File Name / URL</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Import Date & Time</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">New</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Updated</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Failed</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800/50 divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading ? <TableSkeleton /> : logs?.map((log) => (
              <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap">
                  <a href={log.fileName} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1.5 group">
                    <span className="truncate max-w-xs">{log.fileName.replace('https://', '')}</span>
                    <ExternalLinkIcon className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"/>
                  </a>
                </td>
                 <td className="px-6 py-4 whitespace-nowrap">
                  <StatusIndicator status={log.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-slate-900 dark:text-slate-200 flex items-center gap-2">
                    <ClockIcon className="w-4 h-4 text-slate-400"/>
                    {formatDate(log.startedAt)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300 font-semibold">{log.totalFetched.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 dark:text-green-400 font-semibold">{log.new.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-600 dark:text-amber-400 font-semibold">{log.updated.toLocaleString()}</td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${log.failed > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-300'}`}>{log.failed.toLocaleString()}</td>
              </tr>
            ))}
             {!isLoading && logs.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-12 px-6 text-slate-500 dark:text-slate-400">
                        No import history found.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ImportHistoryTable;