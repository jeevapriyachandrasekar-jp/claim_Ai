/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import Auth from './components/Auth';
import PolicyholderPortal from './components/PolicyholderPortal';
import AssessorPortal from './components/AssessorPortal';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'policyholder' | 'assessor' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900" />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  if (role === 'policyholder') {
    return <PolicyholderPortal user={user} />;
  }

  if (role === 'assessor') {
    return <AssessorPortal user={user} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-zinc-900">Role Not Found</h1>
        <p className="text-zinc-500 mt-2">Please contact support if this persists.</p>
        <button
          onClick={() => auth.signOut()}
          className="mt-4 px-4 py-2 bg-zinc-900 text-white rounded-lg"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

