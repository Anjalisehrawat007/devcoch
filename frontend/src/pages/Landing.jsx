import { useNavigate } from 'react-router-dom';
import { Zap, Target, TrendingUp, Brain } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'radial-gradient(ellipse at 50% 0%, rgba(124,109,250,0.08) 0%, transparent 70%)' }}>
      <div style={{ textAlign: 'center', maxWidth: 680 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accent-glow)', border: '1px solid rgba(124,109,250,0.3)', borderRadius: 100, padding: '6px 16px', marginBottom: 32, fontSize: 12, color: 'var(--accent)' }}>
          <Zap size={12} /> AI-Powered FAANG Interview Coach
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: 24 }}>
          Ace your next<br /><span style={{ color: 'var(--accent)' }}>tech interview.</span>
        </h1>
        <p style={{ color: 'var(--text-2)', fontSize: 16, lineHeight: 1.7, marginBottom: 40, maxWidth: 500, margin: '0 auto 40px' }}>
          Practice with an AI interviewer that thinks like a FAANG engineer. Get real-time feedback, track your ELO, and master DSA + system design.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 60 }}>
          <button className="btn btn-primary" style={{ fontSize: 15, padding: '12px 28px' }} onClick={() => navigate('/register')}>
            Start Practicing Free
          </button>
          <button className="btn btn-ghost" style={{ fontSize: 15, padding: '12px 28px' }} onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          {[
            { icon: Brain, title: 'AI Interviewer', desc: 'Claude-powered FAANG-style questions & follow-ups' },
            { icon: Target, title: 'Smart Evaluation', desc: 'Structured scoring on correctness, clarity & complexity' },
            { icon: TrendingUp, title: 'ELO Tracking', desc: 'Adaptive difficulty based on your performance' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card" style={{ textAlign: 'left' }}>
              <Icon size={20} color="var(--accent)" style={{ marginBottom: 10 }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 6 }}>{title}</div>
              <div style={{ color: 'var(--text-2)', fontSize: 12, lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
