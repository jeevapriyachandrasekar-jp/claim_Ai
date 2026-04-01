import React from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Zap, 
  Search, 
  CheckCircle2, 
  ArrowRight, 
  Car, 
  Clock, 
  FileCheck,
  ChevronRight,
  ShieldCheck,
  Activity,
  Lock,
  Smartphone
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
              <Shield className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">AutoClaim AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">How it Works</a>
            <a href="#security" className="hover:text-zinc-900 transition-colors">Security</a>
          </div>
          <button 
            onClick={onGetStarted}
            className="px-6 py-2.5 bg-zinc-900 text-white rounded-full text-sm font-semibold hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/20"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-100 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
              Next-Gen Insurance
            </div>
            <h1 className="text-6xl lg:text-7xl font-bold tracking-tighter leading-[0.9] mb-8">
              Insurance claims, <br />
              <span className="text-zinc-400">settled in minutes.</span>
            </h1>
            <p className="text-xl text-zinc-500 leading-relaxed mb-10 max-w-lg">
              Experience the future of vehicle insurance. Our AI-powered platform analyzes damage, detects fraud, and processes claims with unprecedented speed and accuracy.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onGetStarted}
                className="px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all group"
              >
                Start Your Claim
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 bg-white border border-zinc-200 rounded-2xl font-bold hover:bg-zinc-50 transition-all">
                View Demo
              </button>
            </div>
            <div className="mt-12 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <img 
                    key={i}
                    src={`https://picsum.photos/seed/user${i}/100/100`} 
                    alt="User" 
                    className="w-10 h-10 rounded-full border-2 border-white"
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
              <p className="text-sm text-zinc-500 font-medium">
                Trusted by <span className="text-zinc-900 font-bold">10,000+</span> policyholders
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-[4/3] rounded-[3rem] overflow-hidden shadow-2xl border-8 border-zinc-100 relative">
              <img 
                src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=1000" 
                alt="Modern Car" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/40 to-transparent" />
            </div>
            {/* Floating UI Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 bg-white p-6 rounded-3xl shadow-xl border border-zinc-100 max-w-[200px]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                  <ShieldCheck className="text-green-600 w-5 h-5" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider">Verified</span>
              </div>
              <p className="text-sm font-bold text-zinc-900">Damage Analysis Complete</p>
              <p className="text-[10px] text-zinc-400 mt-1">98.4% Accuracy Score</p>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-6 -left-6 bg-zinc-900 text-white p-6 rounded-3xl shadow-xl max-w-[220px]"
            >
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Estimated Payout</p>
              <p className="text-3xl font-bold mb-3">₹42,500</p>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-3/4 bg-white" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl font-bold tracking-tight mb-4 text-zinc-900">Built for the modern driver.</h2>
            <p className="text-zinc-500">We've combined advanced computer vision with deep insurance expertise to create a seamless experience.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Visual AI Analysis",
                desc: "Our AI identifies damage regions and severity from photos with professional-grade precision."
              },
              {
                icon: Shield,
                title: "Fraud Prevention",
                desc: "Advanced algorithms detect pre-existing damage and image manipulation in real-time."
              },
              {
                icon: Clock,
                title: "Instant Processing",
                desc: "No more waiting weeks. Get your preliminary assessment and payout estimate instantly."
              },
              {
                icon: FileCheck,
                title: "Document Vault",
                desc: "Securely store your policy, RC, and license in one encrypted location."
              },
              {
                icon: Car,
                title: "Repair Network",
                desc: "Connect with certified repair centers directly through our integrated platform."
              },
              {
                icon: Zap,
                title: "Smart Workflows",
                desc: "Automated routing to assessors ensures your claim is never stuck in a queue."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-zinc-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center mb-8">
                  <feature.icon className="text-white w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <div className="space-y-12">
                {[
                  {
                    step: "01",
                    title: "Report the Incident",
                    desc: "Describe the accident and upload photos of the damage directly from your phone."
                  },
                  {
                    step: "02",
                    title: "AI Assessment",
                    desc: "Our AI analyzes the images, checks for consistency, and predicts the repair cost."
                  },
                  {
                    step: "03",
                    title: "Assessor Review",
                    desc: "A certified assessor reviews the AI findings and provides final approval."
                  },
                  {
                    step: "04",
                    title: "Quick Settlement",
                    desc: "Once approved, funds are transferred to your account or the repair shop."
                  }
                ].map((item, i) => (
                  <div key={i} className="flex gap-8 group">
                    <span className="text-4xl font-bold text-zinc-200 group-hover:text-zinc-900 transition-colors">{item.step}</span>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-zinc-500 leading-relaxed max-w-md">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-5xl font-bold tracking-tighter leading-[1.1] mb-8">
                The simplest way to <br />
                <span className="text-zinc-400">handle the unexpected.</span>
              </h2>
              <div className="aspect-square rounded-[3rem] overflow-hidden bg-zinc-100">
                <img 
                  src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=1000" 
                  alt="Driving" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-zinc-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="max-w-xl">
              <h2 className="text-5xl font-bold tracking-tight mb-6">Trusted by drivers <br /> across the nation.</h2>
              <p className="text-zinc-400 text-lg">Real stories from real people who experienced the AutoClaim AI difference.</p>
            </div>
            <div className="flex gap-4">
              <div className="px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-2xl font-bold">4.9/5</p>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">App Store Rating</p>
              </div>
              <div className="px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
                <p className="text-2xl font-bold">10k+</p>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Claims Settled</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "I was in shock after the minor collision, but the app guided me through everything. I had my estimate in 15 minutes.",
                author: "Ananya Sharma",
                role: "Policyholder since 2023",
                avatar: "https://picsum.photos/seed/ananya/100/100"
              },
              {
                quote: "The AI analysis is incredibly accurate. It caught things I didn't even notice. The settlement was faster than I ever imagined.",
                author: "Rahul Verma",
                role: "SUV Owner",
                avatar: "https://picsum.photos/seed/rahul/100/100"
              },
              {
                quote: "AutoClaim AI turned a stressful situation into a manageable one. The transparency throughout the process is refreshing.",
                author: "Priya Patel",
                role: "Daily Commuter",
                avatar: "https://picsum.photos/seed/priya/100/100"
              }
            ].map((t, i) => (
              <div key={i} className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 hover:bg-white/10 transition-all">
                <div className="flex gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map(s => <Zap key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-lg text-zinc-300 leading-relaxed mb-8 italic">"{t.quote}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.avatar} alt={t.author} className="w-12 h-12 rounded-full border border-white/20" referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-bold">{t.author}</p>
                    <p className="text-xs text-zinc-500 font-medium">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="security" className="py-32 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold tracking-tight mb-4 text-zinc-900">Common Questions</h2>
            <p className="text-zinc-500">Everything you need to know about AutoClaim AI.</p>
          </div>

          <div className="space-y-6">
            {[
              {
                q: "How accurate is the AI damage assessment?",
                a: "Our AI models are trained on millions of accident images and have an accuracy rate of over 98% in identifying damage regions and severity."
              },
              {
                q: "Is my data secure?",
                a: "Absolutely. We use bank-grade encryption and comply with all data protection regulations. Your personal information and documents are stored in a highly secure, encrypted vault."
              },
              {
                q: "How long does the settlement process take?",
                a: "While traditional insurance can take weeks, AutoClaim AI aims for preliminary approval within minutes and final settlement within 24-48 hours."
              },
              {
                q: "What if I disagree with the AI's assessment?",
                a: "Every AI assessment is reviewed by a certified human assessor who can make adjustments based on their professional judgment."
              }
            ].map((faq, i) => (
              <div key={i} className="p-8 bg-zinc-50 rounded-3xl border border-zinc-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                <h4 className="text-lg font-bold mb-3 flex items-center justify-between">
                  {faq.q}
                  <ChevronRight className="w-5 h-5 text-zinc-300 group-hover:text-zinc-900 transition-all" />
                </h4>
                <p className="text-zinc-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto bg-zinc-900 rounded-[4rem] p-16 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[100px]" />
             <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[100px]" />
          </div>
          <h2 className="text-5xl font-bold tracking-tight mb-8 relative z-10">Ready to experience <br /> better insurance?</h2>
          <p className="text-zinc-400 text-lg mb-12 max-w-xl mx-auto relative z-10">
            Join thousands of drivers who have switched to the fastest, most transparent insurance platform in India.
          </p>
          <button 
            onClick={onGetStarted}
            className="px-10 py-5 bg-white text-zinc-900 rounded-2xl font-bold text-lg hover:bg-zinc-100 transition-all shadow-2xl relative z-10"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6" />
            <span className="font-bold">AutoClaim AI</span>
          </div>
          <p className="text-zinc-400 text-sm">© 2026 AutoClaim AI. All rights reserved.</p>
          <div className="flex gap-8 text-sm font-medium text-zinc-500">
            <a href="#" className="hover:text-zinc-900">Privacy</a>
            <a href="#" className="hover:text-zinc-900">Terms</a>
            <a href="#" className="hover:text-zinc-900">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
