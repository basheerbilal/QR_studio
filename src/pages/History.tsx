import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, logout } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { 
  QrCode, Trash2, ExternalLink, BarChart3, 
  Calendar, Clock, ArrowLeft, LogOut, User, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import QRCode, { QRCodeHandle } from '../components/QRCode';
import Footer from '../components/Footer';

const QRHistoryCard = ({ qr, index, onDelete }: { qr: any, index: number, onDelete: (id: string) => void }) => {
  const qrRef = useRef<QRCodeHandle>(null);

  const handleDownload = () => {
    if (qrRef.current) {
      qrRef.current.download(`qr-code-${qr.id}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="border-white/10 bg-white/5 backdrop-blur-xl text-white overflow-hidden group hover:border-white/30 transition-all">
        <CardContent className="p-0">
          <div className="p-6 flex flex-col gap-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 px-2 py-0.5 bg-white/5 rounded-full border border-white/10">
                  {qr.type}
                </span>
                <h3 className="font-bold truncate max-w-[150px]">
                  {qr.type === 'url' ? qr.data.url : qr.type === 'text' ? qr.data.text : qr.type}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/20 rounded-lg border border-blue-500/30 text-blue-300">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">{qr.scanCount || 0}</span>
                </div>
              </div>
            </div>

            <div className="aspect-square bg-white rounded-xl p-4 flex items-center justify-center">
              <QRCode 
                ref={qrRef}
                value={`${window.location.origin}/s/${qr.id}`}
                size={200}
                dotsType={qr.styling.dotsType}
                cornersType={qr.styling.cornersType}
                cornerDotsType={qr.styling.cornerDotsType}
                fgColor={qr.styling.fgColor}
                bgColor={qr.styling.bgColor}
                logo={qr.styling.logo}
                logoSize={qr.styling.logoSize}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-white/40">
                  <Calendar className="w-3 h-3" />
                  <span className="text-[10px] font-medium uppercase">Created</span>
                </div>
                <span className="text-xs font-semibold">
                  {qr.createdAt?.toDate().toLocaleDateString()}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-white/40">
                  <Clock className="w-3 h-3" />
                  <span className="text-[10px] font-medium uppercase">Last Scan</span>
                </div>
                <span className="text-xs font-semibold">
                  {qr.lastScannedAt ? qr.lastScannedAt.toDate().toLocaleDateString() : 'Never'}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 p-3 bg-white/5 flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(qr.id)}
              className="text-white/40 hover:text-red-400 hover:bg-red-400/10 gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </Button>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleDownload}
                className="text-white/40 hover:text-white hover:bg-white/10"
              >
                <Download className="w-3.5 h-3.5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.open(`${window.location.origin}/s/${qr.id}`, '_blank')}
                className="text-white/40 hover:text-white hover:bg-white/10"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function History() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [qrs, setQrs] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'qrcodes'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const qrList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setQrs(qrList);
      setFetching(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'qrcodes');
      setFetching(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this QR code?')) return;
    try {
      await deleteDoc(doc(db, 'qrcodes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `qrcodes/${id}`);
    }
  };

  if (loading || fetching) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          <p className="text-white/60 font-medium">Loading your history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-600 text-white relative overflow-hidden flex flex-col">
      {/* Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-[600px] h-[600px] bg-blue-400 rounded-full blur-[140px] opacity-40" />
        <div className="absolute -bottom-48 -right-24 w-[700px] h-[700px] bg-sky-400 rounded-full blur-[140px] opacity-40" />
      </div>

      <header className="bg-white/10 backdrop-blur-xl border-b border-white/20 py-4 px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <QrCode className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">QR Studio</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-3 py-1.5 bg-white/10 rounded-full border border-white/10">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full border border-white/20" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <User className="w-3 h-3 text-white/60" />
                </div>
              )}
              <span className="text-sm font-medium hidden sm:inline">{user?.displayName}</span>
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
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto py-12 px-6 w-full relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">My QR History</h1>
            <p className="text-white/60">Manage your generated QR codes and track their performance.</p>
          </div>
          <Link to="/">
            <Button className="bg-white text-blue-600 hover:bg-white/90 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Generator
            </Button>
          </Link>
        </div>

        {qrs.length === 0 ? (
          <Card className="border-white/10 bg-white/5 backdrop-blur-xl text-white p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white/10 rounded-full">
                <QrCode className="w-12 h-12 text-white/40" />
              </div>
              <h3 className="text-xl font-bold">No QR codes yet</h3>
              <p className="text-white/40 max-w-sm mx-auto">
                Start generating QR codes to see them here. You can track scans and manage your styles.
              </p>
              <Link to="/">
                <Button className="mt-4 bg-white text-blue-600 hover:bg-white/90">
                  Create your first QR
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {qrs.map((qr, index) => (
                <QRHistoryCard key={qr.id} qr={qr} index={index} onDelete={handleDelete} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
