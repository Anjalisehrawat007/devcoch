import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Zap, Target, Flame, TrendingUp, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ScoreBadge = ({ score }) => {
  const color = score >= 7 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
  return <span style={{ color, fontWeight: 700 }}>{score?.toFixed(1)}/10</span>;
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/dashboard/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><div className="spinner" /></div>;

  const topicData = stats?.topicAverages?.map(t => ({ ...t, fill: t.avg >= 7 ? 'var(--green)' : t.avg >= 5 ? 'var(--yellow)' : 'var(--red)' })) || [];

  return (
    <div style={{ padding: '32px', maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Dashboard</h1>
          <p style={{ color: 'var(--text-2)' }}>Track your interview performance</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/questions')}>
          <Zap size={14} /> Start Interview
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { icon: TrendingUp, label: 'ELO Rating', value: stats?.eloRating || 1000, accent: true },
          { icon: Target, label: 'Sessions', value: stats?.totalSessions || 0 },
          { icon: Flame, label: 'Streak', value: `${stats?.streak || 0} days` },
          { icon: Clock, label: 'Avg Score', value: `${stats?.avgScore || 0}/10` },
        ].map(({ icon: Icon, label, value, accent }) => (
          <div key={label} className="card" style={{ borderColor: accent ? 'rgba(124,109,250,0.3)' : 'var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-2)', fontSize: 12, marginBottom: 8 }}>{label}</p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: accent ? 'var(--accent)' : 'var(--text)' }}>{value}</p>
              </div>
              <div style={{ background: accent ? 'var(--accent-glow)' : 'var(--bg-3)', padding: 8, borderRadius: 8 }}>
                <Icon size={16} color={accent ? 'var(--accent)' : 'var(--text-2)'} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* ELO History */}
        {stats?.eloHistory?.length > 1 && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>ELO Progress</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={stats.eloHistory}>
                <XAxis dataKey="session" stroke="var(--text-3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-3)" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
                <Line type="monotone" dataKey="elo" stroke="var(--accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Topic Performance */}
        {topicData.length > 0 && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>Topic Performance</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={topicData} layout="vertical">
                <XAxis type="number" domain={[0, 10]} stroke="var(--text-3)" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="topic" stroke="var(--text-3)" tick={{ fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
                <Bar dataKey="avg" radius={4}>
                  {topicData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      {stats?.recentSessions?.length > 0 && (
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>Recent Sessions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.recentSessions.map((session) => (
              <div key={session._id}
                onClick={() => navigate(`/session/${session._id}/review`)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--bg-3)', borderRadius: 8, cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-3)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={`badge badge-${session.question?.difficulty?.toLowerCase()}`}>{session.question?.difficulty}</span>
                  <span style={{ fontWeight: 500 }}>{session.question?.title}</span>
                  <span style={{ color: 'var(--text-3)', fontSize: 12 }}>{session.question?.topic}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <ScoreBadge score={session.evaluation?.overall} />
                  <span style={{ fontSize: 12, color: session.eloChange >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {session.eloChange >= 0 ? '+' : ''}{session.eloChange} ELO
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!stats?.totalSessions && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-2)' }}>
          <Target size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p style={{ marginBottom: 16 }}>No sessions yet. Start your first mock interview!</p>
          <button className="btn btn-primary" onClick={() => navigate('/questions')}>
            Pick a Question
          </button>
        </div>
      )}
    </div>
  );
}
