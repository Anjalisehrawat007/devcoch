import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, XCircle, ArrowRight, RotateCcw } from 'lucide-react';

const ScoreBar = ({ label, score }) => {
  const color = score >= 7 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
        <span style={{ color: 'var(--text-2)' }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{score}/10</span>
      </div>
      <div style={{ height: 6, background: 'var(--bg-3)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score * 10}%`, background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
};

export default function SessionReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/sessions/${id}`)
      .then(res => setSession(res.data))
      .catch(() => navigate('/history'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="spinner" /></div>;
  if (!session?.evaluation) return <div style={{ padding: 32 }}><p style={{ color: 'var(--text-2)' }}>No evaluation available.</p></div>;

  const { evaluation, question, eloChange } = session;
  const overallColor = evaluation.overall >= 7 ? 'var(--green)' : evaluation.overall >= 5 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div style={{ padding: '32px', maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Interview Review</h1>
        <p style={{ color: 'var(--text-2)' }}>
          <span className={`badge badge-${question?.difficulty?.toLowerCase()}`}>{question?.difficulty}</span>
          {' '}{question?.title}
        </p>
      </div>

      {/* Overall Score */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: overallColor + '40' }}>
        <div>
          <p style={{ color: 'var(--text-2)', fontSize: 12, marginBottom: 4 }}>OVERALL SCORE</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 800, color: overallColor, lineHeight: 1 }}>{evaluation.overall}<span style={{ fontSize: 20, color: 'var(--text-3)' }}>/10</span></p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: 'var(--text-2)', fontSize: 12, marginBottom: 4 }}>ELO CHANGE</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: eloChange >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {eloChange >= 0 ? '+' : ''}{eloChange}
          </p>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>Score Breakdown</h3>
        <ScoreBar label="Correctness" score={evaluation.correctness} />
        <ScoreBar label="Communication" score={evaluation.communication} />
        <ScoreBar label="Time/Space Complexity" score={evaluation.complexity} />
      </div>

      {/* Interviewer Thought */}
      {evaluation.interviewerThought && (
        <div className="card" style={{ marginBottom: 20, borderLeft: '3px solid var(--accent)', background: 'var(--accent-glow)' }}>
          <p style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 8, fontWeight: 600 }}>🤖 WHAT THE INTERVIEWER THOUGHT</p>
          <p style={{ fontSize: 14, lineHeight: 1.65 }}>{evaluation.interviewerThought}</p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Strengths */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 14, color: 'var(--green)', fontSize: 14 }}>
            <CheckCircle size={14} style={{ display: 'inline', marginRight: 6 }} />Strengths
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {evaluation.strengths?.map((s, i) => (
              <li key={i} style={{ fontSize: 13, color: 'var(--text-2)', paddingLeft: 12, borderLeft: '2px solid var(--green-dim)', lineHeight: 1.5 }}>{s}</li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 14, color: 'var(--yellow)', fontSize: 14 }}>
            <XCircle size={14} style={{ display: 'inline', marginRight: 6 }} />Improve
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {evaluation.improvements?.map((s, i) => (
              <li key={i} style={{ fontSize: 13, color: 'var(--text-2)', paddingLeft: 12, borderLeft: '2px solid var(--yellow-dim)', lineHeight: 1.5 }}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Optimal Solution */}
      {evaluation.optimalSolution && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 12 }}>Optimal Solution</h3>
          <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.7 }}>{evaluation.optimalSolution}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-primary" onClick={() => navigate('/questions')}>
          <RotateCcw size={14} /> Practice More
        </button>
        <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
          Dashboard <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
