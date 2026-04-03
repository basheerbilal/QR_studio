import React from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithGoogle } from '../firebase';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { QrCode, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="w-full max-w-md border-white/10 bg-white/5 backdrop-blur-xl text-white">
          <CardContent className="p-8 flex flex-col items-center text-center gap-6">
            <div className="p-4 bg-white/10 rounded-2xl">
              <QrCode className="w-12 h-12 text-white" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Get Started</h1>
              <p className="text-white/60">Sign in or create an account to manage your QR codes and track scans.</p>
            </div>
            <Button
              onClick={handleLogin}
              className="w-full bg-white text-black hover:bg-white/90 h-12 text-lg font-semibold flex items-center justify-center gap-3"
            >
              <LogIn className="w-5 h-5" />
              Continue with Google
            </Button>
            <p className="text-xs text-white/40">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
