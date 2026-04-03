import React from 'react';
import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white/5 backdrop-blur-xl border-t border-white/10 py-12 mt-12 text-white">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="w-6 h-6 text-white" />
            <span className="text-lg font-bold">QR Studio</span>
          </div>
          <p className="text-sm text-white/60">The world's most advanced QR code generator for individuals and businesses.</p>
        </div>
        <div>
          <h5 className="font-bold mb-4">Product</h5>
          <ul className="text-sm text-white/50 space-y-2">
            <li><Link to="/" className="hover:text-white transition-colors">Generator</Link></li>
            <li><Link to="/dynamic-qr" className="hover:text-white transition-colors">Dynamic QR</Link></li>
            <li><Link to="/api" className="hover:text-white transition-colors">API</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold mb-4">Company</h5>
          <ul className="text-sm text-white/50 space-y-2">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold mb-4">Support</h5>
          <ul className="text-sm text-white/50 space-y-2">
            <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link to="/status" className="hover:text-white transition-colors">Status</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/10 text-center">
        <p className="text-sm text-white/40">
          Made With <a href="http://web-basheerbilal.free.nf" target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-300 transition-colors font-medium">Web_BasheerBilal</a>
        </p>
      </div>
    </footer>
  );
}
