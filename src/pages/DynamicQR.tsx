import React from 'react';
import { motion } from 'motion/react';
import { QrCode, ArrowLeft, Sparkles, Zap, Shield, Globe } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function DynamicQR() {
  return (
    <div className="min-h-screen bg-blue-600 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -left-24 w-[600px] h-[600px] bg-blue-400 rounded-full blur-[140px] opacity-40" 
        />
        <motion.div 
          animate={{ x: [0, -40, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-500 rounded-full blur-[120px] opacity-20" 
        />
      </div>

      <Navbar />

      <main className="max-w-4xl mx-auto py-20 px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
            Dynamic <span className="text-blue-200">QR Codes</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Change your destination URL anytime without reprinting. Track scans, analyze performance, and optimize your campaigns in real-time.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Zap, title: "Instant Updates", desc: "Change the link behind your QR code instantly, even after it's printed." },
            { icon: Shield, title: "Advanced Tracking", desc: "Get detailed analytics on who, when, and where your codes are scanned." },
            { icon: Globe, title: "Global Reach", desc: "Manage all your QR codes from a single dashboard across the world." }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl"
            >
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-white/60 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-6 text-blue-200" />
          <h2 className="text-3xl font-bold mb-4">Ready to go dynamic?</h2>
          <p className="text-white/60 mb-8 max-w-lg mx-auto">
            Join thousands of businesses using QR Studio to power their physical-to-digital experiences.
          </p>
          <Link to="/">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-white/90 px-8 rounded-full font-bold">
              Get Started Now
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
