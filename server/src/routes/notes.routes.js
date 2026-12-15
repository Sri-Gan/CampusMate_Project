import { Router } from 'express';
import { createNote, deleteNote, getNote, getNotes, getStats, updateNote } from '../controllers/notesController.js';
import { summarizeNote } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/stats', getStats);
router.get('/', getNotes);
router.post('/', createNote);
router.get('/:id', getNote);
router.patch('/:id', updateNote);
router.delete('/:id', deleteNote);
router.post('/:id/summarize', summarizeNote);

export default router;
