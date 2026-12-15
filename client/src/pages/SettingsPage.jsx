import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Bot, CheckCircle2, Cpu, Database, KeyRound, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [health, setHealth] = useState(null);
  useEffect(() => { api.get('/health').then(setHealth).catch(() => setHealth({ status: 'offline', aiAvailable: false })); }, []);

  function logout() { signOut(); toast.success('You have signed out.'); navigate('/login'); }

  return (
    <div className="page-stack">
      <section className="page-heading-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR ACCOUNT</div><h1>Settings</h1><p>Account details and application status.</p></div></section>
      <section className="settings-grid">
        <div className="settings-card"><div className="settings-card-heading"><div className="settings-icon"><UserRound size={19} /></div><div><h3>Profile</h3><p>Your CampusMate account</p></div></div><div className="profile-detail"><span>Full name</span><strong>{user?.name}</strong></div><div className="profile-detail"><span>Email address</span><strong>{user?.email}</strong></div><div className="profile-detail"><span>Account type</span><strong>Student</strong></div></div>
        <div className="settings-card"><div className="settings-card-heading"><div className="settings-icon settings-icon-blue"><Activity size={19} /></div><div><h3>System status</h3><p>Services connected to your workspace</p></div></div><div className="status-line"><div><Database size={16} /><span>Backend API</span></div><strong className={health?.status === 'ok' ? 'status-good' : 'status-wait'}>{health?.status === 'ok' ? 'Online' : health ? 'Offline' : 'Checking…'}</strong></div><div className="status-line"><div><Cpu size={16} /><span>MongoDB connection</span></div><strong className={health?.status === 'ok' ? 'status-good' : 'status-wait'}>{health?.databaseAvailable ? 'Connected' : health ? 'Unavailable' : 'Checking…'}</strong></div><div className="status-line"><div><Bot size={16} /><span>Gemini AI</span></div><strong className={health?.aiAvailable ? 'status-good' : 'status-neutral'}>{health?.aiAvailable ? 'Configured' : 'Offline fallback'}</strong></div><div className="system-note"><ShieldCheck size={15} /> {health?.aiAvailable ? 'Your AI requests are routed through the server.' : 'The note summariser and chat fallback work without an API key.'}</div></div>
        <div className="settings-card settings-security"><div className="settings-card-heading"><div className="settings-icon settings-icon-mint"><KeyRound size={19} /></div><div><h3>Privacy & security</h3><p>How your study data is handled</p></div></div><div className="security-point"><CheckCircle2 size={16} /><span>Passwords are stored as secure hashes.</span></div><div className="security-point"><CheckCircle2 size={16} /><span>Notes are scoped to your signed-in account.</span></div><div className="security-point"><CheckCircle2 size={16} /><span>Gemini API keys are kept on the backend.</span></div><div className="security-point"><CheckCircle2 size={16} /><span>Chat messages are not stored in MongoDB.</span></div></div>
      </section>
      <div className="settings-logout-row"><div><strong>Done studying for now?</strong><span>You can sign back in whenever you need your notes.</span></div><button className="button button-danger-ghost" onClick={logout}><LogOut size={16} /> Sign out</button></div>
      <div className="settings-footnote">For a real deployment, use HTTPS, an httpOnly cookie for authentication, and a production-grade secrets manager.</div>
    </div>
  );
}
