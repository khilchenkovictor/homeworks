import mongoose from 'mongoose';

const commentsSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    date: { type: Date, default: Date.now },
});

commentsSchema.virtual('preview').get(function () {
    return this.text.length > 50 ? `${this.text.slice(0, 50)}...` : this.text;
});

commentsSchema.statics.findByAuthor = function (name, limit = 20) {
    return this.find({ name }).sort({ date: -1 }).limit(limit);
};

commentsSchema.set('toJSON', { virtuals: true });

commentsSchema.index({ name: 1 });
commentsSchema.index({ date: -1 });

export const Comment = mongoose.model('comments', commentsSchema);
