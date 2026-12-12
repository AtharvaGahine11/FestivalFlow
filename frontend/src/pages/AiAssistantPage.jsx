import React, { useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/ToastProvider';

const SUGGESTED = [
  'How many volunteers are available?',
  'Who has not checked in?',
  'Which activities need more volunteers?',
  'Which tasks are overdue?',
  'Show scheduled shifts',
  'Summarize the current festival status',
];

export default function AiAssistantPage() {
  const { addToast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am the FestivalFlow AI Assistant. Ask me about live volunteer availability, attendance, tasks, shifts, or festival status.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const ask = async (q) => {
    const query = (q || prompt).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setPrompt('');
    setLoading(true);
    try {
      const res = await api.askAi(query);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.answer, meta: `Source: ${res.dataSource}` },
      ]);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent)', marginBottom: 4 }}>
          Authorized Operations Copilot
        </div>
        <h1 style={{ margin: 0, fontSize: 24 }}>AI Festival Assistant</h1>
      </div>

      <div className="card" style={{ marginBottom: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {SUGGESTED.map((s) => (
          <button key={s} type="button" className="btn btn-sm" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 340 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: 12,
                background: m.role === 'user' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                fontSize: 13.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, fontSize: 11, color: 'var(--text-secondary)' }}>
                {m.role === 'assistant' && <Bot size={13} color="var(--accent-lime)" />}
                <span>{m.role === 'user' ? 'You' : 'FestivalFlow AI'}</span>
              </div>
              <div>{m.text}</div>
              {m.meta && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{m.meta}</div>}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}
        >
          <input
            type="text"
            className="input"
            placeholder="Ask about volunteers, attendance, tasks, or shifts..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Send size={14} /> {loading ? 'Thinking...' : 'Ask'}
          </button>
        </form>
      </div>
    </div>
  );
}
