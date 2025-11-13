export interface ImportLog {
  _id: string;
  fileName: string;
  status: 'processing' | 'completed' | 'failed';
  totalFetched: number;
  new: number;
  updated: number;
  failed: number;
  failures: { jobId: string; reason: string }[];
  startedAt: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
