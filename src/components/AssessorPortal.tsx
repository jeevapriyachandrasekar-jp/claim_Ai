import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  updateDoc, 
  doc,
  orderBy
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { 
  Shield, 
  Search, 
  Filter, 
  LogOut, 
  LayoutDashboard, 
  ClipboardList,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  UserCircle,
  FileText,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { cn, formatCurrency } from '../lib/utils';

interface Claim {
  id: string;
  userId: string;
  userName: string;
  description: string;
  images: string[];
  firText?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  createdAt: string;
  aiResults: {
    consistencyScore: number;
    fraudRiskScore: number;
    damageRegions: string[];
    predictedAmount: number;
    explanation: string;
  };
  feedback?: string;
}

export default function AssessorPortal({ user }: { user: User }) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    const q = query(collection(db, 'claims'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setClaims(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Claim)));
    });
    return () => unsubscribe();
  }, []);

  const handleDecision = async (status: 'approved' | 'rejected') => {
    if (!selectedClaim) return;
    if (status === 'rejected' && !feedback) {
      alert('Feedback is mandatory for rejection');
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'claims', selectedClaim.id), {
        status,
        feedback: status === 'rejected' ? feedback : null,
        assessedAt: new Date().toISOString(),
        assessorId: user.uid
      });
      setSelectedClaim(null);
      setFeedback('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClaims = claims.filter(c => filter === 'all' || c.status === filter);

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Shield className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-zinc-900">AutoClaim AI</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <div className="px-4 py-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Main Menu</div>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 text-white shadow-lg shadow-zinc-900/20">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Claims Queue</span>
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <div className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate">Officer {user.displayName?.split(' ')[0]}</p>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Assessor</p>
            </div>
          </div>
          <button
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">Claims Queue</h1>
            <p className="text-zinc-500 mt-1">Review and assess incoming insurance claims with AI assistance.</p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search claims..." 
                className="pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Claims', value: claims.length, icon: ClipboardList, color: 'zinc' },
            { label: 'High Risk', value: claims.filter(c => c.aiResults.fraudRiskScore > 70).length, icon: AlertCircle, color: 'red' },
            { label: 'Pending', value: claims.filter(c => c.status === 'pending').length, icon: Clock, color: 'blue' },
            { label: 'Settled', value: claims.filter(c => c.status === 'approved').length, icon: CheckCircle2, color: 'green' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  stat.color === 'red' ? "bg-red-50 text-red-600" :
                  stat.color === 'blue' ? "bg-blue-50 text-blue-600" :
                  stat.color === 'green' ? "bg-green-50 text-green-600" : "bg-zinc-50 text-zinc-600"
                )}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-zinc-900">{stat.value}</p>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Claims Table/List */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
          <div className="grid grid-cols-6 gap-4 p-4 border-b border-zinc-100 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            <div className="col-span-2">Claimant / ID</div>
            <div>Risk Score</div>
            <div>Est. Amount</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
          <div className="divide-y divide-zinc-50">
            {filteredClaims.map((claim) => (
              <div 
                key={claim.id} 
                className="grid grid-cols-6 gap-4 p-4 items-center hover:bg-zinc-50 transition-all cursor-pointer group"
                onClick={() => setSelectedClaim(claim)}
              >
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-500 font-bold">
                    {claim.userName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900">{claim.userName}</p>
                    <p className="text-[10px] text-zinc-400 font-mono">#{claim.id.slice(-6).toUpperCase()}</p>
                  </div>
                </div>
                <div>
                  <div className={cn(
                    "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold",
                    claim.aiResults.fraudRiskScore > 70 ? "bg-red-50 text-red-600" :
                    claim.aiResults.fraudRiskScore > 30 ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                  )}>
                    {claim.aiResults.fraudRiskScore}%
                    {claim.aiResults.fraudRiskScore > 70 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  </div>
                </div>
                <div className="text-sm font-bold text-zinc-900">
                  {formatCurrency(claim.aiResults.predictedAmount)}
                </div>
                <div>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    claim.status === 'approved' ? "bg-green-100 text-green-700" :
                    claim.status === 'rejected' ? "bg-red-100 text-red-700" :
                    "bg-blue-100 text-blue-700"
                  )}>
                    {claim.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-right">
                  <button className="p-2 text-zinc-300 group-hover:text-zinc-900 transition-all">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Claim Detail Modal */}
      <AnimatePresence>
        {selectedClaim && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-end">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="w-full max-w-3xl h-full bg-white shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-900 text-white">
                <div>
                  <h2 className="text-2xl font-bold">Claim Details</h2>
                  <p className="text-zinc-400 text-sm">Reviewing submission from {selectedClaim.userName}</p>
                </div>
                <button onClick={() => setSelectedClaim(null)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* AI Summary Card */}
                <div className="bg-zinc-900 text-white p-8 rounded-[2rem] shadow-xl">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest mb-1">AI Predicted Amount</h3>
                      <p className="text-4xl font-bold">{formatCurrency(selectedClaim.aiResults.predictedAmount)}</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-center">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Consistency</p>
                        <p className="text-xl font-bold text-green-400">{selectedClaim.aiResults.consistencyScore}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Fraud Risk</p>
                        <p className={cn(
                          "text-xl font-bold",
                          selectedClaim.aiResults.fraudRiskScore > 70 ? "text-red-400" : "text-green-400"
                        )}>{selectedClaim.aiResults.fraudRiskScore}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">AI Findings</h4>
                    <p className="text-sm text-zinc-300 leading-relaxed italic">"{selectedClaim.aiResults.explanation}"</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {selectedClaim.aiResults.damageRegions.map((r, i) => (
                        <span key={i} className="px-3 py-1 bg-white/10 rounded-lg text-xs font-medium border border-white/10">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Description & FIR */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Accident Description
                    </h3>
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-sm text-zinc-600 leading-relaxed">
                      {selectedClaim.description}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Shield className="w-4 h-4" /> FIR Documentation
                    </h3>
                    <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-sm text-zinc-600 leading-relaxed">
                      {selectedClaim.firText || "No FIR text provided."}
                    </div>
                  </div>
                </div>

                {/* Images */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Evidence Images
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedClaim.images.map((img, i) => (
                      <div key={i} className="aspect-video rounded-2xl overflow-hidden border border-zinc-100">
                        <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              {selectedClaim.status === 'pending' && (
                <div className="p-8 border-t border-zinc-100 bg-zinc-50 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Assessor Feedback (Mandatory for rejection)</label>
                    <textarea 
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Enter your assessment notes here..."
                      className="w-full h-24 p-4 bg-white border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 resize-none text-sm"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleDecision('rejected')}
                      disabled={loading}
                      className="flex-1 py-4 bg-white border border-red-200 text-red-600 rounded-2xl font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-5 h-5" />
                      Reject Claim
                    </button>
                    <button
                      onClick={() => handleDecision('approved')}
                      disabled={loading}
                      className="flex-1 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-xl shadow-zinc-900/20"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Approve Claim
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Clock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
