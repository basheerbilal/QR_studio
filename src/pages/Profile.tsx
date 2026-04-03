import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { Facebook, Instagram, Youtube, MessageCircle, Loader2, Share2, ArrowLeft, Twitter, Linkedin, Music2, Ghost, Send, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Button } from '../components/ui/Button';

const LinkPreview = ({ url, isVisible }: { url: string; isVisible: boolean }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isVisible && !data && !loading && !error) {
      setLoading(true);
      fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`)
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            setData(res.data);
          } else {
            setError(true);
          }
        })
        .catch(() => setError(true))
        .finally(() => setLoading(false));
    }
  }, [isVisible, url, data, loading, error]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-2xl p-3 shadow-2xl z-50 pointer-events-none overflow-hidden"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-white/50" />
              <span className="text-[10px] font-medium text-white/40 uppercase tracking-widest">Fetching Preview</span>
            </div>
          ) : data ? (
            <div className="space-y-2">
              {data.image?.url && (
                <div className="relative aspect-video rounded-xl overflow-hidden mb-2">
                  <img 
                    src={data.image.url} 
                    alt={data.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {data.logo?.url && (
                    <img 
                      src={data.logo.url} 
                      alt="logo" 
                      className="absolute bottom-2 left-2 w-6 h-6 rounded-lg bg-white/20 backdrop-blur-md p-1"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              )}
              <div className="px-1">
                <h4 className="font-bold text-xs text-white line-clamp-1 mb-1">{data.title}</h4>
                <p className="text-[10px] text-white/60 line-clamp-2 leading-relaxed">{data.description}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-4 gap-2 opacity-50">
              <ExternalLink className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Visit Link</span>
            </div>
          )}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white/10 backdrop-blur-3xl border-b border-r border-white/20 rotate-45" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function Profile({ id: propId }: { id?: string }) {
  const { id: paramId } = useParams();
  const id = propId || paramId;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'profiles', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile({ id: docSnap.id, ...docSnap.data() } as UserProfile);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4 text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-zinc-500 mb-8">Profile not found or has been removed.</p>
        <Button onClick={() => { window.location.href = '/'; }}>Go Home</Button>
      </div>
    );
  }

  const themeClasses = {
    light: 'bg-zinc-50 text-zinc-900',
    dark: 'bg-zinc-950 text-white',
    gradient: 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white',
    glass: 'bg-blue-600 text-white'
  };

  const socialIcons = {
    facebook: Facebook,
    instagram: Instagram,
    whatsapp: MessageCircle,
    youtube: Youtube,
    twitter: Twitter,
    linkedin: Linkedin,
    tiktok: Music2,
    snapchat: Ghost,
    telegram: Send
  };

  const socialColors = {
    facebook: 'bg-[#1877F2]',
    instagram: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
    whatsapp: 'bg-[#25D366]',
    youtube: 'bg-[#FF0000]',
    twitter: 'bg-[#1DA1F2]',
    linkedin: 'bg-[#0077B5]',
    tiktok: 'bg-[#000000]',
    snapchat: 'bg-[#FFFC00]',
    telegram: 'bg-[#0088CC]'
  };

  const getSocialUrl = (platform: string, value: string) => {
    if (value.startsWith('http')) return value;
    switch (platform) {
      case 'facebook': return `https://facebook.com/${value}`;
      case 'instagram': return `https://instagram.com/${value}`;
      case 'whatsapp': return `https://wa.me/${value}`;
      case 'youtube': return `https://youtube.com/${value}`;
      case 'twitter': return `https://twitter.com/${value}`;
      case 'linkedin': return `https://linkedin.com/in/${value}`;
      case 'tiktok': return `https://tiktok.com/@${value}`;
      case 'snapchat': return `https://snapchat.com/add/${value}`;
      case 'telegram': return `https://t.me/${value}`;
      default: return `https://${value}`;
    }
  };

  const links = Object.entries(profile.links).filter(([_, url]) => !!url) as [string, string][];

  return (
    <div className={cn("min-h-screen flex flex-col items-center py-16 px-4 relative overflow-hidden", themeClasses[profile.theme])}>
      {profile.theme === 'glass' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-48 -left-48 w-[600px] h-[600px] bg-blue-400 rounded-full blur-[140px] opacity-40 animate-pulse" />
          <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-500 rounded-full blur-[120px] opacity-20 animate-bounce" style={{ animationDuration: '10s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-indigo-500 rounded-full blur-[180px] opacity-25" />
          <div className="absolute -bottom-48 -right-48 w-[600px] h-[600px] bg-sky-400 rounded-full blur-[140px] opacity-40 animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
      )}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full mx-auto flex items-center justify-center text-3xl font-bold border-4 border-white/30"
          >
            {profile.name.charAt(0).toUpperCase()}
          </motion.div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            <p className="opacity-80 text-sm max-w-[280px] mx-auto">{profile.bio}</p>
          </div>
        </div>

        {/* Links */}
        <div className="space-y-4">
          {links.length > 0 ? (
            links.map(([platform, url], index) => {
              const Icon = socialIcons[platform as keyof typeof socialIcons];
              const fullUrl = getSocialUrl(platform, url);
              return (
                <div key={platform} className="relative">
                  <LinkPreview url={fullUrl} isVisible={hoveredLink === platform} />
                  <motion.a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onMouseEnter={() => setHoveredLink(platform)}
                    onMouseLeave={() => setHoveredLink(null)}
                    whileHover={{ scale: 1.02, y: -4, transition: { duration: 0.2 } }}
                    whileFocus={{ scale: 1.02, y: -4, transition: { duration: 0.2 } }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      "flex items-center p-4 rounded-2xl shadow-lg transition-all group relative overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white/50",
                      profile.theme === 'light' ? 'bg-white text-zinc-900 border border-zinc-100 focus-visible:ring-zinc-400' : 
                      profile.theme === 'glass' ? 'bg-white/10 backdrop-blur-2xl text-white border border-white/20 shadow-xl hover:bg-white/20' :
                      'bg-white/10 backdrop-blur-md text-white border border-white/10'
                    )}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
                    <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className={cn("p-2 rounded-xl mr-4 transition-transform group-hover:scale-110 group-hover:rotate-3", socialColors[platform as keyof typeof socialColors])}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-semibold capitalize">{platform}</span>
                    <div className="ml-auto opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0 translate-x-2">
                      <Share2 className="w-4 h-4" />
                    </div>
                  </motion.a>
                </div>
              );
            })
          ) : (
            <div className="text-center opacity-50 py-8">No links shared yet.</div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-12 text-center">
          <a 
            href="/" 
            className="inline-flex items-center text-xs opacity-60 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="w-3 h-3 mr-1" />
            Create your own SocialQR
          </a>
        </div>
      </motion.div>
    </div>
  );
}
