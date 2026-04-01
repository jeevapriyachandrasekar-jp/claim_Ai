/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { authApi } from './lib/api';
import Auth from './components/Auth';
import PolicyholderPortal from './components/PolicyholderPortal';
import AssessorPortal from './components/AssessorPortal';
import LandingPage from './components/LandingPage';
import AIChatbot from './components/AIChatbot';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await authApi.me();
          setUser(userData);
        } catch (error) {
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setShowAuth(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Toaster position="top-center" expand={false} richColors />
      <AIChatbot />
      
      {!user ? (
        showAuth ? (
          <Auth onLogin={setUser} />
        ) : (
          <LandingPage onGetStarted={() => setShowAuth(true)} />
        )
      ) : (
        user.role === 'policyholder' ? (
          <PolicyholderPortal user={user} onLogout={handleLogout} />
        ) : user.role === 'assessor' ? (
          <AssessorPortal user={user} onLogout={handleLogout} />
        ) : (
          <div className="min-h-screen flex items-center justify-center bg-zinc-50">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-zinc-900">Role Not Found</h1>
              <p className="text-zinc-500 mt-2">Please contact support if this persists.</p>
              <button
                onClick={handleLogout}
                className="mt-4 px-4 py-2 bg-zinc-900 text-white rounded-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

