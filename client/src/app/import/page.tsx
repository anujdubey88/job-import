"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JOB_FEED_URLS } from '../../constants';
import { LoaderIcon, ArrowLeftIcon, FileDownIcon } from '../../components/icons/Icons';


const API_URL = 'http://localhost:4000/api';

export default function ImportPage() {
    const [selectedUrl, setSelectedUrl] = useState<string>('');
    const [isImporting, setIsImporting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleStartImport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUrl) {
            setError('Please select a job source to import.');
            return;
        }

        setIsImporting(true);
        setError(null);

        try {
            const response = await fetch(`${API_URL}/imports`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: selectedUrl }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to start import process.');
            }

            router.push('/?new_import=true');

        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setIsImporting(false);
        }
    };

    return (
        <div className="min-h-screen text-slate-800 dark:text-slate-200 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                 <div className="mb-6">
                    <Link href="/" className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                </div>
                <div className="bg-white dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Start a New Job Import</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Select a job source below to begin the import process.</p>
                    </div>
                    <form onSubmit={handleStartImport}>
                        <div className="p-6">
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
                                    <strong className="font-bold">Error: </strong>
                                    <span className="block sm:inline">{error}</span>
                                </div>
                            )}

                            <fieldset>
                                <legend className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4">Available Job Sources</legend>
                                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                    {JOB_FEED_URLS.map((url) => (
                                        <div key={url} className="relative flex items-start">
                                            <div className="flex h-6 items-center">
                                                <input
                                                    id={url}
                                                    aria-describedby={`${url}-description`}
                                                    name="job-source"
                                                    type="radio"
                                                    checked={selectedUrl === url}
                                                    onChange={() => setSelectedUrl(url)}
                                                    className="h-4 w-4 rounded-full border-gray-300 text-indigo-600 focus:ring-indigo-600"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm leading-6">
                                                <label htmlFor={url} className="font-medium text-gray-900 dark:text-white">
                                                    {url.replace('https://', '').replace('www.', '')}
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </fieldset>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800 px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                            <button
                                type="submit"
                                disabled={isImporting || !selectedUrl}
                                className="flex items-center justify-center gap-2 w-full sm:w-auto bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 disabled:bg-indigo-400 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed"
                            >
                                {isImporting ? (
                                    <>
                                        <LoaderIcon className="w-5 h-5 animate-spin" />
                                        <span>Starting...</span>
                                    </>
                                ) : (
                                    <>
                                        <FileDownIcon className="w-5 h-5" />
                                        <span>Start Import</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}