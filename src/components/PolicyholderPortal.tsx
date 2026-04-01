import React, { useState, useEffect } from 'react';
import { documentApi, claimApi } from '../lib/api';
import { 
  FileText, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  LogOut, 
  LayoutDashboard, 
  ClipboardList,
  Calendar,
  Trash2,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import ClaimForm from './ClaimForm';
import { cn, formatCurrency } from '../lib/utils';
import { toast } from 'sonner';

interface Document {
  id: string;
  type: 'policy' | 'license' | 'rc';
  expiryDate: string;
  status: 'valid' | 'expiring' | 'expired';
}

interface Claim {
  id: string;
  description: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  createdAt: string;
  aiResults: {
    predictedAmount: number;
    fraudRiskScore: number;
  };
  feedback?: string;
}

export default function PolicyholderPortal({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'claims'>('dashboard');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({ type: 'policy' as const, expiryDate: '' });

  const fetchData = async () => {
    try {
      const [docs, cls] = await Promise.all([
        documentApi.list(),
        claimApi.list()
      ]);
      setDocuments(docs);
      setClaims(cls);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll for updates
    return () => clearInterval(interval);
  }, []);

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    const expiry = new Date(newDoc.expiryDate);
    const now = new Date();
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    let status: 'valid' | 'expiring' | 'expired' = 'valid';
    if (diffDays < 0) status = 'expired';
    else if (diffDays <= 30) status = 'expiring';

    try {
      await documentApi.create({
        type: newDoc.type,
        expiryDate: newDoc.expiryDate,
        status
      });
      toast.success("Document added successfully!");
      setIsAddingDoc(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to add document.");
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      await documentApi.delete(id);
      toast.success("Document removed.");
      fetchData();
    } catch (error) {
      toast.error("Failed to remove document.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Car className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-zinc-900">AutoClaim</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'dashboard' ? "bg-zinc-900 text-white shadow-lg shadow-zinc-900/20" : "text-zinc-500 hover:bg-zinc-100"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('claims')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'claims' ? "bg-zinc-900 text-white shadow-lg shadow-zinc-900/20" : "text-zinc-500 hover:bg-zinc-100"
            )}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="font-medium">My Claims</span>
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-zinc-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate">{user.name}</p>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">
              {activeTab === 'dashboard' ? 'Welcome back' : 'My Claims'}
            </h1>
            <p className="text-zinc-500 mt-1">
              {activeTab === 'dashboard' 
                ? 'Manage your documents and view quick stats.' 
                : 'Track the status of your insurance claims.'}
            </p>
          </div>
          {activeTab === 'claims' && (
            <button
              onClick={() => setShowClaimForm(true)}
              className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/20"
            >
              <Plus className="w-5 h-5" />
              File a Claim
            </button>
          )}
        </header>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <FileText className="text-blue-600 w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Documents</span>
                </div>
                <p className="text-3xl font-bold text-zinc-900">{documents.length}</p>
                <p className="text-sm text-zinc-500 mt-1">Stored in your vault</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                    <Clock className="text-amber-600 w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Pending Claims</span>
                </div>
                <p className="text-3xl font-bold text-zinc-900">
                  {claims.filter(c => c.status === 'pending' || c.status === 'under_review').length}
                </p>
                <p className="text-sm text-zinc-500 mt-1">Currently being processed</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="text-green-600 w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Approved</span>
                </div>
                <p className="text-3xl font-bold text-zinc-900">
                  {claims.filter(c => c.status === 'approved').length}
                </p>
                <p className="text-sm text-zinc-500 mt-1">Successfully settled</p>
              </div>
            </div>

            {/* Trust & Security Banner */}
            <div className="bg-zinc-900 rounded-[2rem] p-8 text-white relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                    <ShieldCheck className="w-8 h-8 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Your data is secured</h3>
                    <p className="text-zinc-400 text-sm max-w-md">We use bank-grade encryption to protect your documents and personal information. Only authorized assessors can view your claim evidence.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-white/5 px-6 py-4 rounded-2xl border border-white/10">
                  <Zap className="w-6 h-6 text-amber-400" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">AI Processing</p>
                    <p className="text-sm font-bold">Active & Monitoring</p>
                  </div>
                </div>
              </div>
              {/* Decorative Background */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
            </div>

            {/* Documents Section */}
            <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Required Documents
                </h2>
                <button 
                  onClick={() => setIsAddingDoc(true)}
                  className="text-sm font-semibold text-zinc-900 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Document
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((doc) => (
                  <motion.div
                    layout
                    key={doc.id}
                    className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm group relative"
                  >
                    <button 
                      onClick={() => deleteDocument(doc.id)}
                      className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-zinc-50 rounded-xl flex items-center justify-center">
                        <FileText className="text-zinc-400 w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-zinc-900 uppercase tracking-tight">
                          {doc.type === 'policy' ? 'Insurance Policy' : doc.type === 'license' ? 'Driving License' : 'Vehicle RC'}
                        </h3>
                        <div className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1",
                          doc.status === 'valid' ? "bg-green-50 text-green-600" :
                          doc.status === 'expiring' ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                        )}>
                          {doc.status === 'valid' && <CheckCircle2 className="w-3 h-3" />}
                          {doc.status === 'expiring' && <AlertCircle className="w-3 h-3" />}
                          {doc.status === 'expired' && <AlertCircle className="w-3 h-3" />}
                          {doc.status}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-500">
                      <Calendar className="w-4 h-4" />
                      <span>Expires: {format(new Date(doc.expiryDate), 'PPP')}</span>
                    </div>
                  </motion.div>
                ))}
                {documents.length === 0 && (
                  <div className="col-span-full py-12 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center text-zinc-400">
                    <FileText className="w-12 h-12 mb-4 opacity-20" />
                    <p>No documents uploaded yet.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            {claims.map((claim) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                key={claim.id}
                className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm flex items-center gap-6"
              >
                <div className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center shrink-0",
                  claim.status === 'approved' ? "bg-green-50 text-green-600" :
                  claim.status === 'rejected' ? "bg-red-50 text-red-600" :
                  "bg-blue-50 text-blue-600"
                )}>
                  <ClipboardList className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-zinc-900 text-lg truncate">Claim #{claim.id.slice(-6).toUpperCase()}</h3>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      claim.status === 'approved' ? "bg-green-100 text-green-700" :
                      claim.status === 'rejected' ? "bg-red-100 text-red-700" :
                      "bg-blue-100 text-blue-700"
                    )}>
                      {claim.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-sm line-clamp-1">{claim.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(claim.createdAt), 'PPP')}
                    </span>
                    <span className="font-medium text-zinc-900">
                      Est. Amount: {formatCurrency(claim.aiResults.predictedAmount)}
                    </span>
                  </div>
                  {claim.status === 'rejected' && claim.feedback && (
                    <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
                      <p className="text-xs font-bold text-red-700 uppercase mb-1">Feedback from Assessor</p>
                      <p className="text-sm text-red-600">{claim.feedback}</p>
                    </div>
                  )}
                </div>
                <ChevronRight className="w-6 h-6 text-zinc-300" />
              </motion.div>
            ))}
            {claims.length === 0 && (
              <div className="py-24 border-2 border-dashed border-zinc-200 rounded-3xl flex flex-col items-center justify-center text-zinc-400">
                <ClipboardList className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg font-medium">No claims filed yet.</p>
                <button
                  onClick={() => setShowClaimForm(true)}
                  className="mt-4 text-zinc-900 font-bold hover:underline"
                >
                  Start your first claim
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add Document Modal */}
      <AnimatePresence>
        {isAddingDoc && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-zinc-900 mb-6">Add Document</h2>
              <form onSubmit={handleAddDoc} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Document Type</label>
                  <select
                    value={newDoc.type}
                    onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value as any })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                  >
                    <option value="policy">Insurance Policy</option>
                    <option value="license">Driving License</option>
                    <option value="rc">Vehicle RC</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={newDoc.expiryDate}
                    onChange={(e) => setNewDoc({ ...newDoc, expiryDate: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddingDoc(false)}
                    className="flex-1 py-3 border border-zinc-200 text-zinc-600 rounded-xl font-semibold hover:bg-zinc-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-zinc-800 transition-all"
                  >
                    Save Document
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Claim Form Modal */}
      <AnimatePresence>
        {showClaimForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 overflow-y-auto p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="max-w-4xl mx-auto"
            >
              <ClaimForm user={user} onClose={() => setShowClaimForm(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Re-using icon from Auth
function Car(props: any) {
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
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}

function UserCircle(props: any) {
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
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
    </svg>
  );
}
