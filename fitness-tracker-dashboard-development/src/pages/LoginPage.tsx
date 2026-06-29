import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

type OAuthProvider = 'google' | 'apple' | null;

export const LoginPage: React.FC = () => {
  const { login, signup } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider>(null);
  const [showOAuthModal, setShowOAuthModal] = useState(false);
  const [oauthEmail, setOauthEmail] = useState('');
  const [oauthName, setOauthName] = useState('');
  const [oauthStep, setOauthStep] = useState<'select' | 'email' | 'loading' | 'success'>('select');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    if (isSignup) {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('All fields are required');
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setLoading(false);
        return;
      }
      const success = await signup(name, email, password);
      if (!success) setError('An account with this email already exists');
    } else {
      if (!email.trim() || !password.trim()) {
        setError('Please enter email and password');
        setLoading(false);
        return;
      }
      const success = await login(email, password);
      if (!success) setError('Invalid email or password');
    }
    setLoading(false);
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 500));
    const success = await login('demo@pulsecore.com', 'demo123');
    if (!success) await signup('Alex Johnson', 'demo@pulsecore.com', 'demo123');
    setLoading(false);
  };

  const openOAuth = (provider: OAuthProvider) => {
    setOauthProvider(provider);
    setShowOAuthModal(true);
    setOauthStep('email');
    setOauthEmail('');
    setOauthName('');
    setError('');
  };

  const handleOAuthSubmit = async () => {
    if (!oauthEmail.trim()) {
      setError('Please enter your email');
      return;
    }
    setOauthStep('loading');
    setError('');
    await new Promise((r) => setTimeout(r, 1500));
    let success = await login(oauthEmail, 'oauth_' + oauthProvider);
    if (!success) {
      const n = oauthName.trim() || oauthEmail.split('@')[0];
      success = await signup(n, oauthEmail, 'oauth_' + oauthProvider, oauthProvider || 'email');
    }
    if (success) {
      setOauthStep('success');
      await new Promise((r) => setTimeout(r, 800));
      setShowOAuthModal(false);
    } else {
      setOauthStep('email');
      setError('Authentication failed');
    }
  };

  if (showOAuthModal) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative bg-[#162241]/90 backdrop-blur-xl rounded-3xl p-6 shadow-2xl max-w-sm w-full border border-[#1e3a5f]">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" width="32" height="32">
                {oauthProvider === 'google' ? (
                  <>
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </>
                ) : (
                  <path fill="#333" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                )}
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">
              Sign in with {oauthProvider === 'google' ? 'Google' : 'Apple'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {oauthStep === 'loading' ? 'Authenticating...' : oauthStep === 'success' ? 'Success!' : 'Enter your email'}
            </p>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">⚠️ {error}</div>}

          {oauthStep === 'loading' ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 border-4 border-[#1e3a5f] border-t-cyan-500 rounded-full animate-spin mx-auto" />
            </div>
          ) : oauthStep === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-emerald-400">✓</span>
              </div>
              <p className="text-lg font-semibold text-white">Welcome!</p>
            </div>
          ) : (
            <div className="space-y-4">
              <input type="text" value={oauthName} onChange={(e) => setOauthName(e.target.value)} placeholder="Name (optional)"
                className="w-full px-4 py-3.5 bg-[#111d35] border border-[#1e3a5f] rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-cyan-500" />
              <input type="email" value={oauthEmail} onChange={(e) => setOauthEmail(e.target.value)} placeholder="Email" autoFocus
                className="w-full px-4 py-3.5 bg-[#111d35] border border-[#1e3a5f] rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-cyan-500" />
              <button onClick={handleOAuthSubmit}
                className={`w-full py-3.5 rounded-xl font-semibold text-sm ${oauthProvider === 'google' ? 'bg-[#4285F4] text-white' : 'bg-white text-black'}`}>
                Continue
              </button>
              <button onClick={() => { setShowOAuthModal(false); setError(''); }}
                className="w-full py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white">Cancel</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1628] flex flex-col relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-cyan-500/8 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-500/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,212,255,0.03) 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative flex-1 flex flex-col justify-center px-6 pt-12 pb-4">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-cyan-500/25 animate-pulse-glow">
            <span className="text-4xl">💓</span>
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-1">PulseCore</h1>
          <p className="text-slate-400 text-sm">Your core fitness tracker</p>
        </div>

        <div className="dark-card rounded-3xl p-6 shadow-2xl max-w-sm mx-auto w-full backdrop-blur-xl">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-white">{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
            <p className="text-sm text-slate-400 mt-1">{isSignup ? 'Start your fitness journey' : 'Sign in to continue'}</p>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">⚠️ {error}</div>}

          <div className="space-y-3 mb-5">
            <button onClick={() => openOAuth('google')} disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-[#111d35] border border-[#1e3a5f] hover:border-cyan-500/50 text-white py-3.5 rounded-xl font-semibold text-sm transition-all">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>
            <button onClick={() => openOAuth('apple')} disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white text-black py-3.5 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-all">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#333">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              Continue with Apple
            </button>
          </div>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#1e3a5f]" /></div>
            <div className="relative flex justify-center"><span className="bg-[#162241] px-4 text-xs text-slate-500">or</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="text-sm font-medium text-slate-300 mb-1.5 block">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Johnson"
                  className="w-full px-4 py-3.5 bg-[#111d35] border border-[#1e3a5f] rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-cyan-500" />
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-4 py-3.5 bg-[#111d35] border border-[#1e3a5f] rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-cyan-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                className="w-full px-4 py-3.5 bg-[#111d35] border border-[#1e3a5f] rounded-xl text-sm text-white placeholder:text-slate-500 focus:border-cyan-500" />
            </div>

            {!isSignup && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" />
                  <span className="text-xs text-slate-400">Remember me</span>
                </label>
                <button type="button" className="text-xs text-cyan-400 font-medium">Forgot password?</button>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-3.5 rounded-xl font-semibold text-sm hover:from-cyan-400 hover:to-purple-500 transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-70 flex items-center justify-center gap-2 animate-gradient">
              {loading ? (
                <><svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Please wait...</span></>
              ) : (isSignup ? 'Create Account' : 'Sign In')}
            </button>
          </form>

          <button onClick={handleDemoLogin} disabled={loading}
            className="w-full mt-4 bg-[#111d35] border border-[#1e3a5f] text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-[#1a2a4e] hover:border-cyan-500/30 transition-all flex items-center justify-center gap-2">
            <span>🚀</span><span>Try Demo Account</span>
          </button>

          <p className="text-center text-sm text-slate-400 mt-5">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => { setIsSignup(!isSignup); setError(''); }} className="text-cyan-400 font-semibold hover:text-cyan-300">
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
