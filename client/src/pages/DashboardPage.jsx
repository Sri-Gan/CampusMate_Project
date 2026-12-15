import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Bot, Clock3, FileText, Plus, Search, Sparkles, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function formatDate(date) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(date));
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [stats, setStats] = useState({ total: 0, subjects: 0, recent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/notes'), api.get('/notes/stats')])
      .then(([allNotes, nextStats]) => { setNotes(allNotes.slice(0, 4)); setStats(nextStats); })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page-stack">
      <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR LEARNING, IN ONE PLACE</div><h1>{greeting}, {firstName}<span className="wave">✦</span></h1><p>Ready to make a little progress today?</p></div><button className="button button-primary" onClick={() => navigate('/notes?create=1')}><Plus size={17} /> New note</button></section>

      <section className="hero-card"><div className="hero-copy"><div className="hero-label"><Sparkles size={14} /> MEET YOUR STUDY SIDEKICK</div><h2>Good notes make<br />great ideas happen.</h2><p>Keep your study material organised, get quick summaries, and ask questions about what you've learned.</p><button className="hero-button" onClick={() => navigate('/chat')}>Ask CampusMate <ArrowRight size={16} /></button></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-glow"><Bot size={65} strokeWidth={1.15} /></div><div className="float-chip float-chip-one"><Sparkles size={14} /> Quick summaries</div><div className="float-chip float-chip-two"><BookOpen size={14} /> Your own notes</div><div className="float-chip float-chip-three"><span>✦</span> Ask anything</div></div></section>

      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon stat-violet"><FileText size={19} /></div><div className="stat-label">Total notes</div><div className="stat-number">{loading ? '—' : stats.total}</div><div className="stat-foot">Saved in your library</div></div>
        <div className="stat-card"><div className="stat-icon stat-blue"><BookOpen size={19} /></div><div className="stat-label">Subjects covered</div><div className="stat-number">{loading ? '—' : stats.subjects}</div><div className="stat-foot">Across your study topics</div></div>
        <div className="stat-card"><div className="stat-icon stat-mint"><TrendingUp size={19} /></div><div className="stat-label">Updated this week</div><div className="stat-number">{loading ? '—' : stats.recent}</div><div className="stat-foot">Notes you've revisited</div></div>
      </section>

      <section className="dashboard-lower"><div className="section-card recent-card"><div className="section-heading"><div><h3>Recently updated</h3><p>Your latest study material</p></div><button className="text-button" onClick={() => navigate('/notes')}>View all <ArrowRight size={15} /></button></div>
          {loading ? <div className="loading-line">Loading your notes…</div> : notes.length ? <div className="recent-list">{notes.map((note) => <button className="recent-note" key={note._id} onClick={() => navigate('/notes')}><div className={`recent-note-icon note-tone-${note.color}`}><FileText size={18} /></div><div className="recent-note-copy"><strong>{note.title}</strong><span>{note.subject || 'General'} · {formatDate(note.updatedAt)}</span></div><ArrowRight size={16} className="recent-arrow" /></button>)}</div> : <div className="empty-inline"><BookOpen size={24} /><strong>Your library is ready</strong><span>Create your first note to get started.</span><button className="text-button" onClick={() => navigate('/notes?create=1')}>Create a note <ArrowRight size={14} /></button></div>}
        </div>
        <div className="section-card prompt-card"><div className="prompt-top"><div className="prompt-icon"><Bot size={21} /></div><span className="online-pill"><span /> READY TO HELP</span></div><h3>Have a question?</h3><p>Ask CampusMate to explain a concept or find something inside your notes.</p><div className="prompt-examples"><button onClick={() => navigate('/chat?ask=Explain%20the%20most%20important%20ideas%20in%20my%20notes')}>“Explain my key ideas”</button><button onClick={() => navigate('/chat?ask=Help%20me%20revise%20for%20an%20exam')}>“Help me revise”</button></div><button className="button button-outline full-button" onClick={() => navigate('/chat')}>Start a conversation <ArrowRight size={16} /></button></div></section>
      <div className="dashboard-note"><Clock3 size={15} /> Your notes stay private to your account. Keep them clear, searchable, and easy to revisit.</div>
    </div>
  );
}
