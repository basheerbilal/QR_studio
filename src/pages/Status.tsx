import React from 'react';
import { motion } from 'motion/react';
import { QrCode, ArrowLeft, CheckCircle2, AlertCircle, Clock, Activity } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import Footer from '../components/Footer';

export default function Status() {
  const systems = [
    { name: 'QR Generator', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
    { name: 'Dynamic QR Engine', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
    { name: 'API Gateway', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
    { name: 'Social Hub Profiles', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
    { name: 'Analytics Dashboard', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
    { name: 'CDN & Asset Delivery', status: 'Operational', icon: CheckCircle2, color: 'text-green-400' },
  ];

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

      <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 py-4 px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <QrCode className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">QR Studio</span>
          </Link>
          <Link to="/">
            <Button variant="glass" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Generator
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-20 px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/50 text-green-300 text-sm font-medium mb-4">
            <Activity className="w-4 h-4" />
            All Systems Operational
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
            System <span className="text-blue-200">Status</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Real-time status updates for all QR Studio services and infrastructure.
          </p>
        </motion.div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-xl">
          <div className="p-8 border-b border-white/10 bg-white/5">
            <h3 className="text-xl font-bold">Current Status</h3>
          </div>
          <div className="divide-y divide-white/10">
            {systems.map((system, i) => (
              <div key={i} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                    <system.icon className={cn("w-5 h-5", system.color)} />
                  </div>
                  <span className="font-medium">{system.name}</span>
                </div>
                <span className={cn("text-sm font-bold", system.color)}>{system.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-blue-300" />
              <h4 className="font-bold">Uptime History</h4>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              We maintain a 99.9% uptime SLA across all our core services. Our infrastructure is distributed globally to ensure maximum availability.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-yellow-300" />
              <h4 className="font-bold">Incident Reports</h4>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              No major incidents reported in the last 30 days. We proactively monitor our systems 24/7 to prevent any service interruptions.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
