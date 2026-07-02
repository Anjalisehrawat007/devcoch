import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Search, Wand2, Play, Building2 } from 'lucide-react';

const TOPICS = ['All', 'Arrays', 'Strings', 'Trees', 'Graphs', 'Dynamic Programming', 'Linked Lists', 'System Design', 'Design'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const navigate = useNavigate();

  const fetchQuestions = async () => {
    try {
      const params = {};
      if (topic !== 'All') params.topic = topic;
      if (difficulty !== 'All') params.difficulty = difficulty;
      const res = await axios.get('/api/questions', { params });
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Seed on first load
    axios.post('/api/questions/seed').catch(() => {});
    fetchQuestions();
  }, [topic, difficulty]);

  const startSession = async (questionId) => {
    setStarting(questionId);
    try {
      const res = await axios.post('/api/sessions/start', { questionId });
      navigate(`/session/${res.data.session._id}`);
    } catch (err) {
      alert('Failed to start session');
    } finally {
      setStarting(null);
    }
  };

  const generateNew = async () => {
    setGenerating(true);
    try {
      const t = topic !== 'All' ? topic : 'Arrays';
      const d = difficulty !== 'All' ? difficulty : 'Medium';
      const res = await axios.post('/api/questions/generate', { topic: t, difficulty: d });
      console.log("Generated question:", res.data);
      setQuestions(prev => [res.data, ...prev]);
    } catch (err) {
      alert('Failed to generate question');
    } finally {
      setGenerating(false);
    }
  };

  /*const filtered = questions.filter(q =>
    !search || q.title.toLowerCase().includes(search.toLowerCase())

  );*/
  const filtered = questions.filter(q =>
  !search ||
  (q?.title || '')
    .toLowerCase()
    .includes((search || '').toLowerCase())
);

  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Practice</h1>
          <p style={{ color: 'var(--text-2)' }}>{questions.length} questions available</p>
        </div>
        <button className="btn btn-primary" onClick={generateNew} disabled={generating}>
          {generating ? <span className="spinner" /> : <Wand2 size={14} />}
          Generate with AI
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input className="input" placeholder="Search questions..." style={{ paddingLeft: 34 }} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input" style={{ width: 130 }} value={difficulty} onChange={e => setDifficulty(e.target.value)}>
          {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="input" style={{ width: 180 }} value={topic} onChange={e => setTopic(e.target.value)}>
          {TOPICS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(q => (
            <div key={q._id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  {/* <span className={`badge badge-${q.difficulty.toLowerCase()}`}>{q.difficulty}</span> */}
                  <span className={`badge badge-${(q?.difficulty || 'medium').toLowerCase()}`}>
  {q?.difficulty || 'Medium'}
</span>

                  {/* <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>{q.title}</h3> */}
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
  {q?.title || 'Untitled Question'}
</h3>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{q.topic}</span>
                  {q.company?.slice(0, 3).map(c => (
                    <span key={c} style={{ fontSize: 11, background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 8px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Building2 size={10} />{c}
                    </span>
                  ))}
                </div>
              </div>
              <button
                className="btn btn-primary"
                style={{ flexShrink: 0 }}
                onClick={() => startSession(q._id)}
                disabled={starting === q._id}
              >
                {starting === q._id ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Play size={13} />}
                Start
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-2)' }}>No questions found</div>
          )}
        </div>
      )}
    </div>
  );
}
