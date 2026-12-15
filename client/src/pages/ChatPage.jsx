import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUp, BookOpen, Bot, Check, Copy, MessageCircle, Plus, Sparkles, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../lib/api';

const suggestions = [
  'Explain the most important points in my notes',
  'Help me revise a topic for an exam',
  'Find notes related to sampling and aliasing',
  'What documents are generally needed for college admission?'

];

export default function ChatPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hey! I’m CampusMate, your study assistant. I can help explain concepts, find information in your saved notes, support revision, and share general college-admission guidance. What are you working on today?' }]);
  const [input, setInput] = useState(searchParams.get('ask') || '');
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState('checking');
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { if (searchParams.has('ask')) setSearchParams({}, { replace: true }); }, [searchParams, setSearchParams]);
  useEffect(() => { api.get('/health').then((health) => setMode(health.aiAvailable ? 'gemini' : 'offline')).catch(() => setMode('offline')); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, sending]);

  async function sendMessage(value = input) {
    const message = value.trim();
    if (!message || sending) return;
    const previous = messages;
    setInput('');
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setSending(true);
    try {
      const history = previous.slice(-6).map(({ role, content }) => ({ role, content }));
      const result = await api.post('/ai/chat', { message, history });
      setMode(result.mode);
      setMessages((current) => [...current, { role: 'assistant', content: result.answer, sources: result.sources || [], mode: result.mode }]);
    } catch (error) {
      toast.error(error.message);
      setMessages((current) => [...current, { role: 'assistant', content: 'I could not reach the assistant service. Please check that the backend is running and try again.' }]);
    } finally { setSending(false); inputRef.current?.focus(); }
  }

  function startNewChat() {
    setMessages([{ role: 'assistant', content: 'New conversation started. Ask me about your subjects or anything in your saved notes.' }]);
    setInput('');
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast.success('Copied to clipboard.'); }
    catch { toast.error('Clipboard access was blocked by the browser.'); }
  }

  return (
    <div className="chat-page page-stack">
      <section className="page-heading-row chat-page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR AI STUDY PARTNER</div><h1>AI assistant</h1><p>Ask freely. Learn at your own pace.</p></div><button className="button button-outline" onClick={startNewChat}><Plus size={16} /> New chat</button></section>
      <div className="chat-workspace">
        <div className="chat-main">
          <div className="chat-thread-top"><div className="chat-presence"><div className="chat-avatar"><Bot size={19} /></div><div><strong>CampusMate</strong><span><i /> {mode === 'gemini' ? 'Gemini configured' : mode === 'checking' ? 'Checking assistant…' : 'Offline assistant ready'}</span></div></div><div className="private-label"><span /> PRIVATE SESSION</div></div>
          <div className="chat-messages">
            {messages.map((message, index) => <div className={`message-row ${message.role === 'user' ? 'message-user' : ''}`} key={`${index}-${message.role}`}>
              <div className={`message-avatar ${message.role === 'user' ? 'message-avatar-user' : ''}`}>{message.role === 'user' ? <UserRound size={17} /> : <Bot size={18} />}</div>
              <div className="message-body"><div className="message-meta"><strong>{message.role === 'user' ? 'You' : 'CampusMate'}</strong><span>{message.role === 'user' ? 'YOU' : message.mode === 'gemini' ? 'AI RESPONSE' : 'STUDY ASSISTANT'}</span></div><div className="message-bubble">{message.content.split('\n').map((line, lineIndex) => <p key={lineIndex}>{line || '\u00a0'}</p>)}</div>{message.sources?.length > 0 && <div className="message-sources"><span><BookOpen size={12} /> Matched notes</span>{message.sources.map((source) => <div key={source.id}>{source.title}<small>{source.subject}</small></div>)}</div>}{message.role === 'assistant' && <button className="copy-answer" onClick={() => copyText(message.content)}><Copy size={13} /> Copy answer</button>}</div>
            </div>)}
            {sending && <div className="message-row"><div className="message-avatar"><Bot size={18} /></div><div className="message-body"><div className="message-meta"><strong>CampusMate</strong><span>THINKING</span></div><div className="typing-bubble"><i /><i /><i /></div></div></div>}
            <div ref={endRef} />
          </div>
          {messages.length < 3 && <div className="suggestion-area"><span>TRY ASKING</span><div>{suggestions.map((suggestion) => <button key={suggestion} onClick={() => sendMessage(suggestion)} disabled={sending}>{suggestion}<ArrowUp size={13} /></button>)}</div></div>}
          <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><div className="composer-spark"><Sparkles size={17} /></div><input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask a question about your studies…" maxLength={2000} disabled={sending} /><button type="submit" disabled={!input.trim() || sending} aria-label="Send message"><ArrowUp size={18} /></button></form>
          <div className="chat-disclaimer">CampusMate can make mistakes. Check important academic answers against your course material.</div>
        </div>
        <aside className="chat-side-panel"><div className="side-panel-icon"><Sparkles size={20} /></div><h3>Make your notes work harder.</h3><p>CampusMate can use your saved notes to give you more relevant answers.</p><div className="side-panel-divider" /><div className="side-benefit"><div><BookOpen size={16} /></div><span><b>Note-aware answers</b><small>Find relevant material from your library.</small></span></div><div className="side-benefit"><div><MessageCircle size={16} /></div><span><b>Clear explanations</b><small>Break down a topic into simple steps.</small></span></div><div className="side-benefit"><div><Check size={16} /></div><span><b>Revision support</b><small>Review definitions and key ideas.</small></span></div><div className="side-panel-note">Your conversations are session-only and are not saved to the database.</div></aside>
      </div>
    </div>
  );
}
