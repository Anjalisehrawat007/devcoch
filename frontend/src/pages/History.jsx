import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/sessions')
      .then(res => setSessions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const formatDuration = (s) => s ? `${Math.floor(s / 60)}m ${s % 60}s` : '-';

  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>History</h1>
      <p style={{ color: 'var(--text-2)', marginBottom: 28 }}>{sessions.length} completed sessions</p>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : sessions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-2)' }}>
          <Clock size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p>No completed sessions yet.</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/questions')}>Start Practicing</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sessions.map(session => {
            const score = session.evaluation?.overall;
            const scoreColor = !score ? 'var(--text-3)' : score >= 7 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
            return (
              <div
                key={session._id}
                className="card"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'border-color 0.15s' }}
                onClick={() => navigate(`/session/${session._id}/review`)}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: scoreColor }}>{score?.toFixed(0) || '-'}</span>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className={`badge badge-${session.question?.difficulty?.toLowerCase()}`}>{session.question?.difficulty}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{session.question?.title}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                      {session.question?.topic} · {formatDate(session.completedAt)} · {formatDuration(session.duration)}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 13, color: session.eloChange >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                    {session.eloChange >= 0 ? '+' : ''}{session.eloChange} ELO
                  </span>
                  <ArrowRight size={16} color="var(--text-3)" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
