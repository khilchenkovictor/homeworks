import mongoose from 'mongoose';

const commentsSchema = new mongoose.Schema({
    name: { type: String, required: true },
    text: { type: String, required: true },
    date: { type: Date, required: true },
});

export const Comment = mongoose.model('comments', commentsSchema);