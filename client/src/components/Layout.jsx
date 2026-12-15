import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Bot, ChevronRight, GraduationCap, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/notes', label: 'My notes', icon: BookOpen },
  { to: '/chat', label: 'AI assistant', icon: Bot }
];

const pageNames = { '/dashboard': 'Overview', '/notes': 'My notes', '/chat': 'AI assistant', '/settings': 'Settings' };

export default function Layout() {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><GraduationCap size={23} strokeWidth={2.3} /></div>
          <div><div className="brand-name">CampusMate</div><div className="brand-caption">YOUR STUDY SPACE</div></div>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>{to === '/chat' && <span className="nav-new">AI</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-tip">
          <div className="tip-icon"><Bot size={17} /></div>
          <div className="tip-title">Study smarter</div>
          <p>Ask questions from your own notes and get quick explanations.</p>
          <NavLink to="/chat" onClick={() => setMobileOpen(false)}>Try CampusMate <ChevronRight size={14} /></NavLink>
        </div>

        <div className="sidebar-bottom">
          <NavLink to="/settings" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Settings size={18} /><span>Settings</span></NavLink>
          <div className="profile-row">
            <div className="avatar">{firstName.slice(0, 1).toUpperCase()}</div>
            <div className="profile-copy"><strong>{user?.name || 'Student'}</strong><span>{user?.email || 'College account'}</span></div>
            <button className="profile-logout" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="breadcrumb"><span>CampusMate</span><ChevronRight size={14} /><strong>{pageNames[location.pathname] || 'Workspace'}</strong></div>
          <div className="topbar-right"><span className="topbar-date">Your personal study companion</span><div className="topbar-avatar">{firstName.slice(0, 1).toUpperCase()}</div></div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="app-footer"><span>CampusMate</span><span>Learn with clarity. Keep everything in one place.</span></footer>
      </main>
    </div>
  );
}
