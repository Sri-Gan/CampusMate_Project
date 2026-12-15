import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, FileText, Filter, MoreHorizontal, Plus, Search, Sparkles, Tag, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import NoteEditor from '../components/NoteEditor';
import Modal from '../components/Modal';

const palette = ['violet', 'blue', 'mint', 'amber', 'rose'];
const formatDate = (date) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date));

export default function NotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [editorOpen, setEditorOpen] = useState(searchParams.get('create') === '1');
  const [editing, setEditing] = useState(null);
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInput = useRef(null);

  const loadNotes = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      const result = await api.get(`/notes${params.toString() ? `?${params}` : ''}`);
      setNotes(result);
    } catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { const timer = setTimeout(loadNotes, 220); return () => clearTimeout(timer); }, [loadNotes]);
  useEffect(() => {
    if (searchParams.get('create') === '1') {
      setEditorOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const subjects = useMemo(() => ['All', ...new Set(notes.map((note) => note.subject).filter(Boolean))], [notes]);
  const visibleNotes = useMemo(() => subject === 'All' ? notes : notes.filter((note) => note.subject === subject), [notes, subject]);
  useEffect(() => { if (subject !== 'All' && !subjects.includes(subject)) setSubject('All'); }, [subject, subjects]);

  async function createSummary(note) {
    setSummarizing(note._id);
    try {
      const result = await api.post(`/notes/${note._id}/summarize`, {});
      setSummary({ ...result, title: note.title });
      toast.success(result.mode === 'gemini' ? 'AI summary generated.' : 'Offline summary created.');
      loadNotes();
    } catch (error) { toast.error(error.message); }
    finally { setSummarizing(''); }
  }

  async function deleteNote(note) {
    if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/notes/${note._id}`); toast.success('Note deleted.'); loadNotes(); }
    catch (error) { toast.error(error.message); }
  }

  function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const valid = /\.(txt|md|markdown)$/i.test(file.name);
    if (!valid) { toast.error('Import a .txt, .md, or .markdown file.'); event.target.value = ''; return; }
    if (file.size > 150 * 1024) { toast.error('File must be smaller than 150 KB.'); event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (content.trim().length < 10) { toast.error('This file does not contain enough text.'); return; }
      if (content.length > 30000) { toast.error('This file is longer than the 30,000-character note limit.'); return; }
      setEditing({ title: file.name.replace(/\.(txt|md|markdown)$/i, '').replace(/[-_]/g, ' '), subject: 'Imported', content, tags: ['imported'], color: palette[Math.floor(Math.random() * palette.length)] });
      setEditorOpen(true);
      toast.success('File loaded. Review it and save as a note.');
    };
    reader.onerror = () => toast.error('Could not read this file.');
    reader.readAsText(file);
    event.target.value = '';
  }

  return (
    <div className="page-stack">
      <section className="page-heading-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR KNOWLEDGE LIBRARY</div><h1>My notes</h1><p>All your study material, neatly in one place.</p></div><div className="heading-actions"><button className="button button-outline" onClick={() => fileInput.current?.click()}><Upload size={16} /> Import text</button><input ref={fileInput} hidden type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" onChange={importFile} /><button className="button button-primary" onClick={() => { setEditing(null); setEditorOpen(true); }}><Plus size={17} /> Add note</button></div></section>

      <div className="notes-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles, subjects, tags, or content…" /><kbd>⌕</kbd>{search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div><div className="subject-filter"><Filter size={15} /><select value={subject} onChange={(event) => setSubject(event.target.value)}><option value="All">All subjects</option>{subjects.filter((item) => item !== 'All').map((item) => <option key={item} value={item}>{item}</option>)}</select></div></div>

      <div className="notes-results-line"><span>{loading ? 'Loading notes…' : `${visibleNotes.length} ${visibleNotes.length === 1 ? 'note' : 'notes'} found`}</span><span><span className="result-dot" /> Private workspace</span></div>
      {loading ? <div className="notes-grid">{[1, 2, 3].map((n) => <div className="skeleton-card" key={n} />)}</div> : visibleNotes.length ? <div className="notes-grid">{visibleNotes.map((note) => <article className={`note-card note-tone-${note.color}`} key={note._id}>
          <div className="note-card-top"><div className="note-subject"><span className="subject-dot" />{note.subject || 'General'}</div><button className="note-more" aria-label={`More actions for ${note.title}`} onClick={() => setEditing(note)}><MoreHorizontal size={19} /></button></div>
          <h3>{note.title}</h3><p className="note-excerpt">{note.content.slice(0, 175)}{note.content.length > 175 ? '…' : ''}</p>
          <div className="note-tags">{(note.tags || []).slice(0, 3).map((tag) => <span key={tag}><Tag size={11} />{tag}</span>)}</div>
          {note.summary && <div className="saved-summary-indicator"><Sparkles size={12} /> Summary saved</div>}
          <div className="note-card-footer"><span>{formatDate(note.updatedAt)}</span><div className="note-card-actions"><button className="note-action" onClick={() => setEditing(note)}>Edit</button><button className="note-action note-action-ai" onClick={() => createSummary(note)} disabled={summarizing === note._id}>{summarizing === note._id ? <span className="mini-loader" /> : <Sparkles size={13} />} Summarise</button><button className="note-delete" onClick={() => deleteNote(note)} title="Delete note" aria-label="Delete note"><Trash2 size={14} /></button></div></div>
        </article>)}</div> : <div className="empty-state"><div className="empty-state-icon"><BookOpen size={27} /></div><h3>{search || subject !== 'All' ? 'No matching notes' : 'Your notes live here'}</h3><p>{search || subject !== 'All' ? 'Try another keyword or switch the subject filter.' : 'Add your first set of notes, or import a text file to begin building your study library.'}</p>{search || subject !== 'All' ? <button className="button button-outline" onClick={() => { setSearch(''); setSubject('All'); }}>Clear filters</button> : <button className="button button-primary" onClick={() => setEditorOpen(true)}><Plus size={16} /> Create your first note</button>}</div>}

      <div className="notes-bottom-tip"><Sparkles size={15} /><span><b>Study tip:</b> Add subject names and a few tags to make your notes easier to find with CampusMate.</span></div>
      {editorOpen && <NoteEditor note={editing} onClose={() => { setEditorOpen(false); setEditing(null); }} onSaved={loadNotes} />}
      {summary && <Modal title="Your study summary" onClose={() => setSummary(null)} wide><div className="summary-modal-title"><div className="summary-spark"><Sparkles size={17} /></div><div><strong>{summary.title}</strong><span>{summary.mode === 'gemini' ? 'Generated with Gemini' : 'Created with offline summariser'}</span></div></div><div className="summary-content">{summary.summary.split('\n').map((line, index) => line.trim() ? <p key={index}>{line}</p> : <div key={index} className="summary-gap" />)}</div><div className="modal-actions"><button className="button button-primary" onClick={() => setSummary(null)}>Done</button></div></Modal>}
    </div>
  );
}
