import React, { useState } from 'react';
import { authApi, documentApi } from '../lib/api';
import { Shield, Car, UserCircle, Mail, Lock, Loader2, Database } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface AuthProps {
  onLogin: (user: any) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'policyholder' | 'assessor'>('policyholder');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSeedData = async () => {
    setLoading(true);
    setError('');
    const toastId = toast.loading("Seeding demo data...");
    try {
      // 1. Register Demo Policyholder
      const phEmail = `demo_user_${Math.floor(Math.random() * 1000)}@example.com`;
      const phPass = 'password123';
      const phRes = await authApi.register({
        name: 'Demo Policyholder',
        email: phEmail,
        password: phPass,
        role: 'policyholder'
      });

      // Add demo documents (need to set token temporarily)
      const originalToken = localStorage.getItem('token');
      localStorage.setItem('token', phRes.token);
      await documentApi.create({
        type: 'policy',
        expiryDate: '2026-12-31',
        status: 'valid'
      });
      if (originalToken) localStorage.setItem('token', originalToken);
      else localStorage.removeItem('token');

      // 2. Register Demo Assessor
      const asEmail = `demo_assessor_${Math.floor(Math.random() * 1000)}@example.com`;
      const asPass = 'password123';
      await authApi.register({
        name: 'Demo Assessor',
        email: asEmail,
        password: asPass,
        role: 'assessor'
      });

      toast.success("Demo accounts created!", { id: toastId });
      
      // Show credentials in a more persistent toast or just set them
      toast.info(`Policyholder: ${phEmail} / ${phPass}`, { duration: 10000 });
      toast.info(`Assessor: ${asEmail} / ${asPass}`, { duration: 10000 });

      setEmail(phEmail);
      setPassword(phPass);
      setIsLogin(true);
    } catch (err: any) {
      setError(err.message);
      toast.error("Failed to seed demo data.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      if (isLogin) {
        response = await authApi.login({ email, password });
      } else {
        response = await authApi.register({ name, email, password, role });
      }
      localStorage.setItem('token', response.token);
      onLogin(response.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-zinc-200/50 border border-zinc-100 p-8"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center mb-4">
            <Shield className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900">AutoClaim AI</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {isLogin ? 'Welcome back to your portal' : 'Create your insurance account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Select Your Role</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('policyholder')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all ${
                    role === 'policyholder' 
                      ? 'bg-zinc-900 border-zinc-900 text-white' 
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  <span className="text-sm font-medium">Policyholder</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('assessor')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all ${
                    role === 'assessor' 
                      ? 'bg-zinc-900 border-zinc-900 text-white' 
                      : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Assessor</span>
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-4">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors block w-full"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
          
          <div className="pt-4 border-t border-zinc-100">
            <button
              onClick={handleSeedData}
              disabled={loading}
              className="text-xs font-bold text-zinc-400 hover:text-zinc-900 transition-all flex items-center justify-center gap-2 w-full uppercase tracking-widest"
            >
              <Database className="w-3 h-3" />
              Seed Demo Data
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
