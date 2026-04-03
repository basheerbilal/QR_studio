import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, History, LogOut, LogIn, User, Menu, X } from 'lucide-react';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';
import { logout } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, loading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 py-4 px-6 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <QrCode className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">QR Studio</span>
        </Link>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-white/80">
          <Link to="/dynamic-qr" className="hover:text-white transition-colors">Dynamic QR</Link>
          <Link to="/api" className="hover:text-white transition-colors">API</Link>
          <Link to="/help" className="hover:text-white transition-colors">Help Center</Link>
          
          {!loading && (
            user ? (
              <div className="flex items-center gap-4">
                <Link to="/history" className="flex items-center gap-2 hover:text-white transition-colors">
                  <History className="w-4 h-4" />
                  History
                </Link>
                <div className="flex items-center gap-3 px-3 py-1.5 bg-white/10 rounded-full border border-white/10">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full border border-white/20" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <User className="w-3 h-3 text-white/60" />
                    </div>
                  )}
                  <span className="text-sm font-medium">{user.displayName}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => logout()}
                  className="text-white/60 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                    Sign In
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="sm" className="bg-white text-blue-600 hover:bg-white/90 gap-2 font-bold">
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            )
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-4">
          {!loading && !user && (
            <Link to="/login">
              <Button size="sm" className="bg-white text-blue-600 hover:bg-white/90 font-bold">
                Sign In
              </Button>
            </Link>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-white"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 mt-4 pt-4 pb-2 space-y-4"
          >
            <Link 
              to="/dynamic-qr" 
              className="block text-white/80 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Dynamic QR
            </Link>
            <Link 
              to="/api" 
              className="block text-white/80 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              API
            </Link>
            <Link 
              to="/help" 
              className="block text-white/80 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Help Center
            </Link>
            
            {user ? (
              <div className="space-y-4 pt-4 border-t border-white/10">
                <Link 
                  to="/history" 
                  className="flex items-center gap-2 text-white/80 hover:text-white py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <History className="w-4 h-4" />
                  My History
                </Link>
                <div className="flex items-center gap-3 py-2">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full border border-white/20" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-white/60" />
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">{user.displayName}</span>
                    <span className="text-xs text-white/60">{user.email}</span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    logout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full justify-start text-white/60 hover:text-white hover:bg-white/10 p-0"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                  <Button className="w-full bg-white text-blue-600 hover:bg-white/90 font-bold">
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
