
import React, { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AudioItem, StoryItem } from '../../types.ts';
import { HERO_GALLERY, LEGENDARY_TALES } from '../../constants.ts';
import Button from '../Button.tsx';
import { Play, Sparkles, ArrowRight, User, Video, Pause, Mic2, Globe, BookOpen, Headphones, Feather, ChevronRight, Disc, ListMusic, Quote, Youtube, ExternalLink } from 'lucide-react';
import { fetchLatestAudio, fetchRecentAudios, fetchRelatos, getCachedRelatos } from '../../services/supabaseClient.ts';
import { AccordionPlayIcon, AcordeonMinimal, GuacharacaMinimal, CajaMinimal, NotaMusicalMinimal } from '../CustomIcons.tsx';
import ScrollReveal from '../ScrollReveal.tsx';
import TypewriterHeroText from '../TypewriterHeroText.tsx';
import SpotlightCard from '../SpotlightCard.tsx';
import AudioEqualizer from '../AudioEqualizer.tsx';

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@EstampasVallenatasColombia';

const HORIZONTAL_THREAD_PATH = 'M 2,16 C 54,2 98,30 158,15 C 218,0 264,28 318,16';
const VERTICAL_THREAD_PATH = 'M 14,1 C 22,7 6,15 14,23';
const THREAD_CYCLE_DURATION = 3.0; // Dos ciclos exactos dentro de los 6s de cada novedad

const CurvedGoldenThread: React.FC = () => {
  const id = useId().replace(/:/g, '');
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="hidden sm:flex items-center flex-[1_0_44px] ml-4 mr-1 h-8 relative select-none pointer-events-none"
    >
      <svg
        viewBox="0 0 320 32"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id={`thread-base-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EAAA00" stopOpacity="0.04" />
            <stop offset="30%" stopColor="#EAAA00" stopOpacity="0.32" />
            <stop offset="85%" stopColor="#FFD700" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFE885" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={`thread-glow-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFD700" stopOpacity="0.2" />
            <stop offset="55%" stopColor="#FFE885" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>
          <filter id={`thread-blur-${id}`} x="-10%" y="-80%" width="120%" height="260%">
            <feGaussianBlur stdDeviation="1.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d={HORIZONTAL_THREAD_PATH}
          stroke={`url(#thread-base-${id})`}
          strokeWidth="3.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity="0.22"
        />
        <path
          d={HORIZONTAL_THREAD_PATH}
          stroke={`url(#thread-base-${id})`}
          strokeWidth="1.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {!reduceMotion && (
          <motion.path
            d={HORIZONTAL_THREAD_PATH}
            stroke={`url(#thread-glow-${id})`}
            strokeWidth="2.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            filter={`url(#thread-blur-${id})`}
            initial={{ pathLength: 0.28, pathOffset: -0.28, opacity: 0 }}
            animate={{
              pathOffset: [-0.28, -0.28, 1, 1],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: THREAD_CYCLE_DURATION,
              times: [0, 0.04, 0.56, 0.6],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </svg>

      <motion.span
        className="w-1.5 h-1.5 rounded-full bg-[#FFE885] shadow-[0_0_10px_rgba(255,215,0,1)] flex-shrink-0 -ml-0.5"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.28, 0.28, 1, 0.35, 0.28],
                scale: [0.85, 0.85, 1.5, 0.95, 0.85],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration: THREAD_CYCLE_DURATION,
                times: [0, 0.45, 0.54, 0.7, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }
        }
      />
    </div>
  );
};

const VerticalGoldenThread: React.FC = () => {
  const id = useId().replace(/:/g, '');
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="sm:hidden flex flex-col items-center -my-1.5 pointer-events-none select-none"
    >
      <svg viewBox="0 0 28 24" className="w-7 h-5 overflow-visible" fill="none">
        <defs>
          <linearGradient id={`vthread-base-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EAAA00" stopOpacity="0.1" />
            <stop offset="70%" stopColor="#FFD700" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFE885" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d={VERTICAL_THREAD_PATH}
          stroke={`url(#vthread-base-${id})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        {!reduceMotion && (
          <motion.path
            d={VERTICAL_THREAD_PATH}
            stroke="#FFF2B2"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0.38, pathOffset: -0.38, opacity: 0 }}
            animate={{
              pathOffset: [-0.38, -0.38, 1, 1],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: THREAD_CYCLE_DURATION,
              times: [0, 0.04, 0.56, 0.6],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </svg>
      <motion.span
        className="w-1.5 h-1.5 rounded-full bg-[#FFE885] shadow-[0_0_8px_rgba(255,215,0,0.95)] -mt-0.5"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.3, 0.3, 1, 0.3],
                scale: [0.85, 0.85, 1.45, 0.85],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration: THREAD_CYCLE_DURATION,
                times: [0, 0.45, 0.54, 0.72],
                repeat: Infinity,
                ease: 'easeOut',
              }
        }
      />
    </div>
  );
};

interface GoldenLinkedButtonProps {
  onClick: () => void;
  isActiveRed?: boolean;
  children: React.ReactNode;
}

const GoldenLinkedButton: React.FC<GoldenLinkedButtonProps> = ({
  onClick,
  isActiveRed = false,
  children,
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="flex-shrink-0 w-full sm:w-[196px] flex justify-center sm:justify-end">
      <div className="relative w-[196px]">
        {/* Halo dorado suave que se enciende justo al llegar el hilo */}
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1 rounded-full blur-md ${
              isActiveRed
                ? 'bg-[radial-gradient(circle,rgba(255,140,120,0.55)_0%,rgba(200,16,46,0.35)_60%,transparent_100%)]'
                : 'bg-[radial-gradient(circle,rgba(255,232,133,0.72)_0%,rgba(234,170,0,0.35)_60%,transparent_100%)]'
            }`}
            animate={{
              opacity: [0, 0, 0.9, 0.15, 0],
              scale: [0.95, 0.95, 1.07, 1.1, 0.95],
            }}
            transition={{
              duration: THREAD_CYCLE_DURATION,
              times: [0, 0.49, 0.6, 0.84, 1],
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        )}

        <motion.button
          onClick={onClick}
          animate={
            reduceMotion
              ? undefined
              : {
                  scale: [1, 1, 1.032, 1],
                }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: THREAD_CYCLE_DURATION,
                  times: [0, 0.51, 0.61, 0.8],
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className={`relative overflow-hidden w-[196px] justify-center px-6 py-2.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-300 flex items-center gap-2 border group/btn shadow-xl ${
            isActiveRed
              ? 'bg-vallenato-red border-vallenato-red text-white shadow-[0_0_25px_rgba(200,16,46,0.5)]'
              : 'bg-gradient-to-tr from-[#9a7b0c] via-[#FFD700] to-[#EAAA00] border-[#FDE68A] text-vallenato-blue'
          }`}
        >
          {/* Barrido diagonal de luz sincronizado con la llegada del hilo */}
          {!reduceMotion && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-transparent via-white/70 to-transparent -skew-x-[20deg]"
              initial={{ x: '-140%', opacity: 0 }}
              animate={{
                x: ['-140%', '-140%', '260%', '260%'],
                opacity: [0, 0.95, 0.95, 0],
              }}
              transition={{
                duration: THREAD_CYCLE_DURATION,
                times: [0, 0.5, 0.78, 0.83],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )}

          {/* Destello adicional al pasar el cursor */}
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:animate-shimmer transition-transform duration-1000 pointer-events-none" />

          <span className="relative z-10 flex items-center gap-2">{children}</span>
        </motion.button>
      </div>
    </div>
  );
};

interface HomeProps {
  onPlayAudio?: (audio: AudioItem, list?: AudioItem[]) => void;
  currentAudioId?: number;
  isPlaying?: boolean;
}

const Home: React.FC<HomeProps> = ({ onPlayAudio, currentAudioId, isPlaying }) => {
  const navigate = useNavigate();
  const [latestAudio, setLatestAudio] = useState<AudioItem | null>(null);
  const [recentAudios, setRecentAudios] = useState<AudioItem[]>([]);
  const [recentRelatos, setRecentRelatos] = useState<StoryItem[]>(() => {
    const cached = getCachedRelatos();
    if (cached && cached.length > 0) return cached;
    return LEGENDARY_TALES;
  });
  const [heroIndex, setHeroIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState<number[]>([0]);
  const [novedadIndex, setNovedadIndex] = useState(0); // 0: Audio, 1: Relato
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setHeroIndex((prev) => (prev + 1) % HERO_GALLERY.length), 7000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLoadedImages((prev) => {
      const nextIndex = (heroIndex + 1) % HERO_GALLERY.length;
      if (!prev.includes(heroIndex) || !prev.includes(nextIndex)) {
        return Array.from(new Set([...prev, heroIndex, nextIndex]));
      }
      return prev;
    });
  }, [heroIndex]);

  useEffect(() => {
    if (latestAudio && recentRelatos.length > 0) {
      const interval = setInterval(() => setNovedadIndex((prev) => (prev === 0 ? 1 : 0)), 6000);
      return () => clearInterval(interval);
    }
  }, [latestAudio, recentRelatos]);

  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      try {
        const [latest, audios, relatos] = await Promise.all([
          fetchLatestAudio(),
          fetchRecentAudios(6),
          fetchRelatos()
        ]);
        setLatestAudio(latest);
        setRecentAudios(audios);
        setRecentRelatos(relatos);
      } catch (error) {
        console.error("Home fetch error", error);
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const handleIncremented = (e: any) => {
      const { id } = e.detail;
      setRecentAudios(prev => prev.map(a => a.id === id ? { ...a, reproducciones: (a.reproducciones || 0) + 1 } : a));
    };
    window.addEventListener('audioPlayIncremented', handleIncremented);
    return () => window.removeEventListener('audioPlayIncremented', handleIncremented);
  }, []);

  const formatPlays = (num: number = 0) => {
    if (num < 1000) return num;
    if (num < 1000000) return (num / 1000).toFixed(1) + 'k';
    return (num / 1000000).toFixed(1) + 'M';
  };

  const latestRelato = recentRelatos.length > 0 ? recentRelatos[0] : null;

  return (
    <div className="animate-fade-in-up relative">
      {!loadingData && (latestAudio || latestRelato) && (
        <div className="bg-vallenato-blue text-white relative overflow-hidden border-b border-white/10 min-h-[88px] sm:min-h-[76px] flex items-center">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
           <div className="container mx-auto px-4 sm:px-6 py-3.5 md:py-3 relative z-10">
              <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-2">
                {novedadIndex === 0 && latestAudio ? (
                  <>
                    <div className="flex items-center justify-center sm:justify-start flex-1 min-w-0 w-full animate-fade-in">
                      <div className="flex items-center gap-3 min-w-0">
                         <div className="bg-vallenato-mustard p-1.5 rounded-full animate-pulse flex-shrink-0"><AccordionPlayIcon size={16} className="text-vallenato-blue" /></div>
                         <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-center sm:text-left min-w-0">
                            <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-vallenato-mustard whitespace-nowrap flex-shrink-0">Canción más reciente:</span>
                            {latestAudio.numero && (
                               <span className="text-[10px] font-black uppercase tracking-widest text-white bg-vallenato-red px-2 py-0.5 rounded-md shadow-sm flex-shrink-0">#{latestAudio.numero}</span>
                            )}
                            <span className="font-serif italic text-base md:text-lg leading-snug break-words">"{latestAudio.titulo}" - {latestAudio.autor}</span>
                         </div>
                      </div>
                      <CurvedGoldenThread key="thread-audio" />
                    </div>
                    <VerticalGoldenThread key="vthread-audio" />
                    <GoldenLinkedButton
                      key="btn-audio"
                      onClick={() => onPlayAudio?.(latestAudio, [latestAudio])}
                      isActiveRed={currentAudioId === latestAudio.id && isPlaying}
                    >
                      {currentAudioId === latestAudio.id && isPlaying ? (
                        <Pause size={14} fill="currentColor" />
                      ) : (
                        <Play size={14} fill="currentColor" className="ml-0.5" />
                      )}
                      <span>{currentAudioId === latestAudio.id && isPlaying ? 'Pausar' : 'Escuchar'}</span>
                    </GoldenLinkedButton>
                  </>
                ) : latestRelato ? (
                  <>
                    <div className="flex items-center justify-center sm:justify-start flex-1 min-w-0 w-full animate-fade-in">
                      <div className="flex items-center gap-3 min-w-0">
                         <div className="bg-vallenato-mustard p-1.5 rounded-full animate-pulse flex-shrink-0"><Feather size={16} className="text-vallenato-blue" /></div>
                         <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5 text-center sm:text-left min-w-0">
                            <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-vallenato-mustard whitespace-nowrap flex-shrink-0">Último Relato:</span>
                            <span className="font-serif italic text-base md:text-lg leading-snug break-words">"{latestRelato.titulo}"</span>
                         </div>
                      </div>
                      <CurvedGoldenThread key="thread-relato" />
                    </div>
                    <VerticalGoldenThread key="vthread-relato" />
                    <GoldenLinkedButton
                      key="btn-relato"
                      onClick={() => navigate('/relatos-legendarios')}
                    >
                      <span>Leer Crónica</span>
                      <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </GoldenLinkedButton>
                  </>
                ) : null}
              </div>
              <div className="flex justify-center gap-1.5 mt-2 sm:mt-1.5">
                 <div className={`w-1 h-1 rounded-full transition-all duration-500 ${novedadIndex === 0 ? 'bg-vallenato-mustard scale-125 w-3' : 'bg-white/20'}`}></div>
                 <div className={`w-1 h-1 rounded-full transition-all duration-500 ${novedadIndex === 1 ? 'bg-vallenato-mustard scale-125 w-3' : 'bg-white/20'}`}></div>
              </div>
           </div>
        </div>
      )}

      <section className="relative min-h-[85vh] md:min-h-[90vh] w-full overflow-hidden flex items-center justify-center pt-12 pb-8 md:pb-12 isolate">
        {HERO_GALLERY.map((img, index) => {
          const needsScrim = img === "https://i.imgur.com/H7JgO73.jpeg" || img === "https://i.imgur.com/l4iOgsO.jpeg" || img === "https://i.imgur.com/wDz7qUP.jpeg" || img === "https://i.imgur.com/MxktqOB.png";
          return (
            <div
              key={index}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 will-change-[opacity] ${index === heroIndex ? 'opacity-100' : 'opacity-0'}`}
              style={{ backgroundImage: loadedImages.includes(index) ? `url("${img}")` : 'none' }}
            >
              {needsScrim && <div className="absolute inset-0 bg-black/25 pointer-events-none" />}
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/80 z-10 pointer-events-none"></div>
        <div className="relative z-20 text-center max-w-5xl px-4 flex flex-col items-center">
          <span
            style={{ textShadow: '0 2px 6px rgba(0,0,0,0.85)' }}
            className="text-white font-sans font-light tracking-[0.3em] uppercase mb-4 text-sm md:text-base animate-fade-in-down"
          >
            Estampas Vallenatas
          </span>
          <h1
            style={{ textShadow: '0 4px 14px rgba(0,0,0,0.88)' }}
            className="text-5xl md:text-7xl font-serif text-white mb-4 leading-[1.1]"
          >
            <span className="text-vallenato-mustard italic block text-3xl md:text-5xl mb-2">El Museo Digital del</span>
            <span className="text-vallenato-red">Folclor Vallenato</span>
          </h1>
          
          <TypewriterHeroText />
          
          <div
            style={{ transform: 'translate3d(0,0,0)' }}
            className="mt-6 md:mt-8 w-[95%] md:w-11/12 lg:max-w-5xl xl:max-w-6xl bg-black/35 backdrop-blur-xl border border-white/20 rounded-[2rem] shadow-2xl flex flex-col lg:flex-row group/cta p-1.5 md:p-2 mx-auto isolate"
          >
            <div className="lg:w-3/12 p-4 md:p-5 flex flex-col justify-center items-center lg:items-start text-center lg:text-left relative overflow-hidden bg-white/5 rounded-[1.5rem] border border-white/5 mb-1.5 lg:mb-0 lg:mr-1.5">
                <div className="absolute inset-0 bg-gradient-to-br from-vallenato-mustard/20 to-transparent opacity-0 group-hover/cta:opacity-100 transition-opacity duration-1000"></div>
                <div className="bg-white/10 p-1.5 rounded-full mb-2 border border-white/10 relative z-10 hidden lg:block">
                   <Sparkles size={16} className="text-vallenato-mustard" />
                </div>
                <h3 className="text-lg md:text-xl font-serif text-white font-bold mb-1.5 relative z-10 leading-tight">Empiece su recorrido <br className="hidden lg:block"/><span className="text-vallenato-mustard italic">histórico</span></h3>
                <p className="text-gray-300 text-[10px] font-light mb-3 relative z-10 leading-relaxed hidden lg:block">Descubra la esencia del folclor a través de nuestra colección de relatos y joyas musicales.</p>
                <button 
                  onClick={() => navigate('/la-memoria-del-acordeon')}
                  className="bg-vallenato-mustard text-vallenato-blue hover:bg-white px-4 py-2 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-all duration-300 shadow-[0_4px_20px_rgba(234,170,0,0.4)] hover:shadow-[0_4px_25px_rgba(255,255,255,0.6)] flex items-center gap-1.5 relative z-10 hover:scale-105 active:scale-95"
                >
                  Explorar Archivo <ArrowRight size={12} />
                </button>
            </div>

            <div className="lg:w-9/12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-1.5 md:gap-2">
                <div onClick={() => navigate('/relatos-legendarios')} className="bg-white/[0.06] p-3 rounded-[1.5rem] border border-white/10 hover:border-vallenato-mustard/40 hover:bg-vallenato-mustard/10 cursor-pointer transition-all duration-300 flex flex-col items-center text-center justify-center relative overflow-hidden group/card shadow-sm">
                   <BookOpen size={18} className="text-vallenato-mustard mb-1.5 group-hover/card:scale-110 transition-transform relative z-10" />
                   <h4 className="text-white font-serif font-bold text-[13px] md:text-[14px] mb-0.5 relative z-10 leading-tight group-hover/card:text-vallenato-mustard transition-colors">Relatos<br/>Legendarios</h4>
                   <p className="text-gray-400 text-[8px] hidden xl:block relative z-10 font-light leading-relaxed">Crónicas invaluables.</p>
                </div>
                <div onClick={() => navigate('/la-memoria-del-acordeon')} className="bg-white/[0.06] p-3 rounded-[1.5rem] border border-white/10 hover:border-vallenato-red/40 hover:bg-vallenato-red/10 cursor-pointer transition-all duration-300 flex flex-col items-center text-center justify-center relative overflow-hidden group/card shadow-sm">
                   <Headphones size={18} className="text-vallenato-red mb-1.5 group-hover/card:scale-110 transition-transform relative z-10" />
                   <h4 className="text-white font-serif font-bold text-[13px] md:text-[14px] mb-0.5 relative z-10 leading-tight group-hover/card:text-vallenato-red transition-colors">Audios<br/>Históricos</h4>
                   <p className="text-gray-400 text-[8px] hidden xl:block relative z-10 font-light leading-relaxed">Joyas del folclor.</p>
                </div>
                <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="bg-white/[0.06] p-3 rounded-[1.5rem] border border-white/10 hover:border-vallenato-red/50 hover:bg-vallenato-red/10 cursor-pointer transition-all duration-300 flex flex-col items-center text-center justify-center relative overflow-hidden group/card shadow-sm">
                   <Youtube size={18} className="text-white group-hover/card:text-vallenato-red mb-1.5 group-hover/card:scale-110 transition-all relative z-10" />
                   <h4 className="text-white font-serif font-bold text-[13px] md:text-[14px] mb-0.5 relative z-10 leading-tight group-hover/card:text-white transition-colors">Videoteca<br/>en YouTube</h4>
                   <p className="text-gray-400 text-[8px] hidden xl:flex items-center gap-1 relative z-10 font-light leading-relaxed">Canal oficial <ExternalLink size={8} /></p>
                </a>
                <div onClick={() => navigate('/acerca-del-autor')} className="bg-white/[0.06] p-3 rounded-[1.5rem] border border-white/10 hover:border-[#3b82f6]/40 hover:bg-[#3b82f6]/10 cursor-pointer transition-all duration-300 flex flex-col items-center text-center justify-center relative overflow-hidden group/card shadow-sm">
                   <User size={18} className="text-[#3b82f6] mb-1.5 group-hover/card:scale-110 transition-transform relative z-10" />
                   <h4 className="text-white font-serif font-bold text-[13px] md:text-[14px] mb-0.5 relative z-10 leading-tight group-hover/card:text-[#3b82f6] transition-colors">Acerca<br/>del Autor</h4>
                   <p className="text-gray-400 text-[8px] hidden xl:block relative z-10 font-light leading-relaxed">Álvaro González P.</p>
                </div>
                <div onClick={() => navigate('/el-viaje-del-vallenato')} className="col-span-2 md:col-span-1 lg:col-span-1 bg-white/[0.06] p-3 rounded-[1.5rem] border border-white/10 hover:border-[#10b981]/40 hover:bg-[#10b981]/10 cursor-pointer transition-all duration-300 flex flex-col items-center text-center justify-center relative overflow-hidden group/card shadow-sm">
                   <Globe size={18} className="text-[#10b981] mb-1.5 group-hover/card:scale-110 transition-transform relative z-10" />
                   <h4 className="text-white font-serif font-bold text-[13px] md:text-[14px] mb-0.5 relative z-10 leading-tight group-hover/card:text-[#10b981] transition-colors">El Viaje del<br/>Vallenato</h4>
                   <p className="text-gray-400 text-[8px] hidden xl:block relative z-10 font-light leading-relaxed">Alcance global.</p>
                </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative bg-vallenato-beige texture-acordeon overflow-hidden before:content-[''] before:absolute before:inset-0 before:bg-white/90 before:z-0">
         <div className="camino-line absolute left-6 md:left-12 lg:left-16 top-0 bottom-0 w-10 z-10"></div>
         
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, 5] }} animate={{ y: [0, -10, 0] }} transition={{ y: { duration: 4, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 ml-10 top-[15%] z-20 text-vallenato-mustard w-10 h-10 flex items-center justify-center">
            <AcordeonMinimal className="w-6 h-6" />
         </motion.div>
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, -5] }} animate={{ y: [0, 10, 0] }} transition={{ y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 -ml-10 top-[28%] z-20 text-vallenato-blue w-10 h-10 flex items-center justify-center">
            <GuacharacaMinimal className="w-6 h-6" />
         </motion.div>
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, 8] }} animate={{ y: [0, -8, 0] }} transition={{ y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 ml-8 top-[42%] z-20 text-vallenato-red w-10 h-10 flex items-center justify-center">
            <NotaMusicalMinimal className="w-6 h-6" />
         </motion.div>
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, -8] }} animate={{ y: [0, 12, 0] }} transition={{ y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 -ml-8 top-[55%] z-20 text-vallenato-mustard w-10 h-10 flex items-center justify-center">
            <CajaMinimal className="w-6 h-6" />
         </motion.div>
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, 5] }} animate={{ y: [0, -10, 0] }} transition={{ y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 ml-10 top-[70%] z-20 text-vallenato-blue w-10 h-10 flex items-center justify-center">
            <AcordeonMinimal className="w-6 h-6" />
         </motion.div>
         <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: [0.1, 0.8], scale: [0.8, 1], rotate: [0, -5] }} animate={{ y: [0, 10, 0] }} transition={{ y: { duration: 4.8, repeat: Infinity, ease: "easeInOut" } }} viewport={{ once: true, margin: "-10%" }} className="absolute left-6 md:left-12 lg:left-16 -ml-10 top-[85%] z-20 text-vallenato-red w-10 h-10 flex items-center justify-center">
            <NotaMusicalMinimal className="w-6 h-6" />
         </motion.div>

      <section className="pt-20 pb-12 relative z-10 pl-14 md:pl-20 lg:pl-28">
         <ScrollReveal>
         <div className="absolute left-6 md:left-12 lg:left-16 mt-6 w-10 h-10 flex items-center justify-center group cursor-default">
            <div className="absolute inset-0 bg-vallenato-blue rounded-full animate-ping opacity-30 group-hover:opacity-60 transition-opacity"></div>
            <div className="w-8 h-8 rounded-full bg-vallenato-blue text-white flex items-center justify-center shadow-[0_0_15px_rgba(0,51,102,0.5)] relative z-10 group-hover:scale-110 transition-transform duration-300"><Headphones size={14}/></div>
         </div>
         <div className="container mx-auto px-6">
             <div className="mb-12 flex flex-col items-start text-left relative">
                <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full mb-4 shadow-[0_4px_10px_rgba(0,51,102,0.1)] border border-vallenato-blue/10 text-vallenato-blue text-[11px] font-black uppercase tracking-widest relative overflow-hidden group">
                  <span className="w-1.5 h-1.5 rounded-full bg-vallenato-blue animate-pulse"></span>
                  Primera Parada
                  <div className="absolute inset-0 bg-vallenato-blue/5 translate-y-[100%] group-hover:translate-y-0 transition-transform"></div>
                </div>
                <h2 className="text-4xl md:text-5xl font-serif text-vallenato-blue mt-2 mb-2">La Memoria del Acordeón</h2>
                <p className="text-gray-500 italic font-serif text-lg md:text-xl">Joyas musicales que marcaron la historia de nuestro folclor.</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-12">
                {recentAudios.map((item) => {
                  const isActive = currentAudioId === item.id;
                  return (
                    <SpotlightCard
                      key={item.id}
                      onClick={() => onPlayAudio?.(item, recentAudios)}
                      className={`flex flex-col bg-white rounded-[2.5rem] overflow-hidden transition-all duration-500 border-2 ${
                        isActive
                          ? 'border-vallenato-red bg-vallenato-cream shadow-gold ring-2 ring-vallenato-mustard/40'
                          : 'border-white hover:border-vallenato-mustard shadow-museum hover:-translate-y-2'
                      } cursor-pointer`}
                    >
                      <div className="absolute inset-0 texture-caja opacity-30 pointer-events-none"></div>
                      <div className="h-28 bg-vallenato-blue/5 relative overflow-hidden flex items-center justify-center">
                         <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                         <Disc className={`text-vallenato-mustard/20 w-32 h-32 absolute -right-8 -top-8 transform rotate-12 transition-transform duration-1000 ${isActive && isPlaying ? 'animate-[spin_10s_linear_infinite]' : 'group-hover:rotate-45'}`} />
                         <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                           {item.numero && (
                             <div className="bg-vallenato-red text-white backdrop-blur-md px-2.5 py-1 rounded-full border border-vallenato-red/20 shadow-md">
                                <span className="text-[10px] font-black uppercase tracking-widest text-white">#{item.numero}</span>
                             </div>
                           )}
                           {isActive && isPlaying && (
                             <div className="bg-vallenato-mustard text-vallenato-blue px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md animate-fade-in">
                               <AudioEqualizer isPlaying={true} size="xs" color="bg-vallenato-blue" />
                               <span className="text-[8px] font-black uppercase tracking-wider">Sonando</span>
                             </div>
                           )}
                         </div>
                         <div className="absolute top-4 right-6 z-10 flex gap-2">
                            {(item.reproducciones || 0) > 0 && (
                              <div className="bg-vallenato-blue/10 backdrop-blur-md px-2 py-0.5 rounded-full border border-vallenato-blue/10 flex items-center gap-1">
                                <Headphones size={8} className="text-vallenato-blue" />
                                <span className="text-[7px] font-black text-vallenato-blue/60">{formatPlays(item.reproducciones)}</span>
                              </div>
                            )}
                            <div className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full border border-vallenato-mustard/20 shadow-sm">
                               <span className="text-[8px] font-black uppercase tracking-[0.1em] text-vallenato-blue/60">{item.fecha_publicacion}</span>
                            </div>
                         </div>
                         <div className={`p-4 rounded-full transition-all duration-500 shadow-2xl relative z-0 ${isActive && isPlaying ? 'bg-vallenato-red text-white scale-110 shadow-red-500/30' : 'bg-vallenato-blue text-white group-hover:bg-vallenato-red group-hover:scale-110'}`}>
                           {isActive && isPlaying ? (
                             <div className="flex flex-col items-center justify-center gap-1">
                               <Pause size={24} fill="currentColor"/>
                               <AudioEqualizer isPlaying={true} size="xs" color="bg-white" />
                             </div>
                           ) : (
                             <Play size={28} fill="currentColor" className="ml-1"/>
                           )}
                         </div>
                      </div>
                      <div className="p-8 flex flex-col flex-grow relative z-10">
                         <div className="flex items-start justify-between gap-3 mb-4">
                           <h4 className={`text-xl md:text-2xl font-serif font-bold leading-tight transition-colors line-clamp-2 ${isActive ? 'text-vallenato-red' : 'text-vallenato-blue group-hover:text-vallenato-red'}`}>{item.titulo}</h4>
                           {isActive && (
                             <div className="shrink-0 mt-1">
                               <AudioEqualizer isPlaying={isPlaying} size="sm" color="bg-vallenato-red" />
                             </div>
                           )}
                         </div>
                         <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-xl bg-vallenato-mustard/10 flex items-center justify-center text-vallenato-mustard"><User size={14} /></div>
                               <div className="flex flex-col"><span className="text-[8px] font-black uppercase tracking-widest text-gray-400">Autor</span><span className="text-[11px] font-bold text-vallenato-blue/80 uppercase tracking-wider truncate">{item.autor}</span></div>
                            </div>
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-xl bg-vallenato-red/10 flex items-center justify-center text-vallenato-red"><Mic2 size={14} /></div>
                               <div className="flex flex-col"><span className="text-[8px] font-black uppercase tracking-widest text-gray-400">Voz Principal</span><span className="text-[11px] font-bold text-vallenato-blue/80 uppercase tracking-wider truncate">{item.cantante}</span></div>
                            </div>
                         </div>
                         <div className="mt-auto pt-6 border-t border-gray-100">
                            <div className="flex items-center justify-between group/acordeon">
                               <div className="flex flex-col">
                                  <span className="text-[8px] uppercase font-black text-gray-400 tracking-[0.2em] mb-1.5">Maestro del Acordeón</span>
                                  <span className="text-sm md:text-base font-serif font-bold text-vallenato-blue leading-tight group-hover/acordeon:text-vallenato-red transition-colors">{item.acordeonero}</span>
                               </div>
                               <ListMusic size={20} className="text-vallenato-mustard/30 group-hover/acordeon:text-vallenato-mustard transition-colors" />
                            </div>
                         </div>
                      </div>
                    </SpotlightCard>
                  );
                })}
             </div>
             <div className="flex justify-start"><Button variant="outline" onClick={() => navigate('/la-memoria-del-acordeon')} className="group border-vallenato-mustard/30 hover:border-vallenato-mustard bg-white">Ver más audios <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></Button></div>
         </div>
         </ScrollReveal>
      </section>

      <section className="py-24 relative z-10 overflow-hidden pl-14 md:pl-20 lg:pl-28">
         <ScrollReveal direction="up" delay={0.1}>
         <div className="absolute left-6 md:left-12 lg:left-16 mt-6 w-10 h-10 flex items-center justify-center group cursor-default">
            <div className="absolute inset-0 bg-vallenato-red rounded-full animate-ping opacity-30 group-hover:opacity-60 transition-opacity"></div>
            <div className="w-8 h-8 rounded-full bg-vallenato-red text-white flex items-center justify-center shadow-[0_0_15px_rgba(200,16,46,0.5)] relative z-10 group-hover:scale-110 transition-transform duration-300"><BookOpen size={14}/></div>
         </div>
         <div className="container mx-auto px-6 relative">
             <div className="mb-16 flex flex-col items-start text-left">
                <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full mb-4 shadow-[0_4px_10px_rgba(200,16,46,0.1)] border border-vallenato-red/10 text-vallenato-red text-[11px] font-black uppercase tracking-widest relative overflow-hidden group">
                  <span className="w-1.5 h-1.5 rounded-full bg-vallenato-red animate-pulse"></span>
                  Segunda Parada
                  <div className="absolute inset-0 bg-vallenato-red/5 translate-y-[100%] group-hover:translate-y-0 transition-transform"></div>
                </div>
                <h2 className="text-4xl md:text-5xl font-serif text-vallenato-red font-bold mt-2 mb-2">Relatos Legendarios</h2>
                <p className="text-gray-500 italic font-serif text-lg md:text-xl">Crónicas, mitos y vivencias invaluables de los grandes juglares.</p>
                <div className="w-24 h-1 bg-vallenato-mustard mt-6"></div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12 max-w-6xl mx-auto">
                {recentRelatos.slice(0, 2).map((relato) => (
                  <SpotlightCard key={relato.id} onClick={() => navigate('/relatos-legendarios')} className="bg-white rounded-[2.5rem] overflow-hidden shadow-museum border border-vallenato-mustard/10 group cursor-pointer hover:shadow-gold transition-all duration-500 flex flex-col md:flex-row relative">
                    <div className="absolute inset-0 texture-guacharaca opacity-30 pointer-events-none"></div>
                    <div className="w-full md:w-[45%] flex-shrink-0 aspect-[3/4] relative overflow-hidden bg-vallenato-dark"><img src={relato.imagen} alt={relato.titulo} className="w-full h-full object-cover grayscale group-hover:scale-110 transition-transform duration-[2s] opacity-90" /><div className="absolute inset-0 bg-gradient-to-t from-vallenato-dark/80 via-transparent to-transparent"></div></div>
                    <div className="p-8 md:p-10 flex-grow flex flex-col justify-between relative z-10">
                       <div>
                         <h3 className="text-2xl md:text-3xl font-serif text-vallenato-blue font-bold leading-tight mb-4 group-hover:text-vallenato-red transition-colors">{relato.titulo}</h3>
                         <div className="w-10 h-0.5 bg-vallenato-mustard mb-6"></div>
                         <div className="relative mb-6 pl-6 py-4.5 pr-5 bg-vallenato-beige/20 border-l-4 border-vallenato-mustard rounded-r-[1.5rem] shadow-[inset_1px_1px_5px_rgba(234,170,0,0.05)] transition-all duration-500 group-hover:bg-vallenato-mustard/[0.08]">
                            <Quote className="absolute right-4 bottom-3 text-vallenato-mustard/10 pointer-events-none transform rotate-180 transition-transform duration-700 group-hover:scale-110 group-hover:text-vallenato-mustard/15" size={24} fill="currentColor" />
                            <p className="text-vallenato-blue font-serif italic text-[14px] md:text-[15px] leading-relaxed line-clamp-4 md:line-clamp-[6] relative z-10 font-medium">
                              {relato.subtitulo}
                            </p>
                         </div>
                       </div>
                       <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-3"><div className="bg-vallenato-blue/5 p-2 rounded-full text-vallenato-blue/40"><BookOpen size={16} /></div><span className="text-[9px] font-bold uppercase tracking-widest text-vallenato-blue/40">{relato.fecha}</span></div>
                          <button className="bg-vallenato-blue text-white p-3 rounded-2xl group-hover:bg-vallenato-red transition-all shadow-lg active:scale-95"><Play size={14} fill="currentColor" /></button>
                       </div>
                    </div>
                  </SpotlightCard>
                ))}
             </div>
             <div className="flex justify-start"><Button variant="outline" onClick={() => navigate('/relatos-legendarios')} className="group border-vallenato-mustard/30 hover:border-vallenato-mustard bg-white">Explorar todos los relatos <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></Button></div>
         </div>
         </ScrollReveal>
      </section>

      <section className="pt-16 pb-24 relative z-10 pl-14 md:pl-20 lg:pl-28">
         <ScrollReveal direction="up" delay={0.1}>
         <div className="absolute left-6 md:left-12 lg:left-16 mt-6 w-10 h-10 flex items-center justify-center group cursor-default">
            <div className="absolute inset-0 bg-vallenato-mustard rounded-full animate-ping opacity-30 group-hover:opacity-60 transition-opacity"></div>
            <div className="w-8 h-8 rounded-full bg-vallenato-mustard text-white flex items-center justify-center shadow-[0_0_15px_rgba(234,170,0,0.5)] relative z-10 group-hover:scale-110 transition-transform duration-300"><Video size={14}/></div>
         </div>
         <div className="container mx-auto px-6">
             <div className="mb-12 flex flex-col items-start text-left">
                <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full mb-4 shadow-[0_4px_10px_rgba(0,51,102,0.1)] border border-vallenato-blue/10 text-vallenato-blue text-[11px] font-black uppercase tracking-widest relative overflow-hidden group">
                  <span className="w-1.5 h-1.5 rounded-full bg-vallenato-blue animate-pulse"></span>
                  Última Parada
                  <div className="absolute inset-0 bg-vallenato-blue/5 translate-y-[100%] group-hover:translate-y-0 transition-transform"></div>
                </div>
                <h2 className="text-4xl md:text-5xl font-serif text-vallenato-blue mt-2 mb-2">Videoteca Histórica</h2>
                <p className="text-gray-500 italic font-serif text-lg md:text-xl">Parrandas inolvidables y momentos capturados en el tiempo.</p>
             </div>
             <div className="relative overflow-hidden bg-vallenato-dark rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-14 shadow-2xl border border-white/10 group/youtube">
                <div className="absolute inset-0 opacity-20 group-hover/youtube:opacity-30 transition-opacity duration-700 pointer-events-none">
                   <img
                     src="https://i.imgur.com/wIBYz82.jpeg"
                     referrerPolicy="no-referrer"
                     className="w-full h-full object-cover scale-105 group-hover/youtube:scale-110 transition-transform duration-[4s]"
                     alt="Canal oficial Estampas Vallenatas en YouTube"
                   />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-vallenato-dark via-vallenato-dark/95 to-vallenato-dark/70 pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-14">
                   <div className="w-28 h-28 md:w-44 md:h-44 rounded-full border-2 border-vallenato-mustard/40 overflow-hidden shadow-2xl flex-shrink-0 bg-vallenato-blue flex items-center justify-center group-hover/youtube:border-vallenato-red/60 transition-colors">
                      <img
                        src="https://i.imgur.com/wIBYz82.jpeg"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        alt="Estampas Vallenatas YouTube"
                      />
                   </div>
                   <div className="flex-grow text-center md:text-left">
                      <p className="inline-flex items-center gap-2 text-vallenato-mustard text-xs font-bold uppercase tracking-[0.2em] mb-3">
                        <Youtube size={16} className="text-vallenato-red shrink-0" />
                        <span>Archivo audiovisual oficial</span>
                      </p>
                      <h3 className="text-2xl md:text-4xl font-serif font-bold text-white mb-4 leading-tight text-balance">
                        Reviva parrandas en nuestro canal de YouTube
                      </h3>
                      <p className="text-gray-300 font-serif italic text-sm md:text-base leading-relaxed max-w-2xl mb-8 mx-auto md:mx-0">
                        Toda nuestra colección audiovisual y registros históricos se encuentran disponibles en nuestro canal oficial.
                      </p>
                      <a
                        href={YOUTUBE_CHANNEL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 bg-vallenato-red hover:bg-white text-white hover:text-vallenato-blue px-8 py-4 rounded-full font-bold uppercase text-xs tracking-[0.18em] transition-all duration-200 shadow-xl whitespace-nowrap group/btn"
                      >
                        <span>Explorar Videoteca en YouTube</span>
                        <ExternalLink size={16} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                      </a>
                   </div>
                </div>
             </div>
         </div>
         </ScrollReveal>
      </section>
      </div>
    </div>
  );
};

export default Home;
