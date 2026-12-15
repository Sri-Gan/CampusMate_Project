import { z } from 'zod';
import Note from '../models/Note.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { extractiveSummary, findRelevantNotes, isNotesOverviewRequest, offlineAnswer, offlineConversationalAnswer } from '../utils/textTools.js';
import { generateWithGemini, isGeminiConfigured } from '../services/aiService.js';

const chatSchema = z.object({
  message: z.string().trim().min(2).max(2000),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) })).max(8).optional().default([])
});

export const chat = asyncHandler(async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Enter a message first.' });

  const notes = await Note.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(100).lean();
  const directAnswer = offlineConversationalAnswer(parsed.data.message);
  const relevant = isNotesOverviewRequest(parsed.data.message)
    ? notes.slice(0, 8)
    : findRelevantNotes(notes, parsed.data.message, 4);
  const noteContext = relevant.map((note, index) =>
    `[${index + 1}] ${note.title} | Subject: ${note.subject}\n${note.content.slice(0, 3500)}`
  ).join('\n\n');
  const history = parsed.data.history.slice(-6).map((item) => `${item.role}: ${item.content}`).join('\n');

  let answer = directAnswer;
  let mode = 'offline';
  if (!answer && isGeminiConfigured()) {
    try {
      answer = await generateWithGemini(
        'You are CampusMate, a careful college study assistant. Prefer the student\'s supplied notes when answering academic questions. Do not claim a fact is in the notes unless it is. If the notes do not contain enough information, say so clearly and then give a brief general explanation only when safe. Never invent institution-specific admission dates, fee amounts, attendance rules, or policies. Use clear, student-friendly language and concise steps.',
        `Student's saved notes (may be empty):\n${noteContext || 'No matching saved notes were found.'}\n\nRecent conversation:\n${history || 'None'}\n\nStudent's question: ${parsed.data.message}`
      );
      mode = 'gemini';
    } catch (error) {
      console.error('Gemini chat request failed; using offline fallback:', error.message);
    }
  }

  if (!answer) answer = offlineAnswer(parsed.data.message, relevant.length ? relevant : notes);
  return res.json({
    data: {
      answer,
      mode,
      sources: relevant.map((note) => ({ id: note._id, title: note.title, subject: note.subject }))
    }
  });
});

export const summarizeNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, userId: req.user.id });
  if (!note) return res.status(404).json({ message: 'Note not found.' });

  let summary = null;
  let mode = 'offline';
  if (isGeminiConfigured()) {
    try {
      summary = await generateWithGemini(
        'Summarize study notes for a college student. Preserve important definitions, formulas, conditions, and technical terms. Use a short heading and clear bullet points. Do not add information that is absent from the source.',
        `Create a concise but useful study summary of these notes.\n\nTitle: ${note.title}\nSubject: ${note.subject}\n\n${note.content.slice(0, 24000)}`
      );
      mode = 'gemini';
    } catch (error) {
      console.error('Gemini summary request failed; using offline fallback:', error.message);
    }
  }

  if (!summary) summary = extractiveSummary(note.content, 5);
  note.summary = summary;
  await note.save();
  return res.json({ data: { summary, mode, noteId: note._id } });
});
