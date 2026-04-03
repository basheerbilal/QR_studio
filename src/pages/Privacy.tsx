import React from 'react';
import { motion } from 'motion/react';
import { QrCode, ArrowLeft, ShieldCheck, Lock, Eye, FileText } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function Privacy() {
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
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
            Privacy <span className="text-blue-200">Policy</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Your privacy is our priority. We are committed to protecting your data and your users' data.
          </p>
        </motion.div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12 shadow-xl space-y-12">
          <section className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-green-400" />
              1. Data Collection
            </h3>
            <p className="text-white/60 leading-relaxed">
              We collect minimal data necessary to provide our services. This includes your email address for account management and the content you provide for QR code generation.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Lock className="w-6 h-6 text-blue-400" />
              2. Data Security
            </h3>
            <p className="text-white/60 leading-relaxed">
              We use industry-standard encryption and security protocols to protect your data. All communication between your browser and our servers is encrypted using SSL/TLS.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Eye className="w-6 h-6 text-purple-400" />
              3. Data Usage
            </h3>
            <p className="text-white/60 leading-relaxed">
              We do not sell your data to third parties. Your data is used solely to provide and improve our services, and to communicate with you about your account.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6 text-yellow-400" />
              4. Your Rights
            </h3>
            <p className="text-white/60 leading-relaxed">
              You have the right to access, correct, or delete your data at any time. If you have any questions about your data, please contact us.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
