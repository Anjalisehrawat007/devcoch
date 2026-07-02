import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { Send, CheckCircle, Clock, Code2, MessageSquare } from 'lucide-react';
import styles from './InterviewSession.module.css';

const Message = ({ msg }) => (
  <div className={`${styles.message} ${msg.role === 'user' ? styles.userMsg : styles.aiMsg}`}>
    <div className={styles.msgHeader}>
      <span className={styles.msgRole}>{msg.role === 'user' ? 'You' : '🤖 Alex (Interviewer)'}</span>
    </div>
    <div className={styles.msgContent}>{msg.content}</div>
  </div>
);

export default function InterviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('python');
  const [output, setOutput] = useState('');

const templates = {
  python: `def twoSum(nums, target):
    pass`,

  javascript: `function twoSum(nums, target) {

}`,

  java: `class Solution {
    public int[] twoSum(int[] nums, int target) {

    }
}`,

  cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {

    }
};`
};
  //const [code, setCode] = useState('// Write your solution here\n');
  const [code, setCode] = useState(templates.python);
  const [sending, setSending] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'code'
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(Date.now());

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    axios.get(`/api/sessions/${id}`)
      .then(res => {
        setSession(res.data);
        setMessages(res.data.messages || []);
        // Auto-greet if no messages
        if (!res.data.messages?.length) sendGreeting(res.data.question);
      })
      .catch(() => navigate('/questions'));
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [started]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const sendGreeting = async (question) => {
    const greetMsg = `Hello! I'm Alex, a senior engineer at Google. Today we'll be working on: **${question.title}**.\n\nHere's the problem:\n\n${question.description}\n\nTake your time to read it. When you're ready, walk me through your approach.`;
    const aiMessage = { role: 'assistant', content: greetMsg, timestamp: new Date() };
    setMessages([aiMessage]);
    await axios.post(`/api/sessions/${id}/save-message`, { content: greetMsg });
  };

  const sendMessage = async () => {
    const content = input.trim();
    if (!content || sending) return;

    const userMsg = { role: 'user', content, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);
    setStreamingText('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/sessions/${id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ content })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'delta') {
                fullText += data.text;
                setStreamingText(fullText);
              } else if (data.type === 'done') {
                setStreamingText('');
                const aiMsg = { role: 'assistant', content: fullText, timestamp: new Date() };
                setMessages(prev => [...prev, aiMsg]);
                await axios.post(`/api/sessions/${id}/save-message`, { content: fullText });
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };
  const runCode = async () => {
  try {
    const res = await axios.post('/api/compiler/run', {
      source_code: code,
      language: language
    });

    setOutput(
      res.data.run?.output ||
      res.data.compile?.output ||
      'No output'
    );
  } catch (err) {
    console.error(err);

    setOutput(
      err.response?.data?.message ||
      err.message ||
      'Execution failed'
    );
  }
};

  const completeSession = async () => {
    setCompleting(true);
    try {
      await axios.post(`/api/sessions/${id}/complete`, {
        duration: elapsed,
        //userAnswer: code
        userAnswer: `
Language: ${language}

${code}
`
      });
      navigate(`/session/${id}/review`);
    } catch (err) {
      alert('Failed to complete session');
    } finally {
      setCompleting(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  if (!session) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" /></div>;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className={`badge badge-${session.question.difficulty?.toLowerCase()}`}>{session.question.difficulty}</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{session.question.title}</span>
          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{session.question.topic}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className={styles.timer}>
            <Clock size={13} />
            {formatTime(elapsed)}
          </div>
          <button className="btn btn-primary" style={{ fontSize: 12, padding: '7px 14px' }} onClick={completeSession} disabled={completing}>
            {completing ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <CheckCircle size={13} />}
            Finish & Evaluate
          </button>
        </div>
      </div>

      {/* Body */}
      <div className={styles.body}>
        {/* Chat Panel */}
        <div className={styles.chatPanel}>
          <div className={styles.tabBar}>
            <button className={`${styles.tab} ${activeTab === 'chat' ? styles.activeTab : ''}`} onClick={() => setActiveTab('chat')}>
              <MessageSquare size={13} /> Chat
            </button>
            <button className={`${styles.tab} ${activeTab === 'code' ? styles.activeTab : ''}`} onClick={() => setActiveTab('code')}>
              <Code2 size={13} /> Code Editor
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              <div className={styles.messages}>
                {messages.map((msg, i) => <Message key={i} msg={msg} />)}
                {streamingText && (
                  <div className={`${styles.message} ${styles.aiMsg}`}>
                    <div className={styles.msgHeader}><span className={styles.msgRole}>🤖 Alex (Interviewer)</span></div>
                    <div className={styles.msgContent}>{streamingText}<span className={styles.cursor} /></div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className={styles.inputArea}>
                <textarea
                  ref={inputRef}
                  className={`input ${styles.textarea}`}
                  placeholder="Explain your approach, write pseudocode, ask for hints..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  rows={3}
                />
                <button className="btn btn-primary" onClick={sendMessage} disabled={sending || !input.trim()}>
                  {sending ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Send size={14} />}
                </button>
              </div>
            </>
          ) : (
             <div style={{
  display: 'flex',
  flexDirection: 'column',
  height: '100%'
}}>
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 15px',
      borderBottom: '1px solid var(--border)',
      background: '#111827'
    }}
  >
    <select
      value={language}
      onChange={(e) => {
        setLanguage(e.target.value);
        setCode(templates[e.target.value]);
      }}
      className="input"
      style={{
        width: 150,
        height: 35
      }}
    >
      <option value="python">Python</option>
      <option value="javascript">JavaScript</option>
      <option value="java">Java</option>
      <option value="cpp">C++</option>
    </select>

    <div style={{ display: 'flex', gap: 10 }}>
      <button
        className="btn"
        onClick={() => navigator.clipboard.writeText(code)}
      >
        Copy
      </button>

      <button
        className="btn btn-primary"
        //onClick={() => alert('Code execution coming soon')}
        onClick={runCode}
      >
        Run Code
      </button>
    </div>
  </div>

  <div style={{ flex: 1 }}>
  <Editor
    height="70%"
    language={language}
    value={code}
    onChange={(value) => setCode(value || '')}
    theme="vs-dark"
    options={{
      fontSize: 15,
      minimap: {
        enabled: false
      }
    }}
  />

  <div
    style={{
      height: 150,
      background: '#111827',
      borderTop: '1px solid #333',
      padding: 10,
      overflow: 'auto'
    }}
  >
    <div style={{ marginBottom: 8, fontWeight: 'bold' }}>
      Output
    </div>

    <pre style={{ whiteSpace: 'pre-wrap' }}>
      {output}
    </pre>
  </div>
</div>
</div>
          )}
        </div>

        {/* Problem Panel */}
        <div className={styles.problemPanel}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 12, fontSize: 15 }}>Problem Statement</h3>
          <pre className={styles.problemText}>{session.question.description}</pre>
          {session.question.company?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <p style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 8 }}>ASKED AT</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {session.question.company.map(c => (
                  <span key={c} style={{ fontSize: 11, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 4, padding: '3px 8px', color: 'var(--text-2)' }}>{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
