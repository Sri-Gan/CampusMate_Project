import { z } from 'zod';
import Note from '../models/Note.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { normalizeTags } from '../utils/textTools.js';

const noteFields = {
  title: z.string().trim().min(2).max(120),
  subject: z.string().trim().max(60).optional().default('General'),
  content: z.string().trim().min(10).max(30000),
  tags: z.array(z.string().trim().max(24)).max(8).optional().default([]),
  color: z.enum(['violet', 'blue', 'mint', 'amber', 'rose']).optional().default('violet')
};
const createSchema = z.object(noteFields);
const updateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  subject: z.string().trim().max(60).optional(),
  content: z.string().trim().min(10).max(30000).optional(),
  tags: z.array(z.string().trim().max(24)).max(8).optional(),
  color: z.enum(['violet', 'blue', 'mint', 'amber', 'rose']).optional()
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update.');

export const getNotes = asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };
  const search = String(req.query.search ?? '').trim().slice(0, 80);
  const subject = String(req.query.subject ?? '').trim().slice(0, 60);
  if (subject && subject !== 'All') filter.subject = subject;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matcher = new RegExp(escaped, 'i');
    filter.$or = [{ title: matcher }, { content: matcher }, { subject: matcher }, { tags: matcher }];
  }

  const notes = await Note.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
  return res.json({ data: notes });
});

export const createNote = asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid note details.' });
  const note = await Note.create({ ...parsed.data, tags: normalizeTags(parsed.data.tags), userId: req.user.id });
  return res.status(201).json({ data: note });
});

export const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, userId: req.user.id });
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  return res.json({ data: note });
});

export const updateNote = asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid note details.' });
  const updates = { ...parsed.data };
  if (updates.tags) updates.tags = normalizeTags(updates.tags);
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  return res.json({ data: note });
});

export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!note) return res.status(404).json({ message: 'Note not found.' });
  return res.json({ message: 'Note deleted successfully.' });
});

export const getStats = asyncHandler(async (req, res) => {
  const [total, subjects, recent] = await Promise.all([
    Note.countDocuments({ userId: req.user.id }),
    Note.distinct('subject', { userId: req.user.id }),
    Note.countDocuments({ userId: req.user.id, updatedAt: { $gte: new Date(Date.now() - 7 * 86400000) } })
  ]);
  return res.json({ data: { total, subjects: subjects.filter(Boolean).length, recent } });
});
