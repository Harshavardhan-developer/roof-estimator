import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOwner } from '../services/api.js';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await loginOwner(username, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white/60 border border-sandline rounded-2xl p-8 shadow-sm flex flex-col gap-5"
      >
        <div>
          <p className="uppercase tracking-widest text-xs text-brick font-semibold">Owner panel</p>
          <h1 className="text-2xl font-display text-ink mt-1">Sign in</h1>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-ink">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 rounded-lg border-2 border-sandline bg-white focus:outline-none focus:border-brick"
            autoFocus
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-ink">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 rounded-lg border-2 border-sandline bg-white focus:outline-none focus:border-brick"
          />
        </div>

        {error ? <p className="text-brick text-sm">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 px-4 py-3 rounded-lg bg-ink text-white font-semibold hover:bg-slate transition disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
