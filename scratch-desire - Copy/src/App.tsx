import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw, ChevronLeft, Users, User, UserCheck, Heart, Zap, Star, Send, MessageCircle, Instagram, Menu, X, Volume2, VolumeX, Info, Shield, HelpCircle, Link as LinkIcon } from 'lucide-react';
import ScratchCard from './components/ScratchCard';
import AdBanner from './components/AdBanner';

// Global Adsterra declaration
declare global {
  interface Window {
    AdsterraInterstitial?: { show: () => void };
  }
}

type CategoryType = 'all' | 'men' | 'women' | 'oral' | 'favorites' | 'activities';

interface Category {
  id: CategoryType;
  label: string;
  icon: React.ReactNode;
  color: string;
  images: string[];
}

const CATEGORIES: Category[] = [
  { id: 'men', label: 'For Men', icon: <User className="w-8 h-8" />, color: 'from-blue-400 to-indigo-600', images: Array.from({length:17}, (_,i) => `https://raw.githubusercontent.com/dearyash47/men/main/${i+1}.png`) },
  { id: 'women', label: 'For Women', icon: <UserCheck className="w-8 h-8" />, color: 'from-pink-400 to-rose-600', images: Array.from({length:29}, (_,i) => `https://raw.githubusercontent.com/dearyash47/women/main/${i+1}.png`) },
  { id: 'all', label: 'All Pose', icon: <Star className="w-8 h-8" />, color: 'from-yellow-400 to-orange-500', images: Array.from({length:59}, (_,i) => `https://raw.githubusercontent.com/dearyash47/all/main/${i+1}.jpg`) },
  { id: 'oral', label: 'For Oral', icon: <Zap className="w-8 h-8" />, color: 'from-purple-400 to-fuchsia-600', images: Array.from({length:24}, (_,i) => `https://raw.githubusercontent.com/dearyash47/oral/main/${i+1}.png`) },
  { id: 'activities', label: 'Activities', icon: <Users className="w-8 h-8" />, color: 'from-emerald-400 to-teal-600', images: [] }
];

const ACTIVITIES = [
  "Cook dinner together", "10 minute massage challenge", "Dance together for 5 minutes",
  "Watch a movie together", "Kiss 10 minute without touch body", "Hug for 60 seconds",
  "Write a love note for each other", "Blindfold surprise challenge", "Go for a short walk together",
  "Compliment your partner 5 times"
];

export default function App() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('magical_pose_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchPercentage, setScratchPercentage] = useState(0);
  const [key, setKey] = useState(0);
  const [currentActivity, setCurrentActivity] = useState("");
  const [preloadedImages, setPreloadedImages] = useState<Set<string>>(new Set());
  const [showSplash, setShowSplash] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [modalContent, setModalContent] = useState<{ title: string, content: string } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const developerEmail = "dearyash47@gmail.com";

  // Load Adsterra Interstitial
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://defrostgauntlet.com/0d/65/3d/0d653dfc2cb447fb6e12ac57ad6e2b88.js';
    script.async = true;
    document.body.appendChild(script);
    window.AdsterraInterstitial = window.AdsterraInterstitial || { show: () => console.log('Ad shown') };
    return () => document.body.removeChild(script);
  }, []);

  // Background music
  useEffect(() => {
    if (!showSplash && !isMuted && audioRef.current) audioRef.current.play().catch(() => {});
    else audioRef.current?.pause();
  }, [showSplash, isMuted]);

  const handleEnter = () => setShowSplash(false);

  // Preload images
  useEffect(() => {
    if (!selectedCategory || selectedCategory.id === 'activities') return;
    const images = selectedCategory.id === 'favorites' ? favorites : selectedCategory.images;
    images.forEach(src => { if (!preloadedImages.has(src)) { const img = new Image(); img.src = src; img.onload = () => setPreloadedImages(prev => new Set(prev).add(src)); } });
  }, [selectedCategory, favorites]);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setIsScratching(false);
    setScratchPercentage(0);
    if (category.id === 'activities') {
      setCurrentActivity(ACTIVITIES[Math.floor(Math.random()*ACTIVITIES.length)]);
      return;
    }
    const images = category.id === 'favorites' ? favorites : category.images;
    if (images.length) setCurrentPoseIndex(Math.floor(Math.random()*images.length));
  };

  const handleReset = () => {
    if (!selectedCategory) return;
    if (selectedCategory.id === 'activities') setCurrentActivity(ACTIVITIES[Math.floor(Math.random()*ACTIVITIES.length)]);
    else {
      const images = selectedCategory.id === 'favorites' ? favorites : selectedCategory.images;
      if (images.length) setCurrentPoseIndex(prev => (prev + 1) % images.length);
    }
    setKey(prev => prev+1);
    setIsScratching(true);
    setScratchPercentage(0);
  };

  const handleShare = (platform: 'whatsapp'|'telegram'|'instagram'|'partner'|'copy') => {
    const text = selectedCategory?.id==='activities'? `Hey! We revealed: "${currentActivity}"! 💖` : 'Check out this magical pose! 🔥';
    const url = window.location.href;
    const fullText = `${text} ${url}`;
    if (platform==='copy') { navigator.clipboard.writeText(fullText); alert('Copied!'); return; }
    if (platform==='partner'){ navigator.share?.({title:'Scratch Desire', text, url}).catch(()=>window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`,'_blank')); return; }
    switch(platform){
      case 'whatsapp': window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`,'_blank'); break;
      case 'telegram': window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,'_blank'); break;
      case 'instagram': navigator.clipboard.writeText(fullText); alert('Link copied! Open Instagram to share!'); window.open('https://www.instagram.com/','_blank'); break;
    }
  };

  const handleBack = () => { setSelectedCategory(null); setIsScratching(false); setScratchPercentage(0); };

  const categoriesWithFavorites: Category[] = [...CATEGORIES, { id:'favorites', label:'Favorites', icon:<Heart className="w-8 h-8"/>, color:'from-red-400 to-pink-600', images:favorites }];

  return (
    <>
      <audio ref={audioRef} src="https://cdn.pixabay.com/audio/2022/05/27/audio_1808f30304.mp3" loop />
      <AnimatePresence>
        {showSplash ? (
          <motion.div key="splash" className="fixed inset-0 z-[100] scratch-gradient flex flex-col items-center justify-center">
            <motion.button onClick={handleEnter} className="px-10 py-3 bg-white text-purple-900 font-black rounded-full">Enter Now</motion.button>
          </motion.div>
        ) : (
          <motion.div key="main-app" className="fixed inset-0 scratch-gradient flex flex-col items-center pt-24 pb-12 px-12 font-sans">
            <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl relative">
              {!selectedCategory ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {categoriesWithFavorites.map(cat => (
                    <button key={cat.id} onClick={()=>handleCategorySelect(cat)} disabled={cat.id==='favorites' && !favorites.length}>
                      {cat.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <ScratchCard revealImage={selectedCategory.id==='activities'?'https://picsum.photos/seed/love/400/400':(selectedCategory.id==='favorites'?favorites[currentPoseIndex]:selectedCategory.images[currentPoseIndex])} onProgress={setScratchPercentage} onComplete={()=>{}} />
                  {scratchPercentage>=50 && (
                    <button onClick={()=>handleShare('partner')}>Share to Partner</button>
                  )}
                  <button onClick={handleReset}>Scratch Again</button>
                </div>
              )}
              <AdBanner />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
