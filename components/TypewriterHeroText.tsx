import React, { useState, useEffect } from 'react';

interface TypewriterHeroTextProps {
  loop?: boolean;
}

export const TypewriterHeroText: React.FC<TypewriterHeroTextProps> = ({ loop = false }) => {
  const line1Full = "Les desea una";
  const line2aFull = "Feliz Navidad";
  const line2bFull = "y un próspero año 2027";
  const line3Full = "lleno de música y memoria vallenata";

  const [phase, setPhase] = useState<'line1' | 'line2a' | 'line2b' | 'line3' | 'done'>('line1');
  const [line1Count, setLine1Count] = useState(0);
  const [line2aCount, setLine2aCount] = useState(0);
  const [line2bCount, setLine2bCount] = useState(0);
  const [line3Count, setLine3Count] = useState(0);

  // Secuencia de máquina de escribir por fases (sin intervalo de cursor que re-renderice React)
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    if (phase === 'line1') {
      if (line1Count < line1Full.length) {
        timeoutId = setTimeout(() => {
          setLine1Count((prev) => prev + 1);
        }, 58);
      } else {
        timeoutId = setTimeout(() => {
          setPhase('line2a');
        }, 280);
      }
    } else if (phase === 'line2a') {
      if (line2aCount < line2aFull.length) {
        timeoutId = setTimeout(() => {
          setLine2aCount((prev) => prev + 1);
        }, 75);
      } else {
        timeoutId = setTimeout(() => {
          setPhase('line2b');
        }, 260);
      }
    } else if (phase === 'line2b') {
      if (line2bCount < line2bFull.length) {
        timeoutId = setTimeout(() => {
          setLine2bCount((prev) => prev + 1);
        }, 62);
      } else {
        timeoutId = setTimeout(() => {
          setPhase('line3');
        }, 320);
      }
    } else if (phase === 'line3') {
      if (line3Count < line3Full.length) {
        timeoutId = setTimeout(() => {
          setLine3Count((prev) => prev + 1);
        }, 45);
      } else {
        timeoutId = setTimeout(() => {
          setPhase('done');
        }, 3000);
      }
    } else if (phase === 'done' && loop) {
      timeoutId = setTimeout(() => {
        setLine1Count(0);
        setLine2aCount(0);
        setLine2bCount(0);
        setLine3Count(0);
        setPhase('line1');
      }, 6000);
    }

    return () => clearTimeout(timeoutId);
  }, [phase, line1Count, line2aCount, line2bCount, line3Count, loop, line1Full.length, line2aFull.length, line2bFull.length, line3Full.length]);

  const renderLine2a = (count: number) => {
    if (count <= 0) return null;
    return <span>{line2aFull.slice(0, count)}</span>;
  };

  // Resalta "año 2027" usando exclusivamente propiedades compositor-only (transform + opacity)
  const renderLine2b = (count: number) => {
    if (count <= 0) return null;
    const slice = line2bFull.slice(0, count);
    const highlightStart = line2bFull.indexOf('año 2027');
    const prefix = slice.slice(0, highlightStart);
    const yearSlice = count > highlightStart ? slice.slice(highlightStart) : '';
    const isYearComplete = count >= line2bFull.length;

    return (
      <>
        <span className="text-transparent bg-clip-text bg-gradient-to-br from-amber-100 via-[#FFE066] to-[#EAAA00]">
          {prefix}
        </span>
        {yearSlice && (
          <span className="relative inline-block align-baseline ml-0.5 pr-1">
            {/* Resplandor radial nativo (sin filter: blur) */}
            {isYearComplete && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -inset-y-2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,244,196,0.42)_0%,rgba(234,170,0,0.16)_52%,transparent_76%)] champagne-halo-pulse"
              />
            )}
            <span className="relative inline-block text-[1.16em] font-black tracking-[0.01em] tabular-nums">
              {/* Capa base metálica champagne estática (cero repintado de máscara por cuadro) */}
              <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-[#FFF2B2] to-[#EAAA00]">
                {yearSlice}
              </span>
              {/* Capa superior luminosa animada únicamente por opacity */}
              {isYearComplete && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-[#FFF0A6] via-white to-[#FFF4BD] champagne-layer-sheen"
                >
                  {yearSlice}
                </span>
              )}
              {/* Destello sutil en movimiento acelerado por GPU adaptado al ancho exacto del texto */}
              {isYearComplete && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 bottom-0 overflow-hidden"
                >
                  <span className="block w-full h-full champagne-spark-glide">
                    <span className="block -ml-2 mt-0.5 w-3.5 h-3.5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,232,133,0.55)_42%,transparent_75%)]" />
                  </span>
                </span>
              )}
            </span>
          </span>
        )}
      </>
    );
  };

  return (
    <div
      style={{ transform: 'translate3d(0,0,0)' }}
      className="flex flex-col items-center justify-center my-6 md:my-8 animate-fade-in-up select-none"
    >
      {/* Línea 1: "Les desea una" */}
      <p className="min-h-[1.5rem] flex items-center justify-center text-gray-200 font-sans text-xs md:text-sm uppercase tracking-[0.3em] mb-2 font-medium">
        <span style={{ textShadow: '0 2px 6px rgba(0,0,0,0.85)' }}>{line1Full.slice(0, line1Count)}</span>
        {phase === 'line1' && (
          <span className="inline-block ml-1 w-1.5 h-3.5 bg-vallenato-mustard rounded-xs typewriter-cursor" />
        )}
      </p>

      {/* Bloque central con resplandor radial nativo (sin blur-3xl que castiga Safari en iPhone) */}
      <div className="relative group flex flex-col items-center justify-center my-1 md:my-2 w-full">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-8 -inset-y-6 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(234,170,0,0.34)_0%,rgba(234,170,0,0.12)_45%,transparent_72%)] transition-opacity duration-700 ${
            line2aCount > 0 ? 'opacity-100 hero-glow-pulse' : 'opacity-0'
          }`}
        />

        {/* Línea 2a: "Feliz Navidad" */}
        <div className="relative min-h-[2.4rem] sm:min-h-[3rem] md:min-h-[3.8rem] flex items-center justify-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-none px-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-[#FFD700] to-[#EAAA00]">
            {renderLine2a(line2aCount)}
          </span>
          {phase === 'line2a' && (
            <span className="inline-block ml-1 md:ml-1.5 w-1 md:w-1.5 h-6 sm:h-7 md:h-10 bg-gradient-to-b from-[#FFD700] to-[#EAAA00] rounded-sm align-middle typewriter-cursor" />
          )}
        </div>

        {/* Línea 2b: "y un próspero año 2027" */}
        <div className="relative min-h-[2.2rem] sm:min-h-[2.6rem] md:min-h-[3.3rem] flex flex-wrap items-baseline justify-center text-xl sm:text-2xl md:text-3xl lg:text-4xl font-serif font-extrabold tracking-tight leading-tight px-4 mt-1 sm:mt-1.5 md:mt-2">
          <span>{renderLine2b(line2bCount)}</span>
          {phase === 'line2b' && (
            <span className="inline-block ml-1 md:ml-1.5 w-1 md:w-1.5 h-4 sm:h-5 md:h-7 bg-gradient-to-b from-[#FFD700] to-[#EAAA00] rounded-sm align-middle typewriter-cursor" />
          )}
        </div>
      </div>

      {/* Línea 3: "lleno de música y memoria vallenata" */}
      <p
        style={{ textShadow: '0 2px 6px rgba(0,0,0,0.85)' }}
        className="min-h-[2.5rem] md:min-h-[3.5rem] flex items-center justify-center text-center px-4 text-vallenato-mustard font-calligraphy text-2xl md:text-4xl mt-3 md:mt-4"
      >
        <span>{line3Full.slice(0, line3Count)}</span>
        {phase === 'line3' && (
          <span className="inline-block ml-1.5 w-1 h-6 md:h-8 bg-vallenato-mustard/90 rounded-xs typewriter-cursor" />
        )}
      </p>

      <style>{`
        .typewriter-cursor {
          animation: typewriter-blink 0.9s steps(2, start) infinite;
        }
        @keyframes typewriter-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        .hero-glow-pulse {
          animation: hero-glow-opacity 4.2s ease-in-out infinite;
          will-change: opacity;
        }
        @keyframes hero-glow-opacity {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        .champagne-halo-pulse {
          animation: champagne-halo 3.6s ease-in-out infinite;
          will-change: opacity;
        }
        @keyframes champagne-halo {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.95; }
        }
        .champagne-layer-sheen {
          animation: champagne-sheen 3.6s ease-in-out infinite;
          will-change: opacity;
        }
        @keyframes champagne-sheen {
          0%, 20% { opacity: 0; }
          48% { opacity: 0.9; }
          76%, 100% { opacity: 0; }
        }
        .champagne-spark-glide {
          animation: champagne-spark 3.6s ease-in-out infinite;
          will-change: transform, opacity;
        }
        @keyframes champagne-spark {
          0%, 15% {
            opacity: 0;
            transform: translate3d(0%, 3px, 0);
          }
          38% {
            opacity: 0.95;
            transform: translate3d(34%, -2px, 0);
          }
          65% {
            opacity: 0.85;
            transform: translate3d(76%, 0px, 0);
          }
          82%, 100% {
            opacity: 0;
            transform: translate3d(100%, 3px, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .typewriter-cursor,
          .hero-glow-pulse,
          .champagne-halo-pulse,
          .champagne-layer-sheen,
          .champagne-spark-glide {
            animation: none;
          }
          .champagne-layer-sheen,
          .champagne-spark-glide {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default TypewriterHeroText;
