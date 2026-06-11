import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Mail, 
  Lock, 
  Loader2, 
  AlertOctagon, 
  Info,
  KeyRound,
  ShieldCheck
} from 'lucide-react';

export default function Login() {
  const { login, isSandbox } = useAuth();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-[#0b0f19] z-[-1] pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[40rem] h-[40rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-[40rem] h-[40rem] bg-teal-500/8 rounded-full blur-[120px] pointer-events-none"></div>
      </div>

      <div className="w-full max-w-md glass-panel rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden animate-scaleIn">
        
        {/* Top brand header */}
        <div className="flex flex-col items-center text-center mb-8">
          <img 
            src="/heypt.png" 
            alt="HeyPT Logo" 
            className="h-16 w-auto object-contain mb-3 select-none drop-shadow-md"
            onError={(e) => {
              // Fallback if logo is missing
              e.currentTarget.style.display = 'none';
            }}
          />
          <h2 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-300 m-0 tracking-tight select-none">
            Patient Communication Gateway
          </h2>
          <p className="text-xs text-slate-400 mt-1 select-none">HeyPT Non-Clinical Notification Console</p>
        </div>

        {/* Sandbox Warning Banner */}
        {isSandbox && (
          <div className="mb-6 p-4 rounded-xl border border-indigo-500/20 bg-slate-900/60 text-slate-300 text-xs flex gap-3 shadow-md">
            <Info className="w-5 h-5 flex-shrink-0 text-indigo-400" />
            <div className="leading-relaxed">
              <strong className="block text-indigo-400 font-semibold uppercase tracking-wide mb-0.5">
                Sandbox Mock Mode Active
              </strong>
              Your Firebase project is not yet configured. Use the testing credentials:
              <div className="font-mono mt-1 bg-slate-950/80 px-2 py-1 rounded text-teal-300 border border-slate-800">
                Email: <span className="text-slate-100">admin@heypt.com</span>
                <br />
                Pass: <span className="text-slate-100">admin123</span>
              </div>
            </div>
          </div>
        )}

        {/* Error Feedback */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-950/25 text-red-200 text-xs flex gap-3 animate-fadeIn">
            <AlertOctagon className="w-5 h-5 flex-shrink-0 text-red-400" />
            <div className="leading-relaxed">
              <strong className="font-semibold block mb-0.5">Authentication Failed</strong>
              {error}
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-slate-350 text-[10px] uppercase font-bold tracking-wider mb-2 select-none">
              Username or Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@heypt.com"
                className="w-full bg-slate-950/80 border border-slate-700 text-sm rounded-xl px-4 py-3.5 pl-11 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-slate-350 text-[10px] uppercase font-bold tracking-wider mb-2 select-none">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/80 border border-slate-700 text-sm rounded-xl px-4 py-3.5 pl-11 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
              />
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all transform active:scale-98 text-sm ${
              loading
                ? 'bg-slate-800 text-slate-500 border border-slate-700/35 cursor-not-allowed'
                : 'bg-gradient-to-r from-teal-500 via-indigo-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white cursor-pointer hover:shadow-indigo-500/15'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Footer Security Badges */}
        <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[10px] uppercase font-bold tracking-wider text-slate-500 select-none">
          <ShieldCheck className="w-4.5 h-4.5 text-teal-500" />
          <span>Non-Clinical Administrative Portal</span>
        </div>

      </div>
    </div>
  );
}
