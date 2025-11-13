import mongoose, { Schema, Document } from 'mongoose';

export interface IJob extends Document {
    jobId: string;
    title: string;
    url: string;
    publicationDate: Date;
    description: string;
    companyName: string;
    jobType?: string;
    location?: string;
    createdAt: Date;
    updatedAt: Date;
}

const JobSchema = new Schema<IJob>({
    jobId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    url: { type: String, required: true },
    publicationDate: { type: Date, required: true },
    description: { type: String, required: true },
    companyName: { type: String },
    jobType: { type: String },
    location: { type: String },
}, { timestamps: true });

export default mongoose.model<IJob>('Job', JobSchema);