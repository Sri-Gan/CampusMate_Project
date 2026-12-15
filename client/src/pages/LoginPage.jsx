import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, LockKeyhole, Mail, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('demo@college.edu');
  const [password, setPassword] = useState('CampusMate@123');
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault(); setLoading(true);
    try { await signIn(email, password); navigate('/dashboard'); toast.success('Welcome back!'); }
    catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="auth-screen">
      <div className="auth-visual">
        <div className="auth-brand"><div className="brand-mark"><GraduationCap size={23} /></div><span>CampusMate</span></div>
        <div className="auth-visual-copy"><div className="eyebrow light"><Sparkles size={14} /> YOUR PERSONAL STUDY COMPANION</div><h1>Make every<br />study session<br /><em>count.</em></h1><p>Your notes, your questions, and a little AI help — all in one calm workspace.</p></div>
        <div className="auth-feature-stack"><div className="auth-feature"><div><BookOpen size={17} /></div><span>Organise all your notes</span></div><div className="auth-feature"><div><Sparkles size={17} /></div><span>Turn long notes into summaries</span></div><div className="auth-feature"><div><ArrowRight size={17} /></div><span>Ask questions and learn faster</span></div></div>
        <div className="auth-visual-footer">BUILT FOR STUDENTS, MADE FOR CLARITY.</div>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap"><div className="mobile-auth-brand"><div className="brand-mark"><GraduationCap size={22} /></div><b>CampusMate</b></div><div className="auth-kicker">WELCOME BACK</div><h2>Sign in to your space</h2><p className="auth-subtitle">Pick up right where you left off.</p>
          <form className="auth-form" onSubmit={submit}>
            <label className="field"><span>Email address</span><div className="input-icon-wrap"><Mail size={17} /><input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" /></div></label>
            <label className="field"><span>Password</span><div className="input-icon-wrap"><LockKeyhole size={17} /><input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></div></label>
            <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button>
          </form>
          <div className="demo-credentials"><div><Sparkles size={15} /> DEMO ACCOUNT</div><p><b>demo@college.edu</b><br />CampusMate@123</p><small>Seed the demo account from the backend before using these credentials.</small></div>
          <div className="auth-switch">New to CampusMate? <Link to="/register">Create an account</Link></div>
        </div>
        <div className="auth-copyright">© 2026 CampusMate · Smart College Assistant</div>
      </div>
    </div>
  );
}
