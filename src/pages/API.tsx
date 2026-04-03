import React from 'react';
import { motion } from 'motion/react';
import { QrCode, ArrowLeft, Code, Terminal, Cpu, Database } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function API() {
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
            QR Studio <span className="text-blue-200">API</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Integrate QR code generation directly into your application. Scalable, fast, and reliable.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {[
            { icon: Code, title: "Simple Integration", desc: "Get up and running in minutes with our clean REST API." },
            { icon: Terminal, title: "SDKs for Everyone", desc: "Official libraries for Node.js, Python, Go, and Ruby." },
            { icon: Cpu, title: "High Performance", desc: "Generate thousands of codes per second with our global edge network." }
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

        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 font-mono text-sm overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-white/40">POST /v1/generate</span>
          </div>
          <pre className="text-blue-200">
{`{
  "type": "url",
  "content": "https://qrstudio.link",
  "style": {
    "color": "#000000",
    "background": "#ffffff",
    "logo": "https://your-logo.png"
  }
}`}
          </pre>
        </div>
      </main>

      <Footer />
    </div>
  );
}
