import { useState } from 'react';
import { api } from '../lib/api';
import Modal from './Modal';
import toast from 'react-hot-toast';

const colors = ['violet', 'blue', 'mint', 'amber', 'rose'];

export default function NoteEditor({ note, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: note?.title || '',
    subject: note?.subject || '',
    content: note?.content || '',
    tags: (note?.tags || []).join(', '),
    color: note?.color || 'violet'
  });
  const [saving, setSaving] = useState(false);

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.content.trim().length < 10) return toast.error('Add at least 10 characters of note content.');
    setSaving(true);
    try {
      const payload = { ...form, title: form.title.trim(), subject: form.subject.trim() || 'General', tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean) };
      if (note?._id) await api.patch(`/notes/${note._id}`, payload);
      else await api.post('/notes', payload);
      toast.success(note?._id ? 'Note updated.' : 'Note saved to your hub.');
      onSaved();
      onClose();
    } catch (error) { toast.error(error.message); }
    finally { setSaving(false); }
  }

  return (
    <Modal title={note ? 'Edit note' : 'Create a note'} onClose={onClose} wide>
      <form className="note-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field"><span>Note title</span><input required minLength={2} maxLength={120} value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Signals and Systems — Fourier Transform" /></label>
          <label className="field"><span>Subject</span><input maxLength={60} value={form.subject} onChange={(event) => update('subject', event.target.value)} placeholder="e.g. Digital Signal Processing" /></label>
        </div>
        <label className="field"><span>Note content</span><textarea required minLength={10} maxLength={30000} rows={10} value={form.content} onChange={(event) => update('content', event.target.value)} placeholder="Paste or type your study notes here…" /></label>
        <div className="form-grid form-grid-bottom">
          <label className="field"><span>Tags <small>(comma-separated)</small></span><input value={form.tags} onChange={(event) => update('tags', event.target.value)} placeholder="formulas, important, unit 2" /></label>
          <div className="field"><span>Card colour</span><div className="color-picker">{colors.map((color) => <button key={color} type="button" aria-label={`${color} colour`} className={`color-dot color-${color} ${form.color === color ? 'selected' : ''}`} onClick={() => update('color', color)} />)}</div></div>
        </div>
        <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : note ? 'Save changes' : 'Save note'}</button></div>
      </form>
    </Modal>
  );
}
