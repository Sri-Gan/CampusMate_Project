import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    subject: { type: String, trim: true, maxlength: 60, default: 'General' },
    content: { type: String, required: true, trim: true, minlength: 10, maxlength: 30000 },
    tags: { type: [{ type: String, trim: true, maxlength: 24 }], default: [], validate: [(v) => v.length <= 8, 'A note can have at most 8 tags.'] },
    color: { type: String, enum: ['violet', 'blue', 'mint', 'amber', 'rose'], default: 'violet' },
    summary: { type: String, default: '' }
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, updatedAt: -1 });
noteSchema.index({ title: 'text', content: 'text', subject: 'text', tags: 'text' });

export default mongoose.model('Note', noteSchema);
