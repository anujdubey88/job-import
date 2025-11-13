import mongoose, { Schema, Document } from 'mongoose';

export interface IImportLog extends Document {
    fileName: string;
    status: 'processing' | 'completed' | 'failed';
    totalFetched: number;
    new: number;
    updated: number;
    failed: number;
    failures: { jobId: string; reason: string }[];
    startedAt: Date;
    completedAt?: Date;
}

const FailureSchema = new Schema({
    jobId: { type: String, required: true },
    reason: { type: String, required: true },
}, { _id: false });

const ImportLogSchema = new Schema<IImportLog>({
    fileName: { type: String, required: true },
    status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
    totalFetched: { type: Number, default: 0 },
    new: { type: Number, default: 0 },
    updated: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    failures: [FailureSchema],
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
}, { timestamps: true });

export default mongoose.model<IImportLog>('ImportLog', ImportLogSchema);
