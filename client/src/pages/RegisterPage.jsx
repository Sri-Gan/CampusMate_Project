import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault(); setLoading(true);
    try { await signUp(form.name, form.email, form.password); navigate('/dashboard'); toast.success('Your account is ready!'); }
    catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="auth-screen">
      <div className="auth-visual"><div className="auth-brand"><div className="brand-mark"><GraduationCap size={23} /></div><span>CampusMate</span></div><div className="auth-visual-copy"><div className="eyebrow light">A BETTER WAY TO STUDY</div><h1>Your ideas.<br />Your notes.<br /><em>One space.</em></h1><p>Create your free workspace and keep your learning organised from day one.</p></div><div className="auth-visual-footer">BUILT FOR STUDENTS, MADE FOR CLARITY.</div></div>
      <div className="auth-form-side"><div className="auth-form-wrap"><div className="mobile-auth-brand"><div className="brand-mark"><GraduationCap size={22} /></div><b>CampusMate</b></div><div className="auth-kicker">GET STARTED</div><h2>Create your account</h2><p className="auth-subtitle">A fresh space for everything you're learning.</p>
        <form className="auth-form" onSubmit={submit}>
          <label className="field"><span>Full name</span><div className="input-icon-wrap"><UserRound size={17} /><input required minLength={2} maxLength={60} value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your name" /></div></label>
          <label className="field"><span>Email address</span><div className="input-icon-wrap"><Mail size={17} /><input required type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@college.edu" /></div></label>
          <label className="field"><span>Password</span><div className="input-icon-wrap"><LockKeyhole size={17} /><input required type="password" minLength={8} value={form.password} onChange={(event) => update('password', event.target.value)} placeholder="At least 8 characters" /></div></label>
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} <ArrowRight size={17} /></button>
        </form>
        <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
      </div><div className="auth-copyright">© 2026 CampusMate · Smart College Assistant</div></div>
    </div>
  );
}
