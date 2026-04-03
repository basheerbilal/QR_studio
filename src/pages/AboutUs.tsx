import React from 'react';
import { motion } from 'motion/react';
import { QrCode, ArrowLeft, Heart, Users, Target, Rocket, Shield } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

export default function AboutUs() {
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
            Our <span className="text-blue-200">Mission</span>
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            We're on a mission to bridge the gap between the physical and digital worlds through beautiful, functional, and secure QR codes.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Heart className="w-6 h-6 text-pink-400" />
              Our Story
            </h3>
            <p className="text-white/60 leading-relaxed">
              Founded in 2024, QR Studio started with a simple idea: QR codes don't have to be boring. We wanted to create a tool that empowers creators and businesses to build meaningful connections.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-400" />
              Our Team
            </h3>
            <p className="text-white/60 leading-relaxed">
              We're a distributed team of designers, engineers, and dreamers working from all over the world to build the future of physical-to-digital interaction.
            </p>
          </div>
        </div>

        <div className="text-center space-y-12">
          <h2 className="text-4xl font-bold tracking-tight">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Target, title: "Precision", desc: "Every pixel matters. We build with meticulous attention to detail." },
              { icon: Shield, title: "Security", desc: "Your data and your users' data are our top priority." },
              { icon: Rocket, title: "Innovation", desc: "We're constantly pushing the boundaries of what's possible." }
            ].map((value, i) => (
              <div key={i} className="space-y-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto">
                  <value.icon className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold">{value.title}</h4>
                <p className="text-white/60">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
