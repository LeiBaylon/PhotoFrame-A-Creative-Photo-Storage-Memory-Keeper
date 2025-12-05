import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { User, Photo, Album, AppState, FrameStyle, Notification, SortOption, Feature } from './types';
import { ConfirmationModal } from './components/ConfirmationModal';
import { EditorPage } from './components/EditorPage';
import { Frame } from './components/Frame';
import { Camera, Grid, Book, LogOut, Upload, Plus, Search, Loader2, CheckCircle, XCircle, Info, Heart, LayoutTemplate, Clock, ArrowRight, ArrowLeft, Shield, Sparkles, Image as ImageIcon, ChevronRight, Moon, Sun, User as UserIcon, MapPin, Calendar, Edit2, Save, X, ChevronDown, ChevronUp, Star, Quote, Eye, EyeOff, Trash2, RefreshCw, Play, Pause, FileText, Mail, Lock, Filter, CheckSquare, Square, LayoutGrid, List, HardDrive, Hash, Activity, Settings, Bell, Globe, Cpu, MoreVertical, FolderPlus, FolderMinus, Menu, ChevronLeft, UploadCloud, ImagePlus, Users, Plane, PenTool, Check } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

// --- Toast Component ---
const Toast: React.FC<{ notification: Notification; onClose: () => void }> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-800',
    error: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-800',
    info: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800'
  };

  const icons = {
    success: <CheckCircle size={18} />,
    error: <XCircle size={18} />,
    info: <Info size={18} />
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`fixed bottom-6 right-6 z-[100] px-4 py-3 rounded-xl shadow-xl border flex items-center gap-3 backdrop-blur-md ${colors[notification.type]}`}
    >
      {icons[notification.type]}
      <span className="text-sm font-medium">{notification.message}</span>
    </motion.div>
  );
};

// --- Mock Data ---
const MOCK_USER: User = {
  id: 'u1',
  name: 'Jane Doe',
  email: 'jane@photoframe.app',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150',
  bio: 'Photography enthusiast capturing moments one frame at a time. Lover of sunsets, vintage cameras, and coffee.',
  location: 'San Francisco, CA',
  joinedDate: '2023-10-15'
};

const INITIAL_PHOTOS: Photo[] = Array.from({ length: 16 }).map((_, i) => ({
  id: `p${i}`,
  url: `https://picsum.photos/seed/${i + 200}/800/1000`,
  title: `Memory ${i + 1}`,
  caption: 'A wonderful moment captured in time, preserved forever in this frame.',
  date: new Date(Date.now() - i * 86400000 * (Math.random() * 30)).toISOString(),
  location: i % 3 === 0 ? 'Paris, France' : i % 2 === 0 ? 'Kyoto, Japan' : 'Home',
  tags: i % 2 === 0 ? ['travel', 'summer'] : ['home'],
  frameStyle: i % 4 === 0 ? FrameStyle.POLAROID : i % 5 === 0 ? FrameStyle.GOLD_ELEGANCE : FrameStyle.NONE,
  isFavorite: i % 5 === 0,
  deleted: false
}));

const INITIAL_ALBUMS: Album[] = [
  { id: 'a1', title: 'Summer Vacations', description: 'Sun, sand, and smiles', photoIds: ['p0', 'p1', 'p2'], coverPhotoId: 'p1', createdAt: new Date().toISOString() },
  { id: 'a2', title: 'City Lights', description: 'Urban exploration', photoIds: ['p3', 'p4'], createdAt: new Date().toISOString() },
  { id: 'a3', title: 'Family', description: 'Moments that matter', photoIds: ['p5', 'p6'], createdAt: new Date().toISOString() },
];

// --- Components ---

const SidebarItem: React.FC<{ icon: any; label: string; to: string; active?: boolean; onClick?: () => void; collapsed?: boolean }> = ({ icon: Icon, label, to, active, onClick, collapsed }) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => onClick ? onClick() : navigate(to)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group relative ${active ? 'bg-maroon text-white shadow-lg shadow-maroon/20 dark:bg-gold dark:text-maroon' : 'hover:bg-stone-100 dark:hover:bg-white/10 text-charcoal/70 dark:text-white/70 hover:text-maroon dark:hover:text-gold'} ${collapsed ? 'justify-center' : ''}`}
      title={collapsed ? label : undefined}
    >
      <Icon size={20} className={active ? '' : 'group-hover:scale-110 transition-transform'} />
      {!collapsed && <span className="font-medium text-sm whitespace-nowrap overflow-hidden transition-all duration-300">{label}</span>}
      {active && <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-8 bg-maroon dark:bg-gold rounded-r-full hidden" />} 
    </div>
  );
};

const Layout: React.FC<{ 
  user: User; 
  onLogout: () => void; 
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  children: React.ReactNode;
}> = ({ user, onLogout, isDarkMode, toggleDarkMode, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  
  const handleUploadClick = () => {
    navigate('/editor/new');
  };

  return (
    <div className="flex h-screen bg-paper dark:bg-dark-paper transition-colors duration-500 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={{ width: 256 }}
        animate={{ width: collapsed ? 80 : 256 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white dark:bg-dark-surface border-r border-stone dark:border-white/10 flex flex-col z-20 shadow-xl hidden md:flex relative"
      >
        <div className={`p-6 flex items-center gap-3 h-20 ${collapsed ? 'justify-center' : ''}`}>
          <div className="bg-maroon dark:bg-gold text-white dark:text-maroon p-2 rounded-xl shadow-lg shrink-0">
            <Camera size={24} />
          </div>
          {!collapsed && (
            <motion.span 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="font-serif text-2xl font-bold text-maroon dark:text-gold tracking-tight whitespace-nowrap overflow-hidden"
            >
              PhotoFrame
            </motion.span>
          )}
        </div>

        {/* Collapse Toggle */}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-9 bg-white dark:bg-neutral-800 border border-stone-200 dark:border-white/30 p-1 rounded-full shadow-md text-charcoal/60 dark:text-white hover:text-maroon dark:hover:text-gold transition-colors z-50"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>



        <nav className="flex-1 px-3 space-y-2 overflow-y-auto custom-scrollbar">
          {!collapsed && <div className="px-4 pb-2 text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40">Menu</div>}
          <SidebarItem icon={Grid} label="Gallery" to="/gallery" active={location.pathname === '/gallery'} collapsed={collapsed} />
          <SidebarItem icon={Book} label="Albums" to="/albums" active={location.pathname.startsWith('/albums')} collapsed={collapsed} />
          <SidebarItem icon={Heart} label="Favorites" to="/favorites" active={location.pathname === '/favorites'} collapsed={collapsed} />
          <SidebarItem icon={EyeOff} label="Hidden" to="/hidden" active={location.pathname === '/hidden'} collapsed={collapsed} />
          <SidebarItem icon={Trash2} label="Trash" to="/trash" active={location.pathname === '/trash'} collapsed={collapsed} />
          
          {!collapsed && <div className="px-4 pb-2 pt-6 text-xs font-bold uppercase tracking-wider text-charcoal/40 dark:text-white/40">Account</div>}
          <SidebarItem icon={UserIcon} label="Profile" to="/profile" active={location.pathname === '/profile'} collapsed={collapsed} />
        </nav>

        <div className="p-4 border-t border-stone dark:border-white/10 bg-stone-50 dark:bg-white/5">
           <div className={`flex items-center gap-3 mb-4 ${collapsed ? 'justify-center' : 'px-2'}`}>
              <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full border-2 border-white dark:border-white/20 shadow-sm object-cover shrink-0" />
              {!collapsed && (
                <div className="flex-1 min-w-0">
                   <p className="text-sm font-bold text-charcoal dark:text-white truncate">{user.name}</p>
                   <p className="text-xs text-charcoal/50 dark:text-white/50 truncate">{user.email}</p>
                </div>
              )}
           </div>
           <div className={`flex gap-2 ${collapsed ? 'flex-col' : ''}`}>
              <button onClick={toggleDarkMode} className="flex-1 p-2 rounded-lg bg-white dark:bg-white/10 border border-stone dark:border-white/10 hover:bg-stone-100 dark:hover:bg-white/20 text-charcoal/70 dark:text-white/70 flex items-center justify-center transition-colors" title="Toggle Theme">
                 {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={onLogout} className="flex-1 p-2 rounded-lg bg-white dark:bg-white/10 border border-stone dark:border-white/10 hover:bg-red-50 hover:text-red-500 hover:border-red-200 text-charcoal/70 dark:text-white/70 flex items-center justify-center transition-colors" title="Logout">
                 <LogOut size={18} />
              </button>
           </div>
        </div>
      </motion.aside>
      
      {/* Mobile Header (simplified) */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-dark-surface z-30 flex items-center justify-between px-4 border-b border-stone dark:border-white/10">
         <div className="flex items-center gap-2">
            <Menu className="text-charcoal dark:text-white" />
            <div className="font-serif font-bold text-lg text-maroon dark:text-gold">PhotoFrame</div>
         </div>
         <button onClick={onLogout}><LogOut size={20} className="text-charcoal dark:text-white" /></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth custom-scrollbar pt-16 md:pt-0">
        {children}
      </main>
    </div>
  );
};

// --- Landing Page ---
const FeatureCard: React.FC<Feature> = ({ icon: Icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -8, scale: 1.03, boxShadow: "0 0 40px rgba(214, 182, 90, 0.5)" }} 
    className="glass-panel p-6 rounded-2xl border border-white/40 shadow-lg dark:border-white/10 dark:bg-white/5"
  >
    <div className="w-12 h-12 bg-maroon/10 dark:bg-gold/10 rounded-xl flex items-center justify-center text-maroon dark:text-gold mb-4"><Icon size={24} /></div>
    <h3 className="font-serif text-xl font-bold text-charcoal dark:text-white mb-2">{title}</h3>
    <p className="text-charcoal/70 dark:text-white/60 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

const LandingNavbar: React.FC<{ isDarkMode: boolean; toggleDarkMode: () => void }> = ({ isDarkMode, toggleDarkMode }) => {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 md:px-12 transition-all duration-300 ${scrolled ? 'bg-white/80 dark:bg-dark-surface/80 backdrop-blur-lg border-b border-stone/50 dark:border-white/10 shadow-md' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-maroon dark:bg-gold text-white dark:text-maroon p-1.5 rounded-lg">
            <Camera size={20} />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight text-maroon dark:text-gold">PhotoFrame</span>
        </Link>
        <div className="flex items-center gap-4">
          <button onClick={toggleDarkMode} className="p-2 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 transition-colors text-charcoal dark:text-gold">{isDarkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
          <Link to="/login" className="text-sm font-medium hover:text-maroon dark:hover:text-gold transition-colors hidden md:block">Sign In</Link>
          <Link to="/login" state={{ isRegister: true }} className="bg-maroon dark:bg-gold text-white dark:text-maroon px-5 py-2.5 rounded-full text-sm font-medium hover:bg-maroon-light dark:hover:bg-gold-light transition-all shadow-lg hover:shadow-maroon/20">Get Started</Link>
        </div>
      </div>
    </nav>
  );
};

const PublicFooter: React.FC = () => (
  <footer className="bg-paper dark:bg-dark-surface py-12 px-6 border-t border-maroon/10 dark:border-white/10 relative transition-colors duration-500">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
       <div className="flex items-center gap-2 opacity-80"><Camera size={20} className="text-maroon dark:text-gold"/><span className="font-serif font-bold text-maroon dark:text-gold">PhotoFrame</span></div>
       <div className="text-sm text-charcoal/50 dark:text-white/40">© 2024 PhotoFrame. All rights reserved.</div>
       <div className="flex gap-6 text-sm font-medium text-charcoal/60 dark:text-white/60"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/contact">Contact</Link></div>
    </div>
  </footer>
);

const LandingPage: React.FC<{ isDarkMode: boolean; toggleDarkMode: () => void }> = ({ isDarkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const toggleFaq = (index: number) => setFaqOpen(faqOpen === index ? null : index);
  
  const heroText = "Your memories, framed beautifully.".split(" ");
  const heroTextContainer = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 * i },
    }),
  };
  const heroTextChild = {
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 12, stiffness: 100 },
    },
    hidden: { opacity: 0, y: 20 },
  };

  const featureDetails = [
    {
      title: "AI-Powered Organization",
      description: "Spend less time managing and more time reminiscing. Our intelligent AI automatically suggests titles, writes captions, and adds relevant tags to your photos, turning a collection of images into a browsable story.",
      image: "https://images.unsplash.com/photo-1678043639454-a253a031952d?q=80&w=1200&auto=format&fit=crop",
      icon: Sparkles
    },
    {
      title: "Elegant Framing Studio",
      description: "Every memory deserves the perfect presentation. Choose from a curated library of premium digital frames—from classic polaroids to modern museum-quality mattes—to give your photos the finish they deserve.",
      image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=1200&auto=format&fit=crop",
      icon: LayoutTemplate
    },
    {
      title: "Private & Secure Cloud",
      description: "Your stories are yours alone. We provide a secure, encrypted home for your most precious memories, ensuring they are protected and accessible only to you, whenever you need them.",
      image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop",
      icon: Shield
    }
  ];

  const faqItems = [
    {q: "Is PhotoFrame free to use?", a: "Yes, PhotoFrame offers a generous free plan that's perfect for getting started. It includes 500 photo uploads, AI features, and all our beautiful frame styles."},
    {q: "How does the AI captioning work?", a: "We use the state-of-the-art Google Gemini API to analyze the contents of your image. It identifies objects, scenes, and context to generate a fitting and evocative description for your memory."},
    {q: "Are my photos safe and private?", a: "Absolutely. Privacy is our top priority. All your photos are encrypted in transit and at rest. You have full control over who sees your memories."},
    {q: "Can I share my photos or albums?", a: "Sharing features are planned for a future update. Our goal is to allow you to securely share specific memories or entire albums with friends and family via private links."},
    {q: "Can I edit my photos after uploading?", a: "Currently, PhotoFrame focuses on organization and presentation. While we don't offer in-depth photo editing tools like cropping or filters, you can always update the title, caption, date, and other metadata associated with your memory."},
    {q: "What happens if I reach my storage limit?", a: "On our free 'Hobbyist' plan, you can store up to 500 photos. If you reach this limit, you'll need to upgrade to our 'Pro' plan (coming soon) to add more memories. You will always have access to the photos you've already uploaded."}
  ];

  return (
    <div className="min-h-screen font-sans text-charcoal dark:text-white relative overflow-x-hidden bg-paper dark:bg-dark-paper transition-colors duration-500">
      <LandingNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <motion.div className="absolute inset-0 z-0" style={{ y: parallaxY }}>
          <img src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=2958&auto=format&fit=crop" alt="Beautiful nature landscape" className="w-full h-full object-cover opacity-100 dark:opacity-60 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/50 to-transparent dark:from-dark-paper dark:via-dark-paper/50 dark:to-transparent"></div>
        </motion.div>

        <div className="relative z-10 text-center max-w-4xl mx-auto -mt-16">
          <motion.h1 variants={heroTextContainer} initial="hidden" animate="visible" className="font-serif text-5xl md:text-7xl font-bold text-charcoal dark:text-white mb-6 leading-tight text-shadow-lg drop-shadow-md">
             {heroText.map((word, index) => (
                <motion.span key={index} variants={heroTextChild} className={`inline-block mr-3 md:mr-5 ${[2,3].includes(index) ? 'italic text-maroon dark:text-gold-light' : ''}`}>
                   {word}
                </motion.span>
             ))}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="text-lg md:text-xl text-charcoal/80 dark:text-white/90 mb-10 max-w-2xl mx-auto font-light leading-relaxed text-shadow-sm">PhotoFrame is the elegant home for your most cherished moments. Organize, frame, and preserve your legacy with AI-powered tools and premium aesthetics.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8 }} className="flex flex-col sm:flex-row items-center justify-center gap-4"><button onClick={() => navigate('/login', { state: { isRegister: true } })} className="bg-maroon dark:bg-gold text-white dark:text-maroon px-8 py-4 rounded-full font-bold text-lg hover:bg-maroon-light dark:hover:bg-gold-light transition-all shadow-xl hover:scale-105 active:scale-100 flex items-center gap-2 dark:animate-button-glow">Start Your Gallery <ChevronRight size={20} /></button></motion.div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-24 px-6 bg-white dark:bg-dark-surface">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-bold text-maroon dark:text-gold mb-4">Simple Steps to Timeless Memories</h2>
            <p className="text-charcoal/60 dark:text-white/60 max-w-2xl mx-auto">From upload to masterpiece in just a few clicks.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16 relative">
            <div className="absolute top-12 left-0 w-full h-px hidden md:block">
              <svg width="100%" height="2" className="stroke-current text-stone-200 dark:text-white/20"><line x1="0" y1="1" x2="100%" y2="1" strokeWidth="2" strokeDasharray="8 8" /></svg>
            </div>
            {[
              { icon: UploadCloud, title: "Upload Your Photos", description: "Securely add your photos from any device. We keep them safe and private in your personal gallery." },
              { icon: Sparkles, title: "Witness AI Magic", description: "Our smart AI, powered by Google Gemini, automatically generates titles, captions, and tags for each memory." },
              { icon: LayoutTemplate, title: "Frame & Cherish", description: "Choose from a variety of beautiful frames to give your photos the perfect finishing touch and organize them into albums." }
            ].map((step, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.5, delay: index * 0.2 }} className="text-center relative bg-paper dark:bg-dark-paper p-8 rounded-2xl border border-stone-100 dark:border-white/10 shadow-lg">
                <div className="w-16 h-16 bg-maroon/10 dark:bg-gold/10 rounded-full flex items-center justify-center text-maroon dark:text-gold mb-6 mx-auto ring-8 ring-white dark:ring-dark-surface">
                  <step.icon size={32} />
                </div>
                <h3 className="font-serif text-xl font-bold text-charcoal dark:text-white mb-2">{step.title}</h3>
                <p className="text-charcoal/70 dark:text-white/60 text-sm leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* A Deeper Look Section */}
      <section className="py-24 px-6 bg-paper dark:bg-dark-paper relative transition-colors duration-500">
        <div className="max-w-6xl mx-auto relative z-10 space-y-24">
          <div className="text-center"><h2 className="font-serif text-4xl font-bold text-maroon dark:text-gold mb-4">A Deeper Look</h2><p className="text-charcoal/60 dark:text-white/60 max-w-2xl mx-auto">Discover how PhotoFrame elevates your photo experience.</p></div>
          {featureDetails.map((feature, index) => (
             <motion.div key={feature.title} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }} className={`flex flex-col md:flex-row items-center gap-12 ${index % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
                <div className="md:w-1/2">
                    <div className="flex items-center gap-4 mb-4"><div className="w-12 h-12 bg-maroon/10 dark:bg-gold/10 rounded-xl flex items-center justify-center text-maroon dark:text-gold"><feature.icon size={24}/></div><h3 className="font-serif text-3xl font-bold text-charcoal dark:text-white">{feature.title}</h3></div>
                    <p className="text-charcoal/70 dark:text-white/70 leading-relaxed">{feature.description}</p>
                </div>
                <div className="md:w-1/2"><img src={feature.image} alt={feature.title} className="rounded-2xl shadow-2xl w-full h-full object-cover aspect-square" /></div>
             </motion.div>
          ))}
        </div>
      </section>
      
      {/* Designed for Every Story */}
      <section className="py-24 px-6 bg-white dark:bg-dark-surface border-y border-maroon/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16"><h2 className="font-serif text-4xl font-bold text-maroon dark:text-gold mb-4">Designed for Every Story</h2><p className="text-charcoal/60 dark:text-white/60 max-w-2xl mx-auto">Whether you're a parent, an adventurer, or a creative spirit, PhotoFrame is your canvas.</p></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard icon={Users} title="For Families" description="Chronicle your family's growth, from first steps to graduation. Create shared albums that become digital heirlooms." />
            <FeatureCard icon={Plane} title="For Travelers" description="Document your journeys with rich context. Automatically tag locations and curate albums from every corner of the globe." />
            <FeatureCard icon={PenTool} title="For Creatives" description="Your personal portfolio. Showcase your photography or design work with elegant frames and a clean, beautiful interface." />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-paper dark:bg-dark-paper relative"><div className="max-w-6xl mx-auto"><div className="grid grid-cols-1 md:grid-cols-3 gap-8">{[{n:"Sarah L.", t:"Finally, a photo app that's as beautiful as the memories it holds. The AI captions are a game-changer!"}, {n:"Mike R.", t:"I love the variety of frames. It makes my travel photos look like they belong in a gallery. Highly recommend!"}, {n:"Jen K.", t:"As a mom, being able to quickly organize photos into albums and know they're safely backed up is priceless."}].map((t,i)=><motion.div key={i} whileHover={{ y: -5, scale: 1.02 }} className="bg-white dark:bg-white/5 p-8 rounded-2xl shadow-lg border border-stone dark:border-white/10"><Quote className="text-gold mb-4"/><p className="italic mb-4 text-charcoal/80 dark:text-white/80">"{t.t}"</p><p className="font-bold text-charcoal dark:text-white">- {t.n}</p></motion.div>)}</div></div></section>

      {/* Pricing Section */}
      <section className="py-24 px-6 bg-white dark:bg-dark-surface">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-bold text-maroon dark:text-gold mb-4">Find the Perfect Plan</h2>
            <p className="text-charcoal/60 dark:text-white/60 max-w-2xl mx-auto">Start for free, and grow with your collection.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-start">
            <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="bg-paper dark:bg-dark-paper p-8 rounded-2xl border-2 border-maroon dark:border-gold shadow-2xl relative">
              <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 px-4 py-1 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-full text-xs font-bold uppercase tracking-wider">Most Popular</div>
              <h3 className="font-serif text-3xl font-bold text-charcoal dark:text-white text-center mb-2">Hobbyist</h3>
              <p className="text-center text-charcoal/60 dark:text-white/60 mb-6">For getting started</p>
              <p className="text-center text-5xl font-bold font-serif text-maroon dark:text-gold mb-8">Free</p>
              <ul className="space-y-4 mb-10 text-charcoal/80 dark:text-white/80">
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> 500 Photo Uploads</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> AI Captioning & Tagging</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> All Frame Styles</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> Unlimited Albums</li>
              </ul>
              <button onClick={() => navigate('/login', { state: { isRegister: true } })} className="w-full bg-maroon dark:bg-gold text-white dark:text-maroon py-3 rounded-full font-bold hover:opacity-90 transition-opacity">Get Started for Free</button>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.2 }} className="bg-paper dark:bg-dark-paper p-8 rounded-2xl border border-stone-200 dark:border-white/10 shadow-lg">
              <h3 className="font-serif text-3xl font-bold text-charcoal dark:text-white text-center mb-2">Pro</h3>
              <p className="text-center text-charcoal/60 dark:text-white/60 mb-6">For the serious archivist</p>
              <p className="text-center text-5xl font-bold font-serif text-charcoal dark:text-white mb-8">$10<span className="text-lg text-charcoal/50 dark:text-white/50">/mo</span></p>
              <ul className="space-y-4 mb-10 text-charcoal/80 dark:text-white/80">
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> Unlimited Photo Uploads</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> Advanced AI Features</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> Cloud Video Storage</li>
                <li className="flex items-center gap-3"><Check size={18} className="text-emerald-500" /> Priority Support</li>
              </ul>
              <button disabled className="w-full bg-stone-200 dark:bg-white/10 text-charcoal/50 dark:text-white/50 py-3 rounded-full font-bold cursor-not-allowed">Coming Soon</button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 bg-paper dark:bg-dark-paper">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16"><h2 className="font-serif text-4xl font-bold text-maroon dark:text-gold mb-4">Questions? We have answers.</h2></div>
          <div className="space-y-4">
            {faqItems.map((item, i) => (
              <div key={i} className="border border-stone dark:border-white/10 rounded-xl overflow-hidden">
                <button onClick={() => toggleFaq(i)} className="w-full flex items-center justify-between p-6 bg-white dark:bg-white/5 hover:bg-stone/50 text-left"><span className="font-medium font-serif text-lg">{item.q}</span>{faqOpen === i ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</button>
                <AnimatePresence>{faqOpen === i && <motion.div initial={{height:0}} animate={{height:"auto"}} exit={{height:0}} className="overflow-hidden"><div className="p-6 pt-0 text-charcoal/70 dark:text-white/70 border-t border-stone dark:border-white/5">{item.a}</div></motion.div>}</AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 bg-paper dark:bg-dark-paper">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-maroon to-gold dark:from-neutral-900 dark:to-maroon p-12 md:p-20 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/az-subtle.png')] opacity-20 dark:opacity-10"></div>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.8 }} className="relative">
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-white mb-6">Begin Your Beautiful Story</h2>
              <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">Join thousands of users who are preserving their legacy, one photo at a time. Your free account is waiting.</p>
              <button onClick={() => navigate('/login', { state: { isRegister: true } })} className="bg-maroon dark:bg-gold text-white dark:text-maroon px-8 py-4 rounded-full font-bold text-lg hover:bg-maroon-light dark:hover:bg-gold-light transition-all shadow-xl hover:scale-105 active:scale-100 flex items-center gap-2 mx-auto dark:animate-button-glow">
                Sign Up For Free <ArrowRight size={20} />
              </button>
            </motion.div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

// --- Auth Page ---
const AuthPage: React.FC<{ onLogin: (userData: User) => void; isDarkMode: boolean; toggleDarkMode: () => void }> = ({ onLogin, isDarkMode, toggleDarkMode }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const initialRegisterState = location.state?.isRegister || false;
    const [isRegister, setIsRegister] = useState(initialRegisterState);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', bio: '', location: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (isRegister && (formData.password !== formData.confirmPassword)) { setError("Passwords do not match."); return; }
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            const user: User = isRegister ? { id: 'u'+Date.now(), name: formData.name, email: formData.email, avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', bio: formData.bio || "New member", location: formData.location || "Earth", joinedDate: new Date().toISOString() } : { ...MOCK_USER, email: formData.email };
            onLogin(user);
        }, 1200);
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-paper dark:bg-black transition-colors duration-500">
            <div className="absolute inset-0 z-0"><img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2958&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-90 dark:opacity-40" /></div>
            <div className="absolute top-6 left-6 z-20"><button onClick={() => navigate('/')} className="flex items-center gap-2 text-charcoal hover:text-maroon dark:text-white/80 dark:hover:text-gold font-medium"><ArrowRight className="rotate-180" size={20} /> Back to Home</button></div>
            <div className="absolute top-6 right-6 z-20"><button onClick={toggleDarkMode} className="p-3 rounded-full bg-white/40 dark:bg-black/40 hover:bg-white/60 dark:hover:bg-black/60 backdrop-blur-md transition-colors text-charcoal dark:text-gold shadow-sm">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button></div>
            
            <div className="relative z-10 w-full max-w-lg bg-white/80 dark:bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-2xl mx-4 border border-white/40 dark:border-white/10">
                <div className="text-center mb-8">
                   <div className="inline-flex p-4 bg-maroon/10 dark:bg-white/10 rounded-full mb-4 shadow-inner ring-1 ring-maroon/20 dark:ring-white/20"><Camera className="text-maroon dark:text-white w-8 h-8" /></div>
                   <h1 className="font-serif text-3xl font-bold text-maroon dark:text-white mb-2 tracking-tight">{isRegister ? 'Join PhotoFrame' : 'Welcome Back'}</h1>
                   <p className="text-charcoal/60 dark:text-white/60 font-medium">Your memories are waiting.</p>
                </div>
                {error && <div className="text-red-500 text-center mb-4 text-sm bg-red-100 p-2 rounded">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {isRegister && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-4">
                        <input type="text" name="name" required placeholder="Full Name" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                        <div className="grid grid-cols-2 gap-4">
                           <input type="text" name="location" placeholder="Location" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                           <input type="text" name="bio" placeholder="Bio" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                        </div>
                      </motion.div>
                    )}
                    <input type="email" name="email" required placeholder="Email Address" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                    <div className="relative">
                       <input type={showPassword ? "text" : "password"} name="password" required placeholder="Password" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                       <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-charcoal/40 dark:text-white/40 hover:text-maroon dark:hover:text-gold"><Eye size={18}/></button>
                    </div>
                    {isRegister && (
                      <div className="relative">
                         <input type={showPassword ? "text" : "password"} name="confirmPassword" required placeholder="Confirm Password" onChange={handleChange} className="w-full p-3 rounded-xl bg-white dark:bg-neutral-800 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/50" />
                      </div>
                    )}
                    <button type="submit" disabled={loading} className="w-full py-3.5 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-xl font-bold shadow-lg mt-2 hover:opacity-90">{loading ? <Loader2 className="animate-spin mx-auto"/> : (isRegister ? 'Create Account' : 'Sign In')}</button>
                </form>
                <div className="mt-6 text-center text-sm text-charcoal/60 dark:text-white/60">
                   {isRegister ? "Already have an account?" : "Don't have an account?"} <button onClick={() => setIsRegister(!isRegister)} className="font-bold text-maroon dark:text-white ml-1 hover:underline">{isRegister ? 'Sign In' : 'Register'}</button>
                </div>
            </div>
        </div>
    );
};

const Slideshow: React.FC<{ photos: Photo[]; initialIndex: number; onClose: () => void }> = ({ photos, initialIndex, onClose }) => {
  const [index, setIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  useEffect(() => { let i: any; if(isPlaying) i = setInterval(() => setIndex(p => (p+1)%photos.length), 3000); return () => clearInterval(i); }, [isPlaying, photos.length]);
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
      <div className="absolute top-0 w-full p-6 flex justify-between z-20"><span className="text-white/80">{index+1}/{photos.length}</span><button onClick={onClose} className="p-2 bg-white/10 rounded-full text-white"><X size={24}/></button></div>
      <AnimatePresence mode='wait'><motion.img key={index} src={photos[index].url} initial={{opacity:0,scale:1.05}} animate={{opacity:1,scale:1}} exit={{opacity:0}} className="max-h-screen max-w-full object-contain shadow-2xl"/></AnimatePresence>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-6 z-20 bg-black/40 p-3 rounded-full"><button onClick={() => setIndex((index-1+photos.length)%photos.length)} className="p-2 text-white/70 hover:text-white"><ChevronRight className="rotate-180" size={24}/></button><button onClick={()=>setIsPlaying(!isPlaying)} className="bg-white text-black rounded-full p-1">{isPlaying?<Pause size={20}/>:<Play size={20}/>}</button><button onClick={() => setIndex((index+1)%photos.length)} className="p-2 text-white/70 hover:text-white"><ChevronRight size={24}/></button></div>
    </motion.div>
  );
};

const TrashPage: React.FC<{ 
  deletedPhotos: Photo[], 
  onBatchRestore: (ids: string[]) => void, 
  onBatchPermanentDelete: (ids: string[]) => void,
  onEmptyTrash: () => void
}> = ({ deletedPhotos, onBatchRestore, onBatchPermanentDelete, onEmptyTrash }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const toggleSelection = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]);
  const getDaysLeft = (date?: string) => { if(!date) return 30; const d = new Date(date); const now = new Date(); const diff = Math.ceil(Math.abs(now.getTime() - d.getTime()) / (1000 * 3600 * 24)); return Math.max(0, 30 - diff); };

  return (
    <div className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full">
       <header className="mb-8 flex justify-between items-center">
         <div>
            <h2 className="font-serif text-4xl font-bold text-charcoal dark:text-white flex items-center gap-2 mb-1"><Trash2 className="text-red-500" /> Trash</h2>
            <p className="text-charcoal/50 dark:text-white/50 text-sm">Items are permanently removed after 30 days.</p>
         </div>
         {deletedPhotos.length > 0 && <button onClick={() => { if(confirm("Empty trash? This cannot be undone.")) onEmptyTrash(); }} className="bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-red-200 transition-colors"><Trash2 size={16}/> Empty Trash</button>}
       </header>
       
       {selectedIds.length > 0 && (
         <div className="mb-6 flex gap-4 bg-white dark:bg-white/10 p-3 rounded-xl w-fit border border-stone dark:border-white/10 shadow-lg items-center">
            <button onClick={() => { onBatchRestore(selectedIds); setSelectedIds([]); }} className="text-emerald-600 font-bold text-sm px-3 py-1 bg-emerald-50 rounded-lg hover:bg-emerald-100 flex items-center gap-1"><RefreshCw size={14}/> Restore ({selectedIds.length})</button>
            <div className="w-px h-6 bg-stone dark:bg-white/20"></div>
            <button onClick={() => { if(confirm("Delete permanently?")) { onBatchPermanentDelete(selectedIds); setSelectedIds([]); }}} className="text-red-600 font-bold text-sm px-3 py-1 bg-red-50 rounded-lg hover:bg-red-100 flex items-center gap-1"><Trash2 size={14}/> Delete Forever</button>
         </div>
       )}

       <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {deletedPhotos.map(p => (
             <div key={p.id} className={`relative aspect-square rounded-xl overflow-hidden bg-stone-200 dark:bg-white/5 cursor-pointer group transition-all ${selectedIds.includes(p.id) ? 'ring-4 ring-maroon dark:ring-gold scale-95' : 'hover:ring-2 ring-maroon/50'}`} onClick={() => toggleSelection(p.id)}>
                <img src={p.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-2 left-2 z-10">{selectedIds.includes(p.id) ? <CheckCircle className="text-maroon dark:text-gold bg-white dark:bg-black rounded-full" size={20}/> : <div className="w-5 h-5 rounded-full border-2 border-white/70 bg-black/20"></div>}</div>
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded backdrop-blur-md font-bold">{getDaysLeft(p.deletedAt)} days</div>
             </div>
          ))}
          {deletedPhotos.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-32 text-charcoal/30 dark:text-white/30">
               <Trash2 size={48} strokeWidth={1} className="mb-4"/>
               <p className="text-xl font-serif">Trash is empty</p>
            </div>
          )}
       </div>
    </div>
  );
};

// --- Password Protection Modals ---
const SetPasswordModal: React.FC<{ onSet: (password: string) => void; onCancel: () => void }> = ({ onSet, onCancel }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSet = () => {
    if (!password.trim()) {
      setError('Password cannot be empty');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    onSet(password);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <Lock className="text-maroon dark:text-gold" size={28} />
          <h2 className="text-2xl font-bold text-charcoal dark:text-white font-serif">Set Password</h2>
        </div>
        <p className="text-charcoal/60 dark:text-white/60 text-sm mb-6">Create a password to protect your hidden images:</p>
        
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-bold text-charcoal dark:text-white mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter password"
              className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-charcoal dark:text-white mb-2">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
              placeholder="Confirm password"
              className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
            />
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-300 text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 rounded-lg border border-stone dark:border-white/10 text-charcoal dark:text-white font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSet}
            className="flex-1 px-4 py-3 rounded-lg bg-maroon dark:bg-gold text-white dark:text-maroon font-bold hover:shadow-lg transition-all"
          >
            Set Password
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const UnlockPasswordModal: React.FC<{ onUnlock: (password: string) => void; onCancel: () => void }> = ({ onUnlock, onCancel }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleUnlock = () => {
    if (!password.trim()) {
      setError('Please enter the password');
      return;
    }
    onUnlock(password);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <Lock className="text-maroon dark:text-gold" size={28} />
          <h2 className="text-2xl font-bold text-charcoal dark:text-white font-serif">Unlock</h2>
        </div>
        <p className="text-charcoal/60 dark:text-white/60 text-sm mb-6">Enter your password to view hidden images:</p>
        
        <input
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(''); }}
          onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
          placeholder="Enter password"
          autoFocus
          className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white mb-6"
        />

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-300 text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 rounded-lg border border-stone dark:border-white/10 text-charcoal dark:text-white font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUnlock}
            className="flex-1 px-4 py-3 rounded-lg bg-maroon dark:bg-gold text-white dark:text-maroon font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Eye size={16} /> Unlock
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const HiddenImagesPage: React.FC<{ 
  hiddenPhotos: Photo[], 
  onUnhidePhoto: (id: string) => void,
  user: User,
  onSetPassword: (password: string) => void,
  onPasswordError: (message: string) => void
}> = ({ hiddenPhotos, onUnhidePhoto, user, onSetPassword, onPasswordError }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showSetPassword, setShowSetPassword] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  const handleSetPassword = (password: string) => {
    onSetPassword(password);
    setShowSetPassword(false);
    setIsUnlocked(true);
  };

  const handleUnlock = (password: string) => {
    if (password === user.hiddenImagesPassword) {
      setIsUnlocked(true);
      setShowUnlockModal(false);
    } else {
      onPasswordError('Incorrect password');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setShowUnlockModal(true);
  };

  const filteredPhotos = hiddenPhotos.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!isUnlocked) {
    return (
      <>
        <AnimatePresence>
          {showSetPassword && (
            <SetPasswordModal
              onSet={handleSetPassword}
              onCancel={() => navigate('/gallery')}
            />
          )}
          {showUnlockModal && (
            <UnlockPasswordModal
              onUnlock={handleUnlock}
              onCancel={() => navigate('/gallery')}
            />
          )}
        </AnimatePresence>
        <div className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full flex items-center justify-center">
          <div className="text-center">
            <EyeOff size={64} className="text-amber-600 mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-serif font-bold text-charcoal dark:text-white mb-2">Hidden Images Locked</h2>
            <p className="text-charcoal/60 dark:text-white/60 mb-6">This page is password protected</p>
            <button 
              onClick={() => setShowUnlockModal(true)}
              className="px-6 py-3 rounded-xl bg-maroon dark:bg-gold text-white dark:text-maroon font-bold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all mx-auto"
            >
              <Lock size={16} /> Unlock
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full">
      <AnimatePresence>
        {showSetPassword && (
          <SetPasswordModal
            onSet={handleSetPassword}
            onCancel={() => navigate('/gallery')}
          />
        )}
        {showUnlockModal && (
          <UnlockPasswordModal
            onUnlock={handleUnlock}
            onCancel={() => navigate('/gallery')}
          />
        )}
      </AnimatePresence>

      <header className="flex flex-col gap-6 mb-10 sticky top-0 z-40 py-4 -my-4 bg-paper/80 dark:bg-dark-paper/80 backdrop-blur-md rounded-b-2xl transition-colors duration-300">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4">
          <div>
            <h2 className="font-serif text-4xl font-bold text-charcoal dark:text-white flex items-center gap-2 mb-2"><EyeOff size={32} className="text-amber-600" />Hidden Images</h2>
            <p className="text-charcoal/50 dark:text-white/50 text-sm font-medium">{filteredPhotos.length} hidden memories</p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
            <div className="relative flex-1 w-full md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-white/40" size={18} />
              <input 
                type="text" 
                placeholder="Search hidden images..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/80 dark:bg-black/30 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" 
              />
            </div>
            <button 
              onClick={handleLock}
              className="px-4 py-3 rounded-xl bg-maroon dark:bg-gold text-white dark:text-maroon font-bold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
            >
              <Lock size={16} /> Lock
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredPhotos.map(p => (
          <motion.div 
            key={p.id} 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative rounded-xl overflow-hidden bg-stone-200 dark:bg-white/5 shadow-lg hover:shadow-xl transition-all"
          >
            <div className="aspect-square relative overflow-hidden bg-white dark:bg-white/5">
              <img 
                src={p.url} 
                alt={p.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button 
                  onClick={() => navigate(`/editor/${p.id}`)}
                  className="bg-white/90 text-maroon px-4 py-2 rounded-lg font-bold text-sm hover:bg-white transition-colors flex items-center gap-2"
                >
                  <Edit2 size={16} /> Edit
                </button>
                <button 
                  onClick={() => onUnhidePhoto(p.id)}
                  className="bg-maroon dark:bg-gold text-white dark:text-maroon px-4 py-2 rounded-lg font-bold text-sm hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <Eye size={16} /> Unhide
                </button>
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-white/5 border-t border-stone dark:border-white/10">
              <h3 className="font-semibold text-charcoal dark:text-white mb-1 truncate">{p.title}</h3>
              <p className="text-xs text-charcoal/50 dark:text-white/50">{new Date(p.date).toLocaleDateString()}</p>
            </div>
          </motion.div>
        ))}
        {hiddenPhotos.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-32 text-charcoal/30 dark:text-white/30">
            <EyeOff size={48} strokeWidth={1} className="mb-4"/>
            <p className="text-xl font-serif">No hidden images</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// --- Album Selector Modal ---
const AlbumSelectorModal: React.FC<{ 
  albums: Album[], 
  photos: Photo[],
  onSelect: (albumId: string) => void, 
  onCancel: () => void 
}> = ({ albums, photos, onSelect, onCancel }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAlbums = albums.filter(a =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center gap-3 p-8 border-b border-stone dark:border-white/10">
          <FolderPlus className="text-maroon dark:text-gold" size={28} />
          <h2 className="text-2xl font-bold text-charcoal dark:text-white font-serif">Move to Album</h2>
        </div>

        <div className="p-6 border-b border-stone dark:border-white/10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search albums..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredAlbums.map(album => {
              const coverPhoto = album.coverPhotoId ? photos.find(p => p.id === album.coverPhotoId) : photos.find(p => album.photoIds.includes(p.id));
              return (
                <motion.button
                  key={album.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelect(album.id)}
                  className="relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all group"
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-stone-200 dark:bg-white/5">
                    {coverPhoto ? (
                      <img
                        src={coverPhoto.url}
                        alt={album.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-maroon/20 to-gold/20 dark:from-maroon/40 dark:to-gold/40 flex items-center justify-center">
                        <ImageIcon size={48} className="text-maroon/30 dark:text-gold/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="text-center">
                        <CheckCircle className="text-white mx-auto mb-2" size={32} />
                        <span className="text-white font-bold text-sm">Select</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-white/5 border-t border-stone dark:border-white/10">
                    <h3 className="font-bold text-charcoal dark:text-white truncate mb-1">{album.title}</h3>
                    <p className="text-xs text-charcoal/50 dark:text-white/50">{album.photoIds.length} photos</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
          {filteredAlbums.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-charcoal/30 dark:text-white/30">
              <FolderPlus size={48} strokeWidth={1} className="mb-4" />
              <p className="text-lg font-serif">No albums found</p>
            </div>
          )}
        </div>

        <div className="flex gap-3 p-6 border-t border-stone dark:border-white/10 bg-stone-50 dark:bg-white/5">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 rounded-lg border border-stone dark:border-white/10 text-charcoal dark:text-white font-bold hover:bg-stone-100 dark:hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const GalleryPage: React.FC<{ 
  photos: Photo[], 
  albums: Album[],
  onAddPhoto: (files: FileList) => void, 
  showFavoritesOnly?: boolean;
  onHidePhotos?: (ids: string[]) => void;
  onDeletePhotos?: (ids: string[]) => void;
  onMoveToAlbum?: (photoIds: string[], albumId: string) => void;
}> = ({ photos, albums, onAddPhoto, showFavoritesOnly = false, onHidePhotos, onDeletePhotos, onMoveToAlbum }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('');
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [gridSize, setGridSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [timeFilter, setTimeFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [showAlbumSelector, setShowAlbumSelector] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();
  
  const filteredPhotos = photos.filter(p => {
       if (p.deleted || p.hidden) return false; 
       const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
       const matchesFav = showFavoritesOnly ? p.isFavorite : true;
       const matchesAlbum = selectedAlbumId ? albums.find(a => a.id === selectedAlbumId)?.photoIds.includes(p.id) : true;
       const matchesDate = (() => {
         if (timeFilter === 'all') return true;
         const d = new Date(p.date), n = new Date();
         if (timeFilter === 'week') { const s = new Date(n); s.setDate(n.getDate()-n.getDay()); s.setHours(0,0,0,0); return d >= s; }
         if (timeFilter === 'month') { const s = new Date(n.getFullYear(), n.getMonth(), 1); return d >= s; }
         if (timeFilter === 'year') { const s = new Date(n.getFullYear(), 0, 1); return d >= s; }
         return true;
       })();
       return matchesSearch && matchesFav && matchesAlbum && matchesDate;
    }).sort((a, b) => sortOption === 'newest' ? new Date(b.date).getTime() - new Date(a.date).getTime() : sortOption === 'oldest' ? new Date(a.date).getTime() - new Date(b.date).getTime() : a.title.localeCompare(b.title));

  const getGridClass = () => gridSize === 'small' ? 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6' : gridSize === 'large' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  const togglePhotoSelection = (id: string) => {
    setSelectedPhotos(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedPhotos.length === filteredPhotos.length) {
      setSelectedPhotos([]);
    } else {
      setSelectedPhotos(filteredPhotos.map(p => p.id));
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full">
      <AnimatePresence>
        {slideshowOpen && filteredPhotos.length > 0 && <Slideshow photos={filteredPhotos} initialIndex={0} onClose={() => setSlideshowOpen(false)} />}
        {showAlbumSelector && (
          <AlbumSelectorModal
            albums={albums}
            photos={photos}
            onSelect={(albumId) => {
              if (onMoveToAlbum) {
                onMoveToAlbum(selectedPhotos, albumId);
                setSelectedPhotos([]);
                setSelectionMode(false);
              }
              setShowAlbumSelector(false);
            }}
            onCancel={() => setShowAlbumSelector(false)}
          />
        )}
      </AnimatePresence>
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        title="Move to Trash?"
        message={`Are you sure you want to move ${selectedPhotos.length} ${selectedPhotos.length === 1 ? 'photo' : 'photos'} to trash?`}
        onConfirm={() => {
          if (onDeletePhotos) {
            onDeletePhotos(selectedPhotos);
            setSelectedPhotos([]);
            setSelectionMode(false);
          }
          setShowDeleteConfirm(false);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
      <header className="flex flex-col gap-6 mb-10 sticky top-0 z-40 py-4 -my-4 bg-paper/80 dark:bg-dark-paper/80 backdrop-blur-md rounded-b-2xl transition-colors duration-300">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4">
          <div><h2 className="font-serif text-4xl font-bold text-charcoal dark:text-white mb-2">{showFavoritesOnly ? "My Favorites" : "My Gallery"}</h2><p className="text-charcoal/50 dark:text-white/50 text-sm font-medium">{filteredPhotos.length} memories stored</p></div>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
             <div className="relative flex-1 w-full md:w-64"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-white/40" size={18} /><input type="text" placeholder="Search memories..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/80 dark:bg-black/30 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" /></div>
             <button onClick={() => setSelectionMode(!selectionMode)} className={`px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors ${selectionMode ? 'bg-maroon dark:bg-gold text-white dark:text-maroon' : 'bg-white dark:bg-white/10 text-charcoal dark:text-white border border-stone dark:border-white/10'}`}><CheckSquare size={18} /><span>Select</span></button>
             <Link to="/editor/new" className="cursor-pointer bg-maroon dark:bg-gold text-white dark:text-maroon px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg"><Plus size={18} /><span>Create New</span></Link>
          </div>
        </div>

        {selectionMode && selectedPhotos.length > 0 && (
          <div className="flex gap-3 bg-white dark:bg-white/10 p-4 rounded-xl w-full border border-stone dark:border-white/10 shadow-lg items-center flex-wrap">
            <button 
              onClick={toggleSelectAll}
              className="text-charcoal dark:text-white font-bold text-sm px-3 py-1 bg-white dark:bg-white/5 rounded-lg hover:bg-stone dark:hover:bg-white/20 transition-colors flex items-center gap-2"
            >
              <CheckSquare size={16}/> {selectedPhotos.length === filteredPhotos.length ? 'Deselect All' : 'Select All'}
            </button>
            <div className="w-px h-6 bg-stone dark:bg-white/20"></div>
            <span className="text-sm font-medium text-charcoal/70 dark:text-white/70">{selectedPhotos.length} selected</span>
            <div className="flex-1"></div>
            {onHidePhotos && (
              <button 
                onClick={() => { onHidePhotos(selectedPhotos); setSelectedPhotos([]); setSelectionMode(false); }} 
                className="text-amber-600 font-bold text-sm px-3 py-1 bg-amber-50 dark:bg-amber-900/30 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors flex items-center gap-1"
              >
                <EyeOff size={14}/> Hide
              </button>
            )}
            {onDeletePhotos && (
              <button 
                onClick={() => setShowDeleteConfirm(true)} 
                className="text-red-600 font-bold text-sm px-3 py-1 bg-red-50 dark:bg-red-900/30 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex items-center gap-1"
              >
                <Trash2 size={14}/> Delete
              </button>
            )}
            {onMoveToAlbum && albums.length > 0 && (
              <button 
                onClick={() => setShowAlbumSelector(true)}
                className="font-bold text-sm px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors flex items-center gap-1"
              >
                <FolderPlus size={14}/> Move to Album
              </button>
            )}
          </div>
        )}
        
        <div className="flex flex-wrap items-center gap-3 bg-white/60 dark:bg-black/20 p-2 rounded-2xl border border-stone dark:border-white/5 backdrop-blur-sm">
           <div className="flex items-center bg-white dark:bg-white/5 rounded-lg p-1 border border-stone dark:border-white/10 shrink-0">
              <button onClick={() => setGridSize('large')} className={`p-1.5 rounded ${gridSize === 'large' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><Square size={16} /></button>
              <button onClick={() => setGridSize('medium')} className={`p-1.5 rounded ${gridSize === 'medium' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><LayoutGrid size={16} /></button>
              <button onClick={() => setGridSize('small')} className={`p-1.5 rounded ${gridSize === 'small' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><Grid size={16} /></button>
           </div>
           
           <div className="flex-1 w-full flex gap-3 min-w-[200px]">
             <select value={sortOption} onChange={(e) => setSortOption(e.target.value as SortOption)} className="flex-1 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-white/5 border-transparent outline-none cursor-pointer"><option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="az">A-Z Title</option></select>
             <select value={selectedAlbumId} onChange={(e) => setSelectedAlbumId(e.target.value)} className="flex-1 px-3 py-2 rounded-lg text-xs bg-white dark:bg-white/5 outline-none cursor-pointer"><option value="">All Albums</option>{albums.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}</select>
             <div className="flex-1 flex items-center gap-2 bg-white dark:bg-white/5 px-2 py-1.5 rounded-lg"><Calendar size={14} className="text-charcoal/40 dark:text-white/40"/><select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value as any)} className="bg-transparent border-none p-1 text-xs outline-none w-full cursor-pointer"><option value="all">All Time</option><option value="week">This Week</option><option value="month">This Month</option><option value="year">This Year</option></select></div>
           </div>

           <button onClick={() => setSlideshowOpen(true)} className="p-2 bg-white dark:bg-white/10 rounded-lg shrink-0" disabled={filteredPhotos.length === 0}><Play size={16} /></button>
        </div>
      </header>
      <motion.div layout className={`grid gap-10 ${getGridClass()}`}>
          <AnimatePresence>
            {filteredPhotos.map((photo) => (
              <motion.div 
                key={photo.id} 
                layout 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className={`flex flex-col items-center group relative ${selectionMode && selectedPhotos.includes(photo.id) ? 'ring-4 ring-maroon dark:ring-gold rounded-2xl' : ''}`}
              >
                {selectionMode && (
                  <button 
                    onClick={() => togglePhotoSelection(photo.id)}
                    className="absolute top-0 right-0 z-20 bg-white dark:bg-black/60 rounded-full p-2 shadow-lg hover:shadow-xl transition-all"
                  >
                    {selectedPhotos.includes(photo.id) ? (
                      <CheckCircle className="text-maroon dark:text-gold" size={24} />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-maroon dark:border-gold"></div>
                    )}
                  </button>
                )}
                <div 
                  className="w-full aspect-[4/5] transform transition-transform duration-500 hover:-translate-y-2 cursor-pointer" 
                  onClick={() => selectionMode ? togglePhotoSelection(photo.id) : navigate(`/editor/${photo.id}`)}
                >
                  <Frame src={photo.url} alt={photo.title} style={photo.frameStyle} className="w-full h-full"/>
                </div>
                <div className="mt-5 text-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0"><h3 className="font-serif font-bold text-charcoal dark:text-white truncate max-w-[200px] text-lg leading-tight">{photo.title}</h3></div>
              </motion.div>
            ))}
          </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

// --- Albums Page ---
const AlbumsPage: React.FC<{ albums: Album[], photos: Photo[], onCreateAlbum: (input: Partial<Album> & { title: string; description: string }) => void }> = ({ albums, photos, onCreateAlbum }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCoverId, setNewCoverId] = useState<string>('');
  const [newTheme, setNewTheme] = useState<string>('sunset');
  const [newPrivacy, setNewPrivacy] = useState<'private' | 'shared'>('private');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [locationText, setLocationText] = useState('');
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showQuickAddPicker, setShowQuickAddPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [gridSize, setGridSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [sortOption, setSortOption] = useState<'newest' | 'oldest' | 'az'>('newest');
  const navigate = useNavigate();

  const resetForm = () => {
    setNewTitle('');
    setNewDesc('');
    setNewCoverId('');
    setNewTheme('sunset');
    setNewPrivacy('private');
    setNewTags([]);
    setTagInput('');
    setEventDate('');
    setLocationText('');
    setSelectedPhotoIds([]);
    setShowCoverPicker(false);
    setShowQuickAddPicker(false);
  };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    onCreateAlbum({
      title: newTitle,
      description: newDesc,
      coverPhotoId: newCoverId || selectedPhotoIds[0],
      theme: newTheme,
      privacy: newPrivacy,
      tags: newTags,
      eventDate: eventDate || undefined,
      location: locationText || undefined,
      photoIds: selectedPhotoIds,
    });
    resetForm();
    setIsModalOpen(false);
  };

  const filteredAlbums = albums.filter(album => {
    const matchesSearch = album.title.toLowerCase().includes(searchTerm.toLowerCase()) || album.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = (() => {
       if (timeFilter === 'all') return true;
       const createdAt = new Date(album.createdAt || new Date());
       const now = new Date();
       if (timeFilter === 'week') { const s = new Date(now); s.setDate(now.getDate() - now.getDay()); s.setHours(0,0,0,0); return createdAt >= s; }
       if (timeFilter === 'month') { const s = new Date(now.getFullYear(), now.getMonth(), 1); return createdAt >= s; }
       if (timeFilter === 'year') { const s = new Date(now.getFullYear(), 0, 1); return createdAt >= s; }
       return true;
     })();
     return matchesSearch && matchesDate;
  }).sort((a, b) => {
      if (sortOption === 'newest') return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
      if (sortOption === 'oldest') return new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime();
      if (sortOption === 'az') return a.title.localeCompare(b.title);
      return 0;
  });

  const getGridClass = () => gridSize === 'small' ? 'grid-cols-2 md:grid-cols-4 lg:grid-cols-5' : gridSize === 'large' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full">
      <header className="flex flex-col gap-6 mb-10 sticky top-0 z-40 py-4 -my-4 bg-paper/80 dark:bg-dark-paper/80 backdrop-blur-md rounded-b-2xl transition-colors duration-300">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4">
          <div><h2 className="font-serif text-4xl font-bold text-charcoal dark:text-white mb-2">My Albums</h2><p className="text-charcoal/50 dark:text-white/50 text-sm font-medium">{filteredAlbums.length} albums stored</p></div>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
             <div className="relative flex-1 w-full md:w-64"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-white/40" size={18} /><input type="text" placeholder="Search albums..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/80 dark:bg-black/30 border border-stone dark:border-white/10 outline-none text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" /></div>
             <button onClick={() => setIsModalOpen(true)} className="cursor-pointer bg-maroon dark:bg-gold text-white dark:text-maroon px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg"><Plus size={18} /><span>Create New</span></button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-white/60 dark:bg-black/20 p-2 rounded-2xl border border-stone dark:border-white/5 backdrop-blur-sm">
           <div className="flex items-center bg-white dark:bg-white/5 rounded-lg p-1 border border-stone dark:border-white/10 shrink-0">
              <button onClick={() => setGridSize('large')} className={`p-1.5 rounded ${gridSize === 'large' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><Square size={16} /></button>
              <button onClick={() => setGridSize('medium')} className={`p-1.5 rounded ${gridSize === 'medium' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><LayoutGrid size={16} /></button>
              <button onClick={() => setGridSize('small')} className={`p-1.5 rounded ${gridSize === 'small' ? 'bg-stone-200 dark:bg-white/20' : ''}`}><Grid size={16} /></button>
           </div>
           
           <div className="flex-1 w-full flex gap-3 min-w-[200px]">
             <select value={sortOption} onChange={(e) => setSortOption(e.target.value as SortOption)} className="flex-1 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-white/5 border-transparent outline-none cursor-pointer"><option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="az">A-Z Title</option></select>
             <select disabled className="flex-1 px-3 py-2 rounded-lg text-xs bg-white dark:bg-white/5 outline-none cursor-pointer opacity-50"><option value="">All Albums</option></select>
             <div className="flex-1 flex items-center gap-2 bg-white dark:bg-white/5 px-2 py-1.5 rounded-lg"><Calendar size={14} className="text-charcoal/40 dark:text-white/40"/><select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value as any)} className="bg-transparent border-none p-1 text-xs outline-none w-full cursor-pointer"><option value="all">All Time</option><option value="week">This Week</option><option value="month">This Month</option><option value="year">This Year</option></select></div>
           </div>

           <button disabled className="p-2 bg-white dark:bg-white/10 rounded-lg shrink-0 opacity-50"><Play size={16} /></button>
        </div>
      </header>

       <div className={`grid gap-8 ${getGridClass()}`}>
          {filteredAlbums.map((album, index) => {
             const coverPhoto = photos.find(p => p.id === album.coverPhotoId) || photos.find(p => p.id === album.photoIds[0]);
             return (
               <motion.div key={album.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="group cursor-pointer" onClick={() => navigate(`/albums/${album.id}`)}>
                 <div className="relative aspect-video bg-stone-200 dark:bg-stone-800 rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-500 ring-1 ring-transparent dark:ring-white/5 hover:ring-gold/50">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10"></div>
                    {coverPhoto ? <img src={coverPhoto.url} alt={album.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" /> : <div className="flex items-center justify-center h-full text-charcoal/30 dark:text-white/30"><LayoutTemplate size={48} /></div>}
                    <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 text-white translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                       <h3 className="font-serif text-2xl font-bold mb-1 line-clamp-1">{album.title}</h3>
                       <p className="text-white/70 text-xs font-bold tracking-widest uppercase">{album.photoIds.length} Photos</p>
                    </div>
                 </div>
               </motion.div>
             )
          })}
          {(!searchTerm) && (
             <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setIsModalOpen(true)} className="aspect-video border-2 border-dashed border-stone-300 dark:border-white/20 rounded-2xl flex flex-col items-center justify-center text-charcoal/40 dark:text-white/40 hover:text-gold hover:border-gold hover:bg-gold/5 dark:hover:bg-gold/5 transition-all cursor-pointer bg-white/50 dark:bg-white/5 backdrop-blur-sm group"><Plus size={48} strokeWidth={1} className="mb-4 group-hover:text-gold transition-colors" /><span className="font-serif font-bold text-lg group-hover:text-gold transition-colors">Create New Album</span></motion.div>
          )}
       </div>
       {filteredAlbums.length === 0 && searchTerm && <div className="text-center py-20 opacity-50"><Search size={48} className="mx-auto mb-4"/><p className="text-xl font-serif">No albums found matching "{searchTerm}"</p></div>}
       <AnimatePresence>
         {isModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { resetForm(); setIsModalOpen(false); }} />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white dark:bg-neutral-900 w-full max-w-4xl rounded-2xl shadow-2xl p-8 border border-white/20 z-10">
               <h3 className="font-serif text-2xl font-bold text-charcoal dark:text-white mb-6">Create New Album</h3>
               <div className="space-y-5">
                 <input type="text" autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full p-3 rounded-lg bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/10 outline-none text-charcoal dark:text-white focus:ring-2 focus:ring-gold" placeholder="Title" />
                 <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full p-3 rounded-lg bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/10 outline-none text-charcoal dark:text-white resize-none focus:ring-2 focus:ring-gold" rows={3} placeholder="Description" />

                 <div className="p-3 rounded-xl bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/10">
                   <div className="flex items-center justify-between mb-3">
                     <p className="text-sm font-semibold text-charcoal dark:text-white">Cover Photo</p>
                     {newCoverId && <button onClick={() => setNewCoverId('')} className="text-xs text-charcoal/60 dark:text-white/60 hover:text-red-500">Clear</button>}
                   </div>
                   <div className="flex items-center gap-3">
                     <div className="w-20 h-20 rounded-lg overflow-hidden bg-stone-200 dark:bg-white/10 border border-stone-200 dark:border-white/10 flex items-center justify-center">
                       {newCoverId ? <img src={photos.find(p => p.id === newCoverId)?.url} className="w-full h-full object-cover" /> : <ImageIcon size={20} className="text-charcoal/30 dark:text-white/30" />}
                     </div>
                     <button onClick={() => setShowCoverPicker(true)} className="px-4 py-2 rounded-lg bg-white dark:bg-white/10 border border-stone dark:border-white/10 text-sm font-bold text-charcoal dark:text-white hover:bg-stone-50 dark:hover:bg-white/5 flex items-center gap-2">
                       <ImageIcon size={16}/> Choose Cover
                     </button>
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="p-3 rounded-xl bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/10 flex flex-col gap-2">
                     <label className="text-sm font-semibold text-charcoal dark:text-white">Event Date</label>
                     <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="px-3 py-2 rounded-lg bg-white dark:bg-white/5 border border-stone dark:border-white/10 text-sm outline-none" />
                   </div>
                   <div className="p-3 rounded-xl bg-stone-100 dark:bg-black/30 border border-stone-200 dark:border-white/10 flex flex-col gap-2">
                     <label className="text-sm font-semibold text-charcoal dark:text-white">Location</label>
                     <input value={locationText} onChange={(e) => setLocationText(e.target.value)} className="px-3 py-2 rounded-lg bg-white dark:bg-white/5 border border-stone dark:border-white/10 text-sm outline-none" placeholder="City, Venue, etc." />
                   </div>
                 </div>

                 <div className="flex gap-3 justify-end pt-2"><button onClick={() => { resetForm(); setIsModalOpen(false); }} className="px-5 py-2.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10 text-charcoal dark:text-white">Cancel</button><button onClick={handleCreate} className="px-5 py-2.5 rounded-lg bg-maroon dark:bg-gold text-white dark:text-maroon font-bold hover:opacity-90">Create</button></div>
               </div>
             </motion.div>
           </div>
         )}
        {showCoverPicker && (
          <PhotoPicker
            photos={photos}
            onSelect={(ids) => { setNewCoverId(ids[0] || ''); setShowCoverPicker(false); }}
            onCancel={() => setShowCoverPicker(false)}
          />
        )}
        {showQuickAddPicker && (
          <PhotoPicker
            photos={photos}
            onSelect={(ids) => { setSelectedPhotoIds(ids); setShowQuickAddPicker(false); if (!newCoverId && ids[0]) setNewCoverId(ids[0]); }}
            onCancel={() => setShowQuickAddPicker(false)}
          />
        )}
       </AnimatePresence>
    </motion.div>
  )
}

const PhotoPicker: React.FC<{ photos: Photo[], onSelect: (selectedIds: string[]) => void, onCancel: () => void }> = ({ photos, onSelect, onCancel }) => {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-surface w-full max-w-4xl h-[80vh] rounded-2xl flex flex-col shadow-2xl">
        <div className="p-6 border-b border-stone dark:border-white/10 flex justify-between items-center"><h3 className="font-serif text-2xl font-bold dark:text-white">Add Memories</h3><button onClick={onCancel}><X className="dark:text-white"/></button></div>
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {photos.map(p => (
              <div key={p.id} onClick={() => toggle(p.id)} className={`aspect-square relative cursor-pointer rounded-lg overflow-hidden border-2 ${selected.includes(p.id) ? 'border-maroon dark:border-gold' : 'border-transparent'}`}>
                <img src={p.url} className="w-full h-full object-cover" />
                {selected.includes(p.id) && <div className="absolute top-2 right-2 bg-maroon dark:bg-gold text-white p-1 rounded-full"><CheckCircle size={16}/></div>}
              </div>
            ))}
          </div>
        </div>
        <div className="p-6 border-t border-stone dark:border-white/10 flex justify-end gap-3"><button onClick={onCancel} className="px-4 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10 dark:text-white">Cancel</button><button onClick={() => onSelect(selected)} className="px-6 py-2 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-lg font-bold">Add Selected ({selected.length})</button></div>
      </div>
    </div>
  )
}

const AlbumDetailPage: React.FC<{ 
  albums: Album[], 
  photos: Photo[], 
  onUpdateAlbum: (album: Album) => void,
  onDeleteAlbum: (id: string) => void,
  onAddPhotosToGlobal: (photos: Photo[]) => void
}> = ({ albums, photos, onUpdateAlbum, onDeleteAlbum, onAddPhotosToGlobal }) => {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const album = albums.find(a => a.id === albumId);
  
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(album?.title || '');
  const [editedDesc, setEditedDesc] = useState(album?.description || '');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (album) {
      setEditedTitle(album.title);
      setEditedDesc(album.description);
    }
  }, [album]);

  if (!album) return <div className="p-10 text-center dark:text-white">Album not found</div>;

  const albumPhotos = photos.filter(p => album.photoIds.includes(p.id) && !p.deleted);
  const availablePhotos = photos.filter(p => !album.photoIds.includes(p.id) && !p.deleted);

  const handleAddExisting = (ids: string[]) => {
    onUpdateAlbum({ ...album, photoIds: [...new Set([...album.photoIds, ...ids])] });
    setIsPickerOpen(false);
  };

  const handleUploadNew = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // FIX: Explicitly type `file` as `File` to fix type inference issue.
      const newPhotos: Photo[] = Array.from(e.target.files).map((file: File) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file),
        title: file.name.split('.')[0],
        caption: 'Added to album',
        date: new Date().toISOString(),
        tags: [],
        frameStyle: FrameStyle.NONE,
        isFavorite: false,
        deleted: false
      }));
      onAddPhotosToGlobal(newPhotos);
      onUpdateAlbum({ ...album, photoIds: [...album.photoIds, ...newPhotos.map(p => p.id)] });
    }
  };

  const handleSetCover = (photoId: string) => {
    if (album) {
        onUpdateAlbum({ ...album, coverPhotoId: photoId });
    }
  };

  const handleSaveChanges = () => {
      if (album) {
          onUpdateAlbum({ ...album, title: editedTitle, description: editedDesc });
          setIsEditing(false);
      }
  };

  const handleCancelEdit = () => {
      if (album) {
          setEditedTitle(album.title);
          setEditedDesc(album.description);
          setIsEditing(false);
      }
  };


  return (
    <div className="p-6 md:p-10 max-w-[1920px] mx-auto min-h-full">
      <button onClick={() => navigate('/albums')} className="mb-6 flex items-center gap-2 text-charcoal/50 dark:text-white/50 hover:text-maroon dark:hover:text-gold transition-colors"><ArrowLeft size={20} /> Back to Albums</button>
      <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden mb-12 shadow-2xl group bg-neutral-900">
         <div className="absolute inset-0">
           {albumPhotos.length > 0 ? <img src={albumPhotos[0].url} className="w-full h-full object-cover opacity-60 blur-sm" /> : <div className="w-full h-full bg-gradient-to-r from-maroon to-charcoal opacity-50" />}
           <div className="absolute inset-0 bg-black/40"></div>
         </div>
         <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-10 flex flex-col md:flex-row justify-between items-end gap-6">
            {isEditing ? (
              <div className="flex-1">
                  <input type="text" value={editedTitle} onChange={e => setEditedTitle(e.target.value)} className="w-full bg-transparent text-4xl md:text-5xl font-serif font-bold text-white mb-2 border-b-2 border-white/30 focus:border-gold outline-none transition-colors" />
                  <textarea value={editedDesc} onChange={e => setEditedDesc(e.target.value)} className="w-full bg-transparent text-white/80 max-w-2xl text-lg resize-none border-b border-white/30 focus:border-gold outline-none transition-colors" rows={2}/>
              </div>
            ) : (
              <div><h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-2">{album.title}</h1><p className="text-white/80 max-w-2xl text-lg">{album.description}</p><div className="flex flex-wrap gap-4 mt-3 text-white/70 text-sm">{album.eventDate && <span className="flex items-center gap-1"><Calendar size={14}/> {new Date(album.eventDate).toLocaleDateString()}</span>}{album.location && <span className="flex items-center gap-1"><MapPin size={14}/> {album.location}</span>}</div><p className="text-white/50 text-sm mt-2 font-medium uppercase tracking-widest">{albumPhotos.length} Photos</p></div>
            )}
            
            {isEditing ? (
              <div className="flex gap-3">
                <button onClick={handleCancelEdit} className="px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold flex items-center gap-2 hover:bg-white/30 transition-colors"><X size={18}/> Cancel</button>
                <button onClick={handleSaveChanges} className="px-6 py-3 bg-white text-maroon rounded-xl font-bold shadow-lg flex items-center gap-2 hover:bg-stone-100 transition-colors"><Save size={18}/> Save</button>
              </div>
            ) : (
              <div className="flex gap-3">
                 <button onClick={() => setIsEditing(true)} className="px-4 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold flex items-center gap-2 hover:bg-white/30 transition-colors"><PenTool size={18} /> Edit Details</button>
                 <button onClick={() => setIsPickerOpen(true)} className="px-4 py-3 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold flex items-center gap-2 hover:bg-white/30 transition-colors"><ImagePlus size={18} /> Library</button>
                 <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-white text-maroon rounded-xl font-bold shadow-lg flex items-center gap-2 hover:bg-stone-100 transition-colors"><UploadCloud size={18} /> Upload</button>
                 <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleUploadNew} accept="image/*" />
                 <button onClick={() => { if(confirm('Delete album?')) { onDeleteAlbum(album.id); navigate('/albums'); }}} className="p-3 bg-red-500/80 text-white rounded-xl hover:bg-red-600 transition-colors backdrop-blur-sm"><Trash2 size={20}/></button>
              </div>
            )}
         </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {albumPhotos.map(photo => (
          <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-stone-100 dark:bg-white/5">
              <img src={photo.url} onClick={() => navigate(`/editor/${photo.id}`)} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-pointer" alt={photo.title}/>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-white" aria-hidden="true">
                  <button onClick={() => handleSetCover(photo.id)} disabled={album.coverPhotoId === photo.id} className="px-3 py-1.5 mb-2 bg-black/50 backdrop-blur-sm rounded-full text-xs font-bold hover:bg-gold hover:text-maroon disabled:bg-gold disabled:text-maroon disabled:cursor-not-allowed transition-colors flex items-center gap-1">
                      <Star size={12}/> {album.coverPhotoId === photo.id ? 'Cover Photo' : 'Set as Cover'}
                  </button>
                  <button onClick={() => navigate(`/editor/${photo.id}`)} className="px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded-full text-xs font-bold hover:bg-white hover:text-black transition-colors flex items-center gap-1">
                      <PenTool size={12}/> Edit Photo
                  </button>
              </div>
              {album.coverPhotoId === photo.id && (
                  <div className="absolute top-2 left-2 bg-gold text-maroon px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-lg z-10 pointer-events-none">
                      <Star size={10} fill="currentColor"/> COVER
                  </div>
              )}
          </div>
        ))}
        {albumPhotos.length === 0 && (<div className="col-span-full py-20 text-center text-charcoal/40 dark:text-white/40 border-2 border-dashed border-stone-200 dark:border-white/10 rounded-2xl"><p>Album is empty. Add photos to get started.</p></div>)}
      </div>
      {isPickerOpen && <PhotoPicker photos={availablePhotos} onCancel={() => setIsPickerOpen(false)} onSelect={handleAddExisting} />}
    </div>
  );
};

// --- Restored Profile Page Content ---
const ProfilePage: React.FC<{ user: User; onUpdatePassword: (password: string) => void; onUpdateProfile: (updates: Partial<User>) => void }> = ({ user, onUpdatePassword, onUpdateProfile }) => {
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [profileName, setProfileName] = useState(user.name || '');
    const [profileLocation, setProfileLocation] = useState(user.location || '');
    const [profileBio, setProfileBio] = useState(user.bio || '');
    const [profileAvatar, setProfileAvatar] = useState(user.avatarUrl || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const handleSaveProfile = () => {
      onUpdateProfile({
        name: profileName.trim() || user.name,
        location: profileLocation.trim(),
        bio: profileBio.trim(),
        avatarUrl: profileAvatar.trim() || user.avatarUrl,
      });
      setShowProfileModal(false);
    };

    const handleUpdatePassword = () => {
      setPasswordError('');
      setPasswordSuccess('');

      if (user.hiddenImagesPassword && !currentPassword) {
        setPasswordError('Please enter current password');
        return;
      }

      if (user.hiddenImagesPassword && currentPassword !== user.hiddenImagesPassword) {
        setPasswordError('Current password is incorrect');
        return;
      }

      if (!newPassword.trim()) {
        setPasswordError('New password cannot be empty');
        return;
      }

      if (newPassword !== confirmPassword) {
        setPasswordError('Passwords do not match');
        return;
      }

      if (newPassword.length < 4) {
        setPasswordError('Password must be at least 4 characters');
        return;
      }

      onUpdatePassword(newPassword);
      setPasswordSuccess('Password updated successfully');
      setTimeout(() => {
        setShowPasswordModal(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordSuccess('');
      }, 2000);
    };

    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto">
        <AnimatePresence>
          {showPasswordModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full p-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Lock className="text-maroon dark:text-gold" size={28} />
                  <h2 className="text-2xl font-bold text-charcoal dark:text-white font-serif">{user.hiddenImagesPassword ? 'Change' : 'Set'} Hidden Images Password</h2>
                </div>

                {user.hiddenImagesPassword && (
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-charcoal dark:text-white mb-2">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(''); }}
                      placeholder="Enter current password"
                      className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                    />
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-sm font-bold text-charcoal dark:text-white mb-2">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setPasswordError(''); }}
                    placeholder="Enter new password"
                    className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-bold text-charcoal dark:text-white mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(''); }}
                    placeholder="Confirm new password"
                    className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                  />
                </div>

                {passwordError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-300 text-sm font-medium"
                  >
                    {passwordError}
                  </motion.div>
                )}

                {passwordSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-3 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-600 dark:text-emerald-300 text-sm font-medium flex items-center gap-2"
                  >
                    <CheckCircle size={16} /> {passwordSuccess}
                  </motion.div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowPasswordModal(false);
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setPasswordError('');
                    }}
                    className="flex-1 px-4 py-3 rounded-lg border border-stone dark:border-white/10 text-charcoal dark:text-white font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdatePassword}
                    className="flex-1 px-4 py-3 rounded-lg bg-maroon dark:bg-gold text-white dark:text-maroon font-bold hover:shadow-lg transition-all"
                  >
                    Update
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
          {showProfileModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full p-8"
              >
                <h3 className="font-serif text-2xl font-bold text-charcoal dark:text-white mb-6">Edit Profile</h3>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-medium text-charcoal/70 dark:text-white/70 block mb-2">Name</label>
                    <input
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-charcoal/70 dark:text-white/70 block mb-2">Location</label>
                    <input
                      value={profileLocation}
                      onChange={(e) => setProfileLocation(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                      placeholder="City, Country"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-charcoal/70 dark:text-white/70 block mb-2">Bio</label>
                    <textarea
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white min-h-[100px]"
                      placeholder="Tell us about you"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-charcoal/70 dark:text-white/70 block mb-2">Avatar URL</label>
                    <input
                      value={profileAvatar}
                      onChange={(e) => setProfileAvatar(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-paper dark:bg-black/30 border border-stone dark:border-white/10 outline-none focus:ring-2 focus:ring-maroon dark:focus:ring-gold text-charcoal dark:text-white"
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowProfileModal(false)}
                    className="flex-1 px-4 py-3 rounded-lg border border-stone dark:border-white/10 text-charcoal dark:text-white font-bold hover:bg-stone-50 dark:hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 px-4 py-3 rounded-lg bg-maroon dark:bg-gold text-white dark:text-maroon font-bold hover:shadow-lg transition-all"
                  >
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-64 rounded-3xl bg-gradient-to-r from-maroon to-orange-400 dark:from-stone-900 dark:to-stone-800 relative overflow-hidden mb-20 shadow-xl">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="absolute inset-0 bg-black/20"></div>
         </div>
        <div className="relative px-8 -mt-32 mb-12 flex flex-col items-center text-center">
            <div className="relative mb-6"><img src={user.avatarUrl} alt={user.name} className="w-40 h-40 rounded-full border-4 border-white dark:border-stone-900 shadow-2xl object-cover" /><button onClick={() => { setProfileName(user.name || ''); setProfileLocation(user.location || ''); setProfileBio(user.bio || ''); setProfileAvatar(user.avatarUrl || ''); setShowProfileModal(true); }} className="absolute bottom-2 right-2 p-2 bg-white dark:bg-stone-800 rounded-full shadow-md text-charcoal dark:text-white hover:text-maroon dark:hover:text-gold transition-colors border border-stone-200 dark:border-white/10"><Camera size={18} /></button></div>
            <div className="max-w-2xl mx-auto"><h1 className="font-serif text-4xl font-bold text-charcoal dark:text-white mb-2 flex items-center justify-center gap-3">{user.name} <button onClick={() => { setProfileName(user.name || ''); setProfileLocation(user.location || ''); setProfileBio(user.bio || ''); setProfileAvatar(user.avatarUrl || ''); setShowProfileModal(true); }} className="text-charcoal/20 dark:text-white/20 hover:text-maroon dark:hover:text-gold transition-colors"><Edit2 size={20} /></button></h1>
            <div className="flex items-center justify-center gap-4 text-charcoal/60 dark:text-white/60 text-sm mb-6">{user.location && <span className="flex items-center gap-1"><MapPin size={14} /> {user.location}</span>}<span className="w-1 h-1 bg-charcoal/30 rounded-full"></span><span>Member since {new Date(user.joinedDate || '').getFullYear()}</span></div>
            <p className="text-lg text-charcoal/80 dark:text-white/80 leading-relaxed font-light italic">"{user.bio}"</p></div>
         </div>
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12">
            {[ {l: "Memories", v: "145"}, {l: "Albums", v: "8"}, {l: "Favorites", v: "24"}, {l: "Shared", v: "12"} ].map((s,i)=><div key={i} className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 text-center shadow-md"><div className="text-3xl font-bold text-maroon dark:text-gold mb-1">{s.v}</div><div className="text-xs font-bold uppercase tracking-wider text-charcoal/50 dark:text-white/50">{s.l}</div></div>)}
         </div>
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="space-y-6">
               <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 shadow-sm">
                 <div className="flex items-center gap-3 mb-4 text-charcoal dark:text-white">
                   <div className="p-2 bg-stone-100 dark:bg-white/10 rounded-lg"><Lock size={20}/></div>
                   <h3 className="font-serif font-bold text-lg">Hidden Images Security</h3>
                 </div>
                 <div className="space-y-3">
                   <div className="flex items-center justify-between p-3 bg-stone-50 dark:bg-white/5 rounded-lg">
                     <span className="text-sm font-medium text-charcoal dark:text-white">Password Status</span>
                     <span className={`text-xs font-bold px-3 py-1 rounded-full ${user.hiddenImagesPassword ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300'}`}>
                       {user.hiddenImagesPassword ? 'Protected' : 'Not Set'}
                     </span>
                   </div>
                   <button 
                     onClick={() => setShowPasswordModal(true)}
                     className="w-full py-2 px-4 border border-maroon dark:border-gold text-maroon dark:text-gold rounded-lg font-bold text-sm hover:bg-maroon/5 dark:hover:bg-gold/5 transition-colors flex items-center justify-center gap-2"
                   >
                     <Lock size={16} /> {user.hiddenImagesPassword ? 'Change' : 'Set'} Password
                   </button>
                 </div>
               </div>
               <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 shadow-sm"><div className="flex items-center gap-3 mb-4 text-charcoal dark:text-white"><div className="p-2 bg-stone-100 dark:bg-white/10 rounded-lg"><HardDrive size={20}/></div><h3 className="font-serif font-bold text-lg">Storage</h3></div><div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-wider opacity-60 dark:text-white/60"><span>2.4 GB Used</span><span>5.0 GB Total</span></div><div className="h-3 bg-stone-100 dark:bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-maroon to-gold w-[48%]" /></div><p className="mt-4 text-xs text-charcoal/50 dark:text-white/50 leading-relaxed">You are using 48% of your free plan storage.</p><button className="mt-4 w-full py-2 border border-stone-200 dark:border-white/10 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-white/5 transition-colors text-charcoal dark:text-white">Manage</button></div>
               <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 shadow-sm"><div className="flex items-center gap-3 mb-4 text-charcoal dark:text-white"><div className="p-2 bg-stone-100 dark:bg-white/10 rounded-lg"><Hash size={20}/></div><h3 className="font-serif font-bold text-lg">Top Tags</h3></div><div className="flex flex-wrap gap-2">{["summer", "travel", "family", "nature", "paris", "2024"].map(tag => <span key={tag} className="px-3 py-1 bg-stone-50 dark:bg-white/5 border border-stone-100 dark:border-white/10 rounded-full text-xs text-charcoal/70 dark:text-white/70">#{tag}</span>)}</div></div>
            </div>
            <div className="lg:col-span-2 space-y-6">
               <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 shadow-sm"><div className="flex items-center gap-3 mb-6 text-charcoal dark:text-white"><div className="p-2 bg-stone-100 dark:bg-white/10 rounded-lg"><Activity size={20}/></div><h3 className="font-serif font-bold text-lg">Recent Activity</h3></div><div className="space-y-6">
                  {[{i:Upload, t:"Uploaded 3 photos", d:"2 hours ago"}, {i:Edit2, t:"Updated profile", d:"1 day ago"}, {i:Heart, t:"Favorited 'Sunset'", d:"2 days ago"}].map((a,i)=><div key={i} className="flex gap-4 items-start"><div className="w-10 h-10 rounded-full bg-maroon/5 dark:bg-gold/10 flex items-center justify-center text-maroon dark:text-gold border border-maroon/10 dark:border-gold/10"><a.i size={18}/></div><div><p className="text-sm font-medium text-charcoal dark:text-white">{a.t}</p><p className="text-xs text-charcoal/40 dark:text-white/40 mt-1">{a.d}</p></div></div>)}
               </div></div>
               <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-stone dark:border-white/10 shadow-sm"><div className="flex items-center gap-3 mb-6 text-charcoal dark:text-white"><div className="p-2 bg-stone-100 dark:bg-white/10 rounded-lg"><Settings size={20}/></div><h3 className="font-serif font-bold text-lg">Preferences</h3></div><div className="space-y-4">{[{i:Bell,l:"Notifications",a:true}, {i:Globe,l:"Public Profile",a:false}, {i:Cpu,l:"AI Features",a:true}].map((s,i)=><div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-stone-50 dark:hover:bg-white/5 transition-colors"><div className="flex items-center gap-4"><div className="text-charcoal/40 dark:text-white/40"><s.i size={20}/></div><p className="text-sm font-bold text-charcoal dark:text-white">{s.l}</p></div><div className={`w-10 h-5 rounded-full relative ${s.a?'bg-maroon dark:bg-gold':'bg-stone-200 dark:bg-white/20'}`}><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${s.a?'left-6':'left-1'}`}></div></div></div>)}</div></div>
            </div>
         </div>
      </div>
    );
};

// --- Static Pages ---
const PrivacyPage: React.FC<{ isDarkMode: boolean; toggleDarkMode: () => void }> = ({ isDarkMode, toggleDarkMode }) => (
  <div className="min-h-screen font-sans text-charcoal dark:text-white bg-paper dark:bg-dark-paper transition-colors duration-500 flex flex-col">
    <LandingNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
    <main className="flex-1 max-w-4xl mx-auto w-full py-32 px-6">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-charcoal/60 dark:text-white/60 hover:text-maroon dark:hover:text-gold transition-colors font-medium text-sm">
        <ArrowLeft size={16} />
        Back to Home
      </Link>
      <h1 className="font-serif text-4xl font-bold mb-8 text-maroon dark:text-gold">Privacy Policy</h1>
      <div className="prose dark:prose-invert max-w-none space-y-8 text-charcoal/80 dark:text-white/80">
        <p className="text-lg leading-relaxed">Last Updated: {new Date().toLocaleDateString()}</p>
        <p>At PhotoFrame, we prioritize the privacy and security of your personal moments. This Privacy Policy outlines our practices concerning the collection, use, and protection of your information. This is a demonstration application, and as such, its data handling practices are for illustrative purposes.</p>
        
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Information We Collect</h3>
           <ul className="list-disc pl-5">
              <li><strong>Account Information:</strong> When you register, we collect basic information like your name and email address. This is simulated and not stored permanently in this demo.</li>
              <li><strong>Uploaded Content:</strong> Any photos you upload are processed locally on your device or stored in a temporary session state for the duration of your visit. We do not permanently store your personal data or photos on our servers in this demo version.</li>
              <li><strong>Usage Data:</strong> We may collect non-personal, anonymous usage data (e.g., features used, session duration) to understand how the application is used and to improve the experience.</li>
           </ul>
        </div>
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">How We Use Your Information</h3>
           <p>The information collected is used solely to provide and improve the core functionality of this demonstration, such as personalizing your gallery and enabling AI features.</p>
        </div>
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Third-Party Services (Google Gemini)</h3>
           <p>We use the Google Gemini API for generating captions and tags. Image data is sent to Google's servers for processing. According to Google's terms for this service, this data is not used to train their models or stored long-term. We do not associate this data with any of your personal account information when sending it for analysis.</p>
        </div>
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Data Security</h3>
           <p>We are committed to protecting your data. While this is a demo, we employ standard security practices. However, no method of transmission over the Internet is 100% secure. Please do not upload sensitive personal photos to this demonstration application.</p>
        </div>
         <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Your Rights</h3>
           <p>As this is a demo, all data is transient. You can effectively "delete" your data by clearing your browser session or logging out. In a full production version of this application, you would have rights to access, correct, or delete your personal data.</p>
        </div>
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Cookies</h3>
           <p>We may use cookies to maintain your session and remember your preferences (like dark mode). These are functional cookies essential for the app's operation.</p>
        </div>
        <div>
           <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">Changes to This Policy</h3>
           <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.</p>
        </div>
      </div>
    </main>
    <PublicFooter />
  </div>
);

const TermsPage: React.FC<{ isDarkMode: boolean; toggleDarkMode: () => void }> = ({ isDarkMode, toggleDarkMode }) => (
  <div className="min-h-screen font-sans text-charcoal dark:text-white bg-paper dark:bg-dark-paper transition-colors duration-500 flex flex-col">
    <LandingNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
    <main className="flex-1 max-w-4xl mx-auto w-full py-32 px-6">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-charcoal/60 dark:text-white/60 hover:text-maroon dark:hover:text-gold transition-colors font-medium text-sm">
        <ArrowLeft size={16} />
        Back to Home
      </Link>
      <h1 className="font-serif text-4xl font-bold mb-8 text-maroon dark:text-gold">Terms of Service</h1>
      <div className="prose dark:prose-invert max-w-none space-y-8 text-charcoal/80 dark:text-white/80">
         <p className="text-lg leading-relaxed">Welcome to PhotoFrame. By using this demonstration service ("Service"), you agree to these terms.</p>
         <div>
             <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">1. Usage License</h3>
             <p>PhotoFrame is provided as a portfolio demonstration. You are granted a limited, non-exclusive, non-transferable license to access and use the Service for personal, non-commercial evaluation purposes only. You may not use the Service for any commercial purpose or in a manner that could harm the Service or its creators.</p>
         </div>
         <div>
             <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">2. User Accounts</h3>
             <p>To access certain features, you may need to create an account. The account creation in this demo is simulated. You are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.</p>
         </div>
         <div>
             <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">3. Content Guidelines</h3>
             <p>You are solely responsible for the photos and information ("Content") you upload. You agree not to upload any Content that is illegal, offensive, infringing on intellectual property rights, or violates the privacy of others. We reserve the right, but not the obligation, to remove any Content for any reason without notice.</p>
         </div>
         <div>
            <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">4. Disclaimer of Warranty</h3>
            <p>This Service is provided "as is" and "as available" without warranty of any kind, express or implied. We do not guarantee that the service will be uninterrupted, error-free, or secure. All data is for demonstration purposes only and may be reset at any time without notice.</p>
         </div>
         <div>
            <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">5. Limitation of Liability</h3>
            <p>In no event shall the creators of PhotoFrame be liable for any direct, indirect, incidental, or consequential damages (including, but not limited to, loss of data) arising from the use of or inability to use this demonstration Service.</p>
         </div>
         <div>
            <h3 className="text-2xl font-bold mb-2 font-serif text-charcoal dark:text-white">6. Termination</h3>
            <p>We may terminate or suspend your access to the Service at any time, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
         </div>
      </div>
    </main>
    <PublicFooter />
  </div>
);

const ContactPage: React.FC<{ isDarkMode: boolean; toggleDarkMode: () => void }> = ({ isDarkMode, toggleDarkMode }) => (
  <div className="min-h-screen font-sans text-charcoal dark:text-white bg-paper dark:bg-dark-paper transition-colors duration-500 flex flex-col">
    <LandingNavbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
    <main className="flex-1 max-w-4xl mx-auto w-full py-32 px-6">
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-charcoal/60 dark:text-white/60 hover:text-maroon dark:hover:text-gold transition-colors font-medium text-sm">
        <ArrowLeft size={16} />
        Back to Home
      </Link>
      <h1 className="font-serif text-4xl font-bold mb-8 text-maroon dark:text-gold">Contact Us</h1>
      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div className="prose dark:prose-invert">
          <p className="text-lg">We'd love to hear from you!</p>
          <p>Whether you have a question about our features, feedback on this demonstration, a suggestion for a future product, or just want to say hello, our inbox is always open. Your insights are valuable to us as we continue to build and refine the PhotoFrame experience.</p>
          <p>Please use the form to get in touch, or reach out via the channels below. We aim to respond to all inquiries within 48 business hours.</p>

          <div className="mt-8 space-y-4 not-prose">
            <div className="flex items-center gap-4 p-4 bg-white/50 dark:bg-white/5 rounded-xl border border-stone/50 dark:border-white/10">
              <Mail className="text-maroon dark:text-gold" size={24}/>
              <div>
                <h4 className="font-bold text-charcoal dark:text-white">General Inquiries</h4>
                <p className="text-charcoal/70 dark:text-white/70">hello@photoframe.demo</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-white/50 dark:bg-white/5 rounded-xl border border-stone/50 dark:border-white/10">
              <MapPin className="text-maroon dark:text-gold" size={24}/>
              <div>
                <h4 className="font-bold text-charcoal dark:text-white">Our Location</h4>
                <p className="text-charcoal/70 dark:text-white/70">San Francisco, CA (Conceptual)</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-white/5 p-8 rounded-2xl border border-stone dark:border-white/10 shadow-lg">
          <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for your message! (This is a demo)'); }} className="space-y-4">
            <div>
              <label className="text-sm font-bold text-charcoal/70 dark:text-white/70" htmlFor="name">Name</label>
              <input type="text" id="name" required className="mt-2 w-full p-3 rounded-lg bg-paper dark:bg-black/30 border border-stone-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-gold text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" />
            </div>
            <div>
              <label className="text-sm font-bold text-charcoal/70 dark:text-white/70" htmlFor="email">Email</label>
              <input type="email" id="email" required className="mt-2 w-full p-3 rounded-lg bg-paper dark:bg-black/30 border border-stone-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-gold text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" />
            </div>
            <div>
              <label className="text-sm font-bold text-charcoal/70 dark:text-white/70" htmlFor="message">Message</label>
              <textarea id="message" required rows={5} className="mt-2 w-full p-3 rounded-lg bg-paper dark:bg-black/30 border border-stone-200 dark:border-white/10 outline-none resize-none focus:ring-2 focus:ring-gold text-charcoal dark:text-white placeholder-charcoal/40 dark:placeholder-white/40" />
            </div>
            <button type="submit" className="w-full py-3 bg-maroon dark:bg-gold text-white dark:text-maroon rounded-lg font-bold hover:opacity-90 transition-opacity">Send Message</button>
          </form>
        </div>
      </div>
    </main>
    <PublicFooter />
  </div>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [photos, setPhotos] = useState<Photo[]>(INITIAL_PHOTOS);
  const [albums, setAlbums] = useState<Album[]>(INITIAL_ALBUMS);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ id: Date.now().toString(), type, message });
  };

  const handleLogin = (userData: User) => { setUser(userData); showNotification('success', `Welcome back, ${userData.name}!`); };
  const handleLogout = () => { setUser(null); showNotification('info', 'Logged out.'); };
  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleAddPhoto = (newPhoto: Photo) => { setPhotos([newPhoto, ...photos]); showNotification('success', 'Memory added.'); };
  const handleAddPhotosToGlobal = (newPhotos: Photo[]) => { setPhotos([...newPhotos, ...photos]); showNotification('success', `${newPhotos.length} memories added.`); };
  const handleUpdatePhoto = (updated: Photo) => { setPhotos(photos.map(p => p.id === updated.id ? updated : p)); showNotification('success', 'Updated.'); };
  
  const handleDeletePhoto = (id: string) => { 
      setPhotos(photos.map(p => p.id === id ? { ...p, deleted: true, deletedAt: new Date().toISOString() } : p)); 
      showNotification('info', 'Moved to trash.'); 
  };
  
  const handleHidePhoto = (id: string) => {
      setPhotos(photos.map(p => p.id === id ? { ...p, hidden: true } : p));
      showNotification('success', 'Photo hidden.');
  };

  const handleUnhidePhoto = (id: string) => {
      setPhotos(photos.map(p => p.id === id ? { ...p, hidden: false } : p));
      showNotification('success', 'Photo unhidden.');
  };

  const handleBulkHidePhotos = (ids: string[]) => {
      setPhotos(photos.map(p => ids.includes(p.id) ? { ...p, hidden: true } : p));
      showNotification('success', `${ids.length} photos hidden.`);
  };

  const handleBulkDeletePhotos = (ids: string[]) => {
      setPhotos(photos.map(p => ids.includes(p.id) ? { ...p, deleted: true, deletedAt: new Date().toISOString() } : p));
      showNotification('info', `${ids.length} photos moved to trash.`);
  };

    const handleUpdateProfile = (updates: Partial<User>) => {
      setUser(prev => prev ? { ...prev, ...updates } : prev);
      showNotification('success', 'Profile updated.');
    };

  const handleSetHiddenPassword = (password: string) => {
      if (user) {
          setUser({ ...user, hiddenImagesPassword: password });
          showNotification('success', 'Hidden images password set successfully.');
      }
  };

  const handleUpdateHiddenPassword = (password: string) => {
      if (user) {
          setUser({ ...user, hiddenImagesPassword: password });
          showNotification('success', 'Hidden images password updated successfully.');
      }
  };

  const handleHiddenPasswordError = (message: string) => {
      showNotification('error', message);
  };

  const handleMoveToAlbum = (photoIds: string[], albumId: string) => {
      const album = albums.find(a => a.id === albumId);
      if (album) {
          setAlbums(albums.map(a => 
              a.id === albumId 
                  ? { ...a, photoIds: [...new Set([...a.photoIds, ...photoIds])] } 
                  : a
          ));
          showNotification('success', `${photoIds.length} photos added to "${album.title}".`);
      }
  };
  
  const handleRestorePhoto = (ids: string[]) => {
      setPhotos(photos.map(p => ids.includes(p.id) ? { ...p, deleted: false } : p));
      showNotification('success', `${ids.length} items restored.`);
  };
  
  const handlePermanentDelete = (ids: string[]) => {
      setPhotos(photos.filter(p => !ids.includes(p.id)));
      showNotification('success', `${ids.length} items deleted forever.`);
  };

  const handleEmptyTrash = () => {
      setPhotos(photos.filter(p => !p.deleted));
      showNotification('success', 'Trash emptied.');
  };

  const handleCreateAlbum = (input: Partial<Album> & { title: string; description: string }) => {
      setAlbums([{ 
        id: `a${Date.now()}`,
        title: input.title,
        description: input.description,
        coverPhotoId: input.coverPhotoId,
        theme: input.theme,
        privacy: input.privacy || 'private',
        tags: input.tags || [],
        eventDate: input.eventDate,
        location: input.location,
        photoIds: input.photoIds || [],
        createdAt: new Date().toISOString() 
      }, ...albums]);
      showNotification('success', 'Album created.');
  };
  const handleUpdateAlbum = (updated: Album) => { setAlbums(albums.map(a => a.id === updated.id ? updated : a)); showNotification('success', 'Album updated.'); };
  const handleDeleteAlbum = (id: string) => { setAlbums(albums.filter(a => a.id !== id)); showNotification('info', 'Album deleted.'); };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-paper dark:bg-dark-paper transition-colors duration-300 text-charcoal dark:text-white">
        <HashRouter>
           <AnimatePresence>
             {notification && <Toast notification={notification} onClose={() => setNotification(null)} />}
           </AnimatePresence>
           
           <Routes>
             <Route path="/" element={user ? <Navigate to="/gallery" /> : <LandingPage isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
             <Route path="/login" element={user ? <Navigate to="/gallery" /> : <AuthPage onLogin={handleLogin} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
             
             <Route path="/gallery" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><GalleryPage photos={photos} albums={albums} onAddPhoto={() => {}} onHidePhotos={handleBulkHidePhotos} onDeletePhotos={handleBulkDeletePhotos} onMoveToAlbum={handleMoveToAlbum} /></Layout> : <Navigate to="/login" />} />
             <Route path="/albums" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><AlbumsPage albums={albums} photos={photos} onCreateAlbum={handleCreateAlbum} /></Layout> : <Navigate to="/login" />} />
             <Route path="/albums/:albumId" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><AlbumDetailPage albums={albums} photos={photos} onUpdateAlbum={handleUpdateAlbum} onDeleteAlbum={handleDeleteAlbum} onAddPhotosToGlobal={handleAddPhotosToGlobal} /></Layout> : <Navigate to="/login" />} />
             <Route path="/favorites" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><GalleryPage photos={photos} albums={albums} onAddPhoto={() => {}} showFavoritesOnly={true} onHidePhotos={handleBulkHidePhotos} onDeletePhotos={handleBulkDeletePhotos} onMoveToAlbum={handleMoveToAlbum} /></Layout> : <Navigate to="/login" />} />
             <Route path="/hidden" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><HiddenImagesPage hiddenPhotos={photos.filter(p => p.hidden)} onUnhidePhoto={handleUnhidePhoto} user={user} onSetPassword={handleSetHiddenPassword} onPasswordError={handleHiddenPasswordError} /></Layout> : <Navigate to="/login" />} />
             <Route path="/trash" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><TrashPage deletedPhotos={photos.filter(p => p.deleted)} onBatchRestore={handleRestorePhoto} onBatchPermanentDelete={handlePermanentDelete} onEmptyTrash={handleEmptyTrash} /></Layout> : <Navigate to="/login" />} />
             <Route path="/profile" element={user ? <Layout user={user} onLogout={handleLogout} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}><ProfilePage user={user} onUpdatePassword={handleUpdateHiddenPassword} onUpdateProfile={handleUpdateProfile} /></Layout> : <Navigate to="/login" />} />
             <Route path="/editor/:id" element={user ? <EditorPage photos={photos} onUpdate={handleUpdatePhoto} onAdd={handleAddPhoto} onDelete={handleDeletePhoto} /> : <Navigate to="/login" />} />
             
             <Route path="/privacy" element={<PrivacyPage isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
             <Route path="/terms" element={<TermsPage isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
             <Route path="/contact" element={<ContactPage isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />} />
             <Route path="*" element={<Navigate to="/" />} />
           </Routes>
        </HashRouter>
      </div>
    </div>
  );
};

export default App;