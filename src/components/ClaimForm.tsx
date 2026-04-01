import React, { useState, useRef } from 'react';
import { claimApi, uploadApi } from '../lib/api';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Image as ImageIcon, 
  FileText, 
  Upload, 
  Loader2, 
  CheckCircle2,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeClaim, AIAnalysisResult } from '../services/aiService';
import { cn, formatCurrency } from '../lib/utils';
import { toast } from 'sonner';
import { GoogleGenAI } from "@google/genai";

interface ClaimFormProps {
  user: any;
  onClose: () => void;
}

export default function ClaimForm({ user, onClose }: ClaimFormProps) {
  const [step, setStep] = useState(1);
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [firText, setFirText] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    setImageFiles(prev => [...prev, ...newFiles]);

    newFiles.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        if (typeof result === 'string') {
          setImages(prev => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    const toastId = toast.loading("AI is analyzing your claim...");
    try {
      // 1. Run AI Analysis
      const result = await analyzeClaim(description, firText, images);
      setAiResult(result);
      setStep(4); // Move to review step
      toast.success("AI Analysis complete!", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("AI analysis failed. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const saveClaim = async () => {
    if (!aiResult) return;
    setLoading(true);
    const toastId = toast.loading("Submitting your claim...");
    try {
      // 1. Upload images first
      const { urls } = await uploadApi.upload(imageFiles);

      // 2. Save claim
      await claimApi.create({
        userId: user.id,
        userName: user.name || 'Anonymous',
        description,
        images: urls,
        firText,
        aiResults: aiResult,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      toast.success("Claim filed successfully!", { id: toastId });
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save claim. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      {/* Header */}
      <div className="px-8 py-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-900 text-white">
        <div>
          <h2 className="text-2xl font-bold">File a Claim</h2>
          <p className="text-zinc-400 text-sm">Step {step} of 4: {
            step === 1 ? 'Accident Details' : 
            step === 2 ? 'Damage Evidence' : 
            step === 3 ? 'FIR Documentation' : 'AI Analysis & Review'
          }</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 bg-zinc-100 w-full">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(step / 4) * 100}%` }}
          className="h-full bg-zinc-900"
        />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Accident Description</label>
                  <button 
                    onClick={async () => {
                      if (!description.trim()) {
                        toast.error("Please enter some details first.");
                        return;
                      }
                      const toastId = toast.loading("AI is analyzing your description...");
                      try {
                        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
                        const response = await ai.models.generateContent({
                          model: "gemini-3-flash-preview",
                          contents: `Based on this accident description, what other specific details should the user add to make the insurance claim more robust? (e.g. weather, speed, witnesses, exact time, road conditions). Description: ${description}`,
                        });
                        toast.success("AI Suggestions ready!", { id: toastId });
                        alert(`AI Suggestions to improve your description:\n\n${response.text}`);
                      } catch (e) {
                        toast.error("Failed to get suggestions.", { id: toastId });
                      }
                    }}
                    className="text-[10px] font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 uppercase tracking-widest"
                  >
                    <Sparkles className="w-3 h-3" /> AI Help
                  </button>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe how the accident happened in detail..."
                  className="w-full h-48 px-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all resize-none"
                />
              </div>
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex gap-3">
                <AlertTriangle className="text-blue-600 w-5 h-5 shrink-0" />
                <p className="text-sm text-blue-700">
                  Be as specific as possible. Our AI will compare this description with your FIR and images for consistency.
                </p>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Damage Images</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((img, i) => (
                    <div key={i} className="aspect-square rounded-2xl overflow-hidden border border-zinc-200 relative group">
                      <img src={img} alt="Damage" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => {
                          setImages(prev => prev.filter((_, idx) => idx !== i));
                          setImageFiles(prev => prev.filter((_, idx) => idx !== i));
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-2xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center text-zinc-400 hover:border-zinc-900 hover:text-zinc-900 transition-all"
                  >
                    <Upload className="w-8 h-8 mb-2" />
                    <span className="text-xs font-bold uppercase">Upload Photo</span>
                  </button>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">FIR Text (Optional)</label>
                <textarea
                  value={firText}
                  onChange={(e) => setFirText(e.target.value)}
                  placeholder="Paste the text from your First Information Report (FIR) here..."
                  className="w-full h-48 px-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900 transition-all resize-none"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && aiResult && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">AI Consistency Score</h3>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-bold text-zinc-900">{aiResult.consistencyScore}%</span>
                    <span className="text-zinc-400 text-sm mb-1">Match</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-200 rounded-full mt-4 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${aiResult.consistencyScore}%` }}
                      className={cn(
                        "h-full",
                        aiResult.consistencyScore > 70 ? "bg-green-500" : "bg-amber-500"
                      )}
                    />
                  </div>
                </div>

                <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Fraud Risk Score</h3>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-bold text-zinc-900">{aiResult.fraudRiskScore}%</span>
                    <span className="text-zinc-400 text-sm mb-1">Risk</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-200 rounded-full mt-4 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${aiResult.fraudRiskScore}%` }}
                      className={cn(
                        "h-full",
                        aiResult.fraudRiskScore < 30 ? "bg-green-500" : "bg-red-500"
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-zinc-900 text-white p-8 rounded-3xl">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-1">Predicted Claim Amount</h3>
                    <p className="text-4xl font-bold">{formatCurrency(aiResult.predictedAmount)}</p>
                  </div>
                  <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10">
                    <span className="text-xs font-bold uppercase">AI Estimate</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Detected Damage Regions</h4>
                  <div className="flex flex-wrap gap-2">
                    {aiResult.damageRegions.map((region, i) => (
                      <span key={i} className="px-3 py-1 bg-white/10 rounded-lg text-sm font-medium border border-white/10">
                        {region}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-8 pt-8 border-t border-white/10">
                  <p className="text-zinc-400 text-sm italic">"{aiResult.explanation}"</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="px-8 py-6 border-t border-zinc-100 flex justify-between items-center bg-white">
        <button
          onClick={() => step > 1 && setStep(step - 1)}
          disabled={step === 1 || loading}
          className="flex items-center gap-2 px-6 py-3 text-zinc-500 font-semibold hover:text-zinc-900 disabled:opacity-0 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        
        {step < 4 ? (
          <button
            onClick={() => step === 3 ? handleSubmit() : setStep(step + 1)}
            disabled={loading || (step === 1 && !description) || (step === 2 && images.length === 0)}
            className="flex items-center gap-2 px-8 py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-zinc-800 disabled:opacity-50 transition-all shadow-lg shadow-zinc-900/20"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                {step === 3 ? 'Analyze with AI' : 'Next'}
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        ) : (
          <button
            onClick={saveClaim}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50 transition-all shadow-lg shadow-green-600/20"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Submit Final Claim
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
