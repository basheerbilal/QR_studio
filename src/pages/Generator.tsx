import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QRCode from '../components/QRCode';
import Navbar from '../components/Navbar';
import { DotType, CornerSquareType, CornerDotType } from 'qr-code-styling';
import { toPng } from 'html-to-image';
import { collection, doc, getDoc, setDoc, serverTimestamp, query, where, getDocs, limit, addDoc } from 'firebase/firestore';
import { db, auth, logout } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent } from '../components/ui/Card';
import { Input, TextArea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { 
  Facebook, Instagram, Youtube, MessageCircle, QrCode, Download, 
  Copy, Check, Loader2, Sparkles, Link as LinkIcon, Type, 
  Wifi, Mail, Smartphone, User, Share2, Palette, Layout, Settings2,
  Twitter, Linkedin, Music2, Ghost, Send, History, LogOut, LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../firebase';
import Footer from '../components/Footer';

type QRType = 'url' | 'text' | 'wifi' | 'email' | 'sms' | 'social';

export default function Generator() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeType, setActiveType] = useState<QRType>('url');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedId, setGeneratedId] = useState<string | null>(null);
  const [qrFgColor, setQrFgColor] = useState('#000000');
  const [qrBgColor, setQrBgColor] = useState('#ffffff');
  const [qrFrame, setQrFrame] = useState('none');
  const [qrLogo, setQrLogo] = useState<string | null>(null);
  const [qrLogoSize, setQrLogoSize] = useState(48);
  const [qrDotsType, setQrDotsType] = useState<DotType>('square');
  const [qrCornersType, setQrCornersType] = useState<CornerSquareType>('square');
  const [qrCornerDotsType, setQrCornerDotsType] = useState<CornerDotType>('square');
  const [customLogo, setCustomLogo] = useState<string | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const [currentQRId, setCurrentQRId] = useState<string | null>(null);

  const presets = [
    { id: 'classic', label: 'Classic', dots: 'square' as DotType, corners: 'square' as CornerSquareType, cornerDots: 'square' as CornerDotType },
    { id: 'rounded', label: 'Rounded', dots: 'rounded' as DotType, corners: 'extra-rounded' as CornerSquareType, cornerDots: 'dot' as CornerDotType },
    { id: 'dots', label: 'Dots', dots: 'dots' as DotType, corners: 'dot' as CornerSquareType, cornerDots: 'dot' as CornerDotType },
    { id: 'classy', label: 'Classy', dots: 'classy' as DotType, corners: 'extra-rounded' as CornerSquareType, cornerDots: 'dot' as CornerDotType },
    { id: 'modern', label: 'Modern', dots: 'extra-rounded' as DotType, corners: 'extra-rounded' as CornerSquareType, cornerDots: 'square' as CornerDotType },
    { id: 'circular', label: 'Circular', dots: 'dots' as DotType, corners: 'dot' as CornerSquareType, cornerDots: 'dot' as CornerDotType },
  ];

  const [formData, setFormData] = useState({
    url: '',
    text: '',
    wifiSSID: '',
    wifiPass: '',
    wifiEncryption: 'WPA',
    emailTo: '',
    emailSubject: '',
    emailBody: '',
    smsNumber: '',
    smsMessage: '',
    // Social Hub Data
    name: '',
    bio: '',
    facebook: '',
    instagram: '',
    whatsapp: '',
    youtube: '',
    twitter: '',
    linkedin: '',
    tiktok: '',
    snapchat: '',
    telegram: '',
    theme: 'gradient' as 'light' | 'dark' | 'gradient' | 'glass',
    slug: '',
    customDomain: ''
  });

  const [slugError, setSlugError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const getQRValue = () => {
    if (user && currentQRId) {
      return `${window.location.origin}/s/${currentQRId}`;
    }

    switch (activeType) {
      case 'url': return formData.url || 'https://example.com';
      case 'text': return formData.text || 'Hello World';
      case 'wifi': return `WIFI:S:${formData.wifiSSID};T:${formData.wifiEncryption};P:${formData.wifiPass};;`;
      case 'email': return `mailto:${formData.emailTo}?subject=${encodeURIComponent(formData.emailSubject)}&body=${encodeURIComponent(formData.emailBody)}`;
      case 'sms': return `smsto:${formData.smsNumber}:${formData.smsMessage}`;
      case 'social': return generatedId ? `${window.location.origin}/p/${generatedId}` : 'https://socialqr.link';
      default: return '';
    }
  };

  const getLogoUrl = () => {
    if (!qrLogo) return undefined;
    if (qrLogo === 'fb') return 'https://upload.wikimedia.org/wikipedia/commons/b/b8/2021_Facebook_icon.svg';
    if (qrLogo === 'ig') return 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png';
    if (qrLogo === 'yt') return 'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg';
    if (qrLogo === 'custom') return customLogo || undefined;
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeType !== 'social') return;

    setLoading(true);
    setSlugError(null);
    setFormError(null);

    const slug = formData.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (!slug) {
      setSlugError("Please enter a valid slug.");
      setLoading(false);
      return;
    }

    try {
      // Check slug uniqueness
      const docRef = doc(db, 'profiles', slug);
      let docSnap;
      try {
        docSnap = await getDoc(docRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `profiles/${slug}`);
      }
      
      if (docSnap && docSnap.exists()) {
        setSlugError("This URL slug is already taken.");
        setLoading(false);
        return;
      }

      // Check custom domain uniqueness if provided
      if (formData.customDomain.trim()) {
        const q = query(collection(db, 'profiles'), where('customDomain', '==', formData.customDomain.trim().toLowerCase()), limit(1));
        let querySnapshot;
        try {
          querySnapshot = await getDocs(q);
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, 'profiles');
        }
        if (querySnapshot && !querySnapshot.empty) {
          setSlugError("This custom domain is already registered to another profile.");
          setLoading(false);
          return;
        }
      }

      try {
        await setDoc(docRef, {
          name: formData.name,
          bio: formData.bio,
          links: {
            facebook: formData.facebook,
            instagram: formData.instagram,
            whatsapp: formData.whatsapp,
            youtube: formData.youtube,
            twitter: formData.twitter,
            linkedin: formData.linkedin,
            tiktok: formData.tiktok,
            snapchat: formData.snapchat,
            telegram: formData.telegram
          },
          theme: formData.theme,
          customDomain: formData.customDomain.trim().toLowerCase(),
          createdAt: serverTimestamp()
        });

        // Also save to QR history if logged in
        if (user) {
          await saveToHistory();
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `profiles/${slug}`);
      }
      setGeneratedId(slug);
    } catch (error: any) {
      console.error(error);
      let errorMessage = "An unexpected error occurred. Please try again.";
      
      try {
        const errInfo = JSON.parse(error.message);
        if (errInfo.error.includes('permission-denied')) {
          errorMessage = "You don't have permission to perform this action. Please sign in.";
        } else if (errInfo.error.includes('offline')) {
          errorMessage = "You appear to be offline. Please check your internet connection.";
        } else if (errInfo.error.includes('quota-exceeded')) {
          errorMessage = "The daily quota has been exceeded. Please try again tomorrow.";
        }
      } catch {
        // Not a JSON error, use default
      }
      
      setFormError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = async () => {
    if (!user) return null;
    setSaving(true);
    try {
      const qrData = {
        userId: user.uid,
        type: activeType,
        data: activeType === 'url' ? { url: formData.url } : 
              activeType === 'text' ? { text: formData.text } :
              activeType === 'wifi' ? { ssid: formData.wifiSSID, encryption: formData.wifiEncryption, pass: formData.wifiPass } :
              activeType === 'email' ? { to: formData.emailTo, subject: formData.emailSubject, body: formData.emailBody } :
              activeType === 'sms' ? { number: formData.smsNumber, message: formData.smsMessage } :
              { id: generatedId },
        styling: {
          fgColor: qrFgColor,
          bgColor: qrBgColor,
          dotsType: qrDotsType,
          cornersType: qrCornersType,
          cornerDotsType: qrCornerDotsType,
          logo: qrLogo,
          logoSize: qrLogoSize
        },
        scanCount: 0,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'qrcodes'), qrData);
      setCurrentQRId(docRef.id);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'qrcodes');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const downloadQR = async () => {
    if (!qrRef.current) return;
    setQrError(null);
    
    // Save to history first if logged in and not already saved
    let qrId = currentQRId;
    if (user && !qrId) {
      qrId = await saveToHistory();
    }

    try {
      const dataUrl = await toPng(qrRef.current, {
        quality: 1,
        pixelRatio: 4,
        backgroundColor: qrBgColor,
      });
      
      const downloadLink = document.createElement('a');
      downloadLink.download = `qr-code-${Date.now()}.png`;
      downloadLink.href = dataUrl;
      downloadLink.click();
    } catch (error) {
      console.error('Error generating QR code image:', error);
      setQrError("Failed to generate QR code image. Please try again.");
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomLogo(reader.result as string);
        setQrLogo('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const types = [
    { id: 'url', label: 'URL', icon: LinkIcon },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'wifi', label: 'WiFi', icon: Wifi },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'sms', label: 'SMS', icon: Smartphone },
    { id: 'social', label: 'Social Hub', icon: User },
  ];

  return (
    <div className="min-h-screen bg-blue-600 text-white relative overflow-hidden">
      {/* Enhanced Animated Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-24 -left-24 w-[600px] h-[600px] bg-blue-400 rounded-full blur-[140px] opacity-40" 
        />
        <motion.div 
          animate={{
            x: [0, -40, 0],
            y: [0, 60, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-500 rounded-full blur-[120px] opacity-20" 
        />
        <motion.div 
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-indigo-500 rounded-full blur-[180px] opacity-25" 
        />
        <motion.div 
          animate={{
            x: [0, 30, 0],
            y: [0, -50, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-48 -right-24 w-[700px] h-[700px] bg-sky-400 rounded-full blur-[140px] opacity-40" 
        />
        <motion.div 
          animate={{
            x: [0, -20, 0],
            y: [0, -40, 0],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-1/4 left-10 w-[300px] h-[300px] bg-pink-500 rounded-full blur-[100px] opacity-15" 
        />
      </div>

      <Navbar />

      <main className="max-w-7xl mx-auto py-8 px-4 md:px-6">
        {!authLoading && !user && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 text-white"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">Unlock Dynamic Features</h4>
                <p className="text-sm text-white/60">Create an account to track scans and edit your QR codes anytime.</p>
              </div>
            </div>
            <Link to="/login">
              <Button className="bg-white text-blue-600 hover:bg-white/90 font-bold px-6">
                Sign Up Free
              </Button>
            </Link>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Content Selection & Form */}
          <div className="lg:col-span-8 space-y-6">
            {/* Type Selector */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-2 flex flex-wrap gap-1">
              {types.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveType(t.id as QRType)}
                  className={cn(
                    "flex-1 min-w-[100px] flex flex-col items-center gap-2 py-3 px-2 rounded-xl transition-all",
                    activeType === t.id 
                      ? "bg-white text-blue-600 shadow-lg" 
                      : "hover:bg-white/10 text-white/70 hover:text-white"
                  )}
                >
                  <t.icon className="w-5 h-5" />
                  <span className="text-xs font-semibold">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Form Content */}
            <Card className="border-white/20 shadow-2xl bg-white/10 backdrop-blur-xl text-white">
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeType}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6"
                    >
                      {activeType === 'url' && (
                        <div className="space-y-4">
                          <h2 className="text-xl font-bold">Enter your Website URL</h2>
                          <Input 
                            label="URL" 
                            variant="glass"
                            placeholder="https://www.yourwebsite.com" 
                            value={formData.url}
                            onChange={(e: any) => setFormData({...formData, url: e.target.value})}
                          />
                        </div>
                      )}

                      {activeType === 'text' && (
                        <div className="space-y-4">
                          <h2 className="text-xl font-bold">Enter your Text</h2>
                          <TextArea 
                            label="Content" 
                            variant="glass"
                            placeholder="Type your message here..." 
                            className="min-h-[150px]"
                            value={formData.text}
                            onChange={(e: any) => setFormData({...formData, text: e.target.value})}
                          />
                        </div>
                      )}

                      {activeType === 'wifi' && (
                        <div className="space-y-4">
                          <h2 className="text-xl font-bold">WiFi Network Details</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input 
                              label="Network Name (SSID)" 
                              variant="glass"
                              placeholder="My Home WiFi" 
                              value={formData.wifiSSID}
                              onChange={(e: any) => setFormData({...formData, wifiSSID: e.target.value})}
                            />
                            <Input 
                              label="Password" 
                              variant="glass"
                              type="password"
                              placeholder="••••••••" 
                              value={formData.wifiPass}
                              onChange={(e: any) => setFormData({...formData, wifiPass: e.target.value})}
                            />
                          </div>
                        </div>
                      )}

                      {activeType === 'email' && (
                        <div className="space-y-4">
                          <h2 className="text-xl font-bold">Email Details</h2>
                          <Input 
                            label="To" 
                            variant="glass"
                            placeholder="hello@example.com" 
                            value={formData.emailTo}
                            onChange={(e: any) => setFormData({...formData, emailTo: e.target.value})}
                          />
                          <Input 
                            label="Subject" 
                            variant="glass"
                            placeholder="Inquiry about..." 
                            value={formData.emailSubject}
                            onChange={(e: any) => setFormData({...formData, emailSubject: e.target.value})}
                          />
                          <TextArea 
                            label="Body" 
                            variant="glass"
                            placeholder="Write your email content..." 
                            value={formData.emailBody}
                            onChange={(e: any) => setFormData({...formData, emailBody: e.target.value})}
                          />
                        </div>
                      )}

                      {activeType === 'sms' && (
                        <div className="space-y-4">
                          <h2 className="text-xl font-bold">SMS Details</h2>
                          <Input 
                            label="Phone Number" 
                            variant="glass"
                            placeholder="+1 234 567 890" 
                            value={formData.smsNumber}
                            onChange={(e: any) => setFormData({...formData, smsNumber: e.target.value})}
                          />
                          <TextArea 
                            label="Message" 
                            variant="glass"
                            placeholder="Type your SMS message..." 
                            value={formData.smsMessage}
                            onChange={(e: any) => setFormData({...formData, smsMessage: e.target.value})}
                          />
                        </div>
                      )}

                      {activeType === 'social' && (
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold">Create Social Hub Profile</h2>
                            <div className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase rounded-full">Dynamic</div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input 
                              label="Display Name" 
                              variant="glass"
                              placeholder="Bilal Basheer" 
                              value={formData.name}
                              onChange={(e: any) => setFormData({...formData, name: e.target.value})}
                            />
                            <Input 
                              label="Custom Slug" 
                              variant="glass"
                              placeholder="my-profile" 
                              error={slugError || undefined}
                              value={formData.slug}
                              onChange={(e: any) => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                            />
                            <Input 
                              label="Custom Domain (Optional)" 
                              variant="glass"
                              placeholder="profile.yourdomain.com" 
                              value={formData.customDomain}
                              onChange={(e: any) => setFormData({...formData, customDomain: e.target.value.toLowerCase()})}
                            />
                          </div>
                          <TextArea 
                            label="Bio" 
                            variant="glass"
                            placeholder="Tell the world about yourself..." 
                            value={formData.bio}
                            onChange={(e: any) => setFormData({...formData, bio: e.target.value})}
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                              <h3 className="text-sm font-semibold text-white/50 uppercase flex items-center gap-2">
                                <Share2 className="w-4 h-4" />
                                Main Socials
                              </h3>
                              <Input label="Facebook" variant="glass" placeholder="URL" value={formData.facebook} onChange={(e: any) => setFormData({...formData, facebook: e.target.value})} />
                              <Input label="Instagram" variant="glass" placeholder="URL" value={formData.instagram} onChange={(e: any) => setFormData({...formData, instagram: e.target.value})} />
                              <Input label="WhatsApp" variant="glass" placeholder="Phone Number" value={formData.whatsapp} onChange={(e: any) => setFormData({...formData, whatsapp: e.target.value})} />
                              <Input label="YouTube" variant="glass" placeholder="Channel URL" value={formData.youtube} onChange={(e: any) => setFormData({...formData, youtube: e.target.value})} />
                            </div>
                            <div className="space-y-4">
                              <h3 className="text-sm font-semibold text-white/50 uppercase flex items-center gap-2">
                                <Sparkles className="w-4 h-4" />
                                More Platforms
                              </h3>
                              <Input label="Twitter (X)" variant="glass" placeholder="URL" value={formData.twitter} onChange={(e: any) => setFormData({...formData, twitter: e.target.value})} />
                              <Input label="LinkedIn" variant="glass" placeholder="Profile URL" value={formData.linkedin} onChange={(e: any) => setFormData({...formData, linkedin: e.target.value})} />
                              <Input label="TikTok" variant="glass" placeholder="Username" value={formData.tiktok} onChange={(e: any) => setFormData({...formData, tiktok: e.target.value})} />
                              <Input label="Snapchat" variant="glass" placeholder="Username" value={formData.snapchat} onChange={(e: any) => setFormData({...formData, snapchat: e.target.value})} />
                              <Input label="Telegram" variant="glass" placeholder="Username" value={formData.telegram} onChange={(e: any) => setFormData({...formData, telegram: e.target.value})} />
                            </div>
                          </div>
                          <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-white/50 uppercase flex items-center gap-2">
                              <Palette className="w-4 h-4" />
                              Select Theme & Preview
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="grid grid-cols-2 gap-3">
                                {[
                                  { id: 'light', label: 'Light', desc: 'Clean & professional', class: 'bg-white border border-zinc-200' },
                                  { id: 'dark', label: 'Dark', desc: 'Sleek & modern', class: 'bg-zinc-900' },
                                  { id: 'gradient', label: 'Gradient', desc: 'Vibrant & bold', class: 'bg-gradient-to-br from-indigo-500 to-pink-500' },
                                  { id: 'glass', label: 'Glass Blue', desc: 'Frosted & elegant', class: 'bg-blue-600' }
                                ].map((t) => (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setFormData({...formData, theme: t.id as any})}
                                    className={cn(
                                      "p-3 rounded-xl transition-all border-2 flex flex-col items-center text-center group/theme",
                                      formData.theme === t.id ? "border-white bg-white/20 scale-105 shadow-lg" : "border-transparent bg-white/5 opacity-70 hover:opacity-100 hover:bg-white/10"
                                    )}
                                  >
                                    <div className={cn("w-full h-10 rounded-lg mb-2 shadow-sm transition-transform group-hover/theme:scale-95", t.class)} />
                                    <span className="text-white text-xs font-bold">{t.label}</span>
                                    <span className="text-[10px] text-white/50 mt-0.5 leading-tight">{t.desc}</span>
                                  </button>
                                ))}
                              </div>

                              {/* Live Theme Preview */}
                              <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                                <div className={cn(
                                  "relative aspect-[9/12] rounded-xl border border-white/20 overflow-hidden shadow-2xl transition-all duration-500",
                                  formData.theme === 'light' ? 'bg-zinc-50 text-zinc-900' : 
                                  formData.theme === 'dark' ? 'bg-zinc-950 text-white' : 
                                  formData.theme === 'gradient' ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white' : 
                                  'bg-blue-600 text-white'
                                )}>
                                  {formData.theme === 'glass' && (
                                    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-50">
                                      <div className="absolute -top-10 -left-10 w-24 h-24 bg-blue-400 rounded-full blur-xl animate-pulse" />
                                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-indigo-500 rounded-full blur-2xl opacity-40" />
                                      <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-sky-400 rounded-full blur-xl animate-pulse" />
                                    </div>
                                  )}
                                  <div className="p-4 flex flex-col items-center space-y-3 relative z-10">
                                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-xs font-bold">
                                      {formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}
                                    </div>
                                    <div className="text-center space-y-1">
                                      <div className="h-2 w-16 bg-current opacity-80 rounded-full mx-auto" />
                                      <div className="h-1.5 w-24 bg-current opacity-40 rounded-full mx-auto" />
                                    </div>
                                    <div className="w-full space-y-2 pt-2">
                                      {[1, 2, 3].map((i) => (
                                        <div key={i} className={cn(
                                          "h-8 w-full rounded-lg border flex items-center px-3 relative overflow-hidden group/link",
                                          formData.theme === 'light' ? 'bg-white border-zinc-100' : 
                                          formData.theme === 'glass' ? 'bg-white/10 backdrop-blur-md border-white/20' :
                                          'bg-white/10 border-white/10'
                                        )}>
                                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/link:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                                          <div className="w-4 h-4 rounded bg-white/20 mr-2" />
                                          <div className="h-1.5 w-12 bg-current opacity-40 rounded-full" />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="absolute bottom-2 left-0 right-0 text-[8px] text-center opacity-40">Preview Mode</div>
                                </div>
                              </div>
                            </div>
                          </div>
                          {formError && (
                            <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                              {formError}
                            </div>
                          )}
                          <Button className="w-full" variant="glass" disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                            Generate Social Hub
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </form>
              </CardContent>
            </Card>

            {/* Customization Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Presets */}
              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white lg:col-span-3">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Style Presets</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {presets.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setQrDotsType(p.dots);
                          setQrCornersType(p.corners);
                          setQrCornerDotsType(p.cornerDots);
                        }}
                        className={cn(
                          "px-4 py-2 rounded-xl border transition-all text-xs font-bold",
                          qrDotsType === p.dots && qrCornersType === p.corners && qrCornerDotsType === p.cornerDots
                            ? "bg-white text-blue-600 border-white shadow-lg scale-105"
                            : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Colors</p>
                      <div className="flex items-center gap-2 mt-1">
                        <input type="color" value={qrFgColor} onChange={(e) => setQrFgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none" />
                        <input type="color" value={qrBgColor} onChange={(e) => setQrBgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border border-white/20" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Layout className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Frames</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {['none', 'rounded', 'bracket', 'banner', 'circle'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setQrFrame(f)}
                        className={cn(
                          "group relative flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all duration-300",
                          qrFrame === f 
                            ? "bg-white/20 border-white shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-105" 
                            : "bg-white/5 border-transparent hover:bg-white/10 hover:border-white/20"
                        )}
                      >
                        <div className="w-10 h-10 flex items-center justify-center relative">
                          {/* Preview Icon/Shape */}
                          {f === 'none' && (
                            <div className="w-6 h-6 border-2 border-dashed border-white/30 rounded-sm" />
                          )}
                          {f === 'rounded' && (
                            <div className="w-8 h-8 border-2 border-white rounded-lg" />
                          )}
                          {f === 'bracket' && (
                            <div className="w-8 h-8 relative">
                              <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-white" />
                              <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-white" />
                              <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-white" />
                              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-white" />
                            </div>
                          )}
                          {f === 'banner' && (
                            <div className="w-8 h-8 border-2 border-white rounded-sm flex flex-col justify-end p-0.5">
                              <div className="h-1.5 w-full bg-white/50 rounded-[1px]" />
                            </div>
                          )}
                          {f === 'circle' && (
                            <div className="w-8 h-8 border-2 border-white rounded-full" />
                          )}
                          
                          {/* Mini QR Mockup inside */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-3.5 h-3.5 grid grid-cols-2 gap-0.5 opacity-40">
                              <div className="bg-white rounded-[0.5px]" />
                              <div className="bg-white rounded-[0.5px]" />
                              <div className="bg-white rounded-[0.5px]" />
                              <div className="bg-white rounded-[0.5px]" />
                            </div>
                          </div>
                        </div>
                        <span className={cn(
                          "text-[9px] font-bold uppercase transition-colors",
                          qrFrame === f ? "text-white" : "text-white/40"
                        )}>
                          {f === 'none' ? 'Off' : f}
                        </span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Type className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Patterns</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['square', 'dots', 'rounded', 'classy', 'classy-rounded', 'extra-rounded'] as DotType[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setQrDotsType(t)}
                        className={cn(
                          "p-2 rounded-lg border transition-all flex flex-col items-center gap-1",
                          qrDotsType === t ? "bg-white text-blue-600 border-white" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                        )}
                      >
                        <div className="w-4 h-4 flex items-center justify-center">
                          {t === 'square' && <div className="w-3 h-3 bg-current" />}
                          {t === 'dots' && <div className="w-2 h-2 rounded-full bg-current" />}
                          {t === 'rounded' && <div className="w-3 h-3 rounded-sm bg-current" />}
                          {t === 'classy' && <div className="w-3 h-3 rounded-tr-full rounded-bl-full bg-current" />}
                          {t === 'classy-rounded' && <div className="w-3 h-3 rounded-tr-xl rounded-bl-xl bg-current" />}
                          {t === 'extra-rounded' && <div className="w-3 h-3 rounded-full bg-current" />}
                        </div>
                        <span className="text-[8px] font-bold truncate w-full text-center">{t}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <QrCode className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Corners</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {(['square', 'dot', 'extra-rounded'] as CornerSquareType[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => setQrCornersType(t)}
                          className={cn(
                            "p-2 rounded-lg border transition-all flex flex-col items-center gap-1",
                            qrCornersType === t ? "bg-white text-blue-600 border-white" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "w-4 h-4 border-2 border-current",
                            t === 'dot' ? 'rounded-full' : t === 'extra-rounded' ? 'rounded-md' : 'rounded-none'
                          )} />
                          <span className="text-[8px] font-bold truncate w-full text-center">{t}</span>
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(['square', 'dot'] as CornerDotType[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => setQrCornerDotsType(t)}
                          className={cn(
                            "p-2 rounded-lg border transition-all flex flex-col items-center gap-1",
                            qrCornerDotsType === t ? "bg-white text-blue-600 border-white" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                          )}
                        >
                          <div className={cn(
                            "w-2 h-2 bg-current",
                            t === 'dot' ? 'rounded-full' : 'rounded-none'
                          )} />
                          <span className="text-[8px] font-bold truncate w-full text-center">Dot: {t}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/20 shadow-lg bg-white/10 backdrop-blur-xl text-white">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Settings2 className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-white/60 uppercase">Logo</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => setQrLogo(null)}
                      className={cn(
                        "w-8 h-8 rounded-lg border flex items-center justify-center transition-all",
                        qrLogo === null ? "bg-white text-blue-600 border-white" : "bg-white/5 border-white/10 text-white/60"
                      )}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    {[
                      { id: 'fb', icon: Facebook, color: '#1877F2' },
                      { id: 'ig', icon: Instagram, color: '#E4405F' },
                      { id: 'yt', icon: Youtube, color: '#FF0000' }
                    ].map((l) => (
                      <button
                        key={l.id}
                        onClick={() => setQrLogo(l.id)}
                        className={cn(
                          "w-8 h-8 rounded-lg border flex items-center justify-center transition-all",
                          qrLogo === l.id ? "bg-white border-white" : "bg-white/5 border-white/10"
                        )}
                      >
                        <l.icon className="w-4 h-4" style={{ color: qrLogo === l.id ? l.color : 'white' }} />
                      </button>
                    ))}
                    <label className={cn(
                      "w-8 h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer overflow-hidden",
                      qrLogo === 'custom' ? "bg-white border-white" : "bg-white/5 border-white/10"
                    )}>
                      <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
                      {customLogo ? (
                        <img src={customLogo} alt="Custom" className="w-full h-full object-cover" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-white/60" />
                      )}
                    </label>
                  </div>
                  {qrLogo && (
                    <div className="space-y-2 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase text-white/60">Logo Size</span>
                        <span className="text-[10px] font-bold text-white">{qrLogoSize}px</span>
                      </div>
                      <input 
                        type="range" 
                        min="20" 
                        max="80" 
                        value={qrLogoSize} 
                        onChange={(e) => setQrLogoSize(parseInt(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right: Preview */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <Card className="border-white/20 shadow-2xl bg-white/10 backdrop-blur-2xl p-8 flex flex-col items-center text-white">
                <div className="w-full aspect-square bg-white/5 rounded-3xl flex items-center justify-center p-8 shadow-inner relative overflow-hidden group">
                  <div 
                    ref={qrRef}
                    className={cn(
                      "relative p-4 transition-all duration-300",
                      qrFrame === 'rounded' && "border-4 rounded-[2rem]",
                      qrFrame === 'bracket' && "before:absolute before:top-0 before:left-0 before:w-8 before:h-8 before:border-t-4 before:border-l-4 after:absolute after:bottom-0 after:right-0 after:w-8 after:h-8 after:border-b-4 after:border-r-4",
                      qrFrame === 'banner' && "pb-12 border-4 rounded-2xl",
                      qrFrame === 'circle' && "border-4 rounded-full p-8"
                    )}
                    style={{ 
                      borderColor: qrFrame !== 'none' ? qrFgColor : 'transparent',
                    }}
                  >
                    {/* Custom styles for pseudo-elements when using bracket frame */}
                    {qrFrame === 'bracket' && (
                      <style>{`
                        .qr-bracket::before, .qr-bracket::after { border-color: ${qrFgColor} !important; }
                      `}</style>
                    )}
                    <div className={cn(qrFrame === 'bracket' && "qr-bracket")}>
                      <QRCode 
                        value={getQRValue()} 
                        size={256} 
                        fgColor={qrFgColor}
                        bgColor={qrBgColor}
                        dotsType={qrDotsType}
                        cornersType={qrCornersType}
                        cornerDotsType={qrCornerDotsType}
                        logo={getLogoUrl()}
                        logoSize={qrLogoSize}
                        className="relative z-10 rounded-xl overflow-hidden"
                      />
                    </div>
                    {qrFrame === 'banner' && (
                      <div 
                        className="absolute bottom-0 left-0 right-0 h-10 flex items-center justify-center"
                        style={{ backgroundColor: qrFgColor }}
                      >
                        <span 
                          className="font-black text-sm tracking-widest"
                          style={{ color: qrBgColor }}
                        >
                          SCAN ME
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </div>

                <div className="mt-8 w-full space-y-4">
                  <div className="text-center">
                    <h3 className="font-bold text-lg">QR Code Preview</h3>
                    <p className="text-sm text-white/60">Scan to test your code</p>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    {qrError && (
                      <div className="p-2 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-[10px] text-center animate-in fade-in slide-in-from-top-1">
                        {qrError}
                      </div>
                    )}
                    <Button 
                      onClick={downloadQR} 
                      disabled={saving}
                      className="w-full bg-white text-blue-600 hover:bg-white/90 border-none font-bold shadow-xl flex items-center justify-center gap-2"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      {user ? (currentQRId ? 'Download PNG' : 'Save & Download') : 'Download PNG'}
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="glass" size="sm" className="text-xs">SVG</Button>
                      <Button variant="glass" size="sm" className="text-xs">EPS</Button>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Stats/Info */}
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-white shadow-xl">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Pro Tip
                </h4>
                <p className="text-sm text-white/80 leading-relaxed">
                  Dynamic QR codes allow you to change the destination URL even after printing. Try our Social Hub for a dynamic experience!
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
