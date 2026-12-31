import React, { useEffect, useId, useRef } from 'react';

interface ChristmasAtmosphereProps {
  enabled: boolean;
}

type FlakeKind = 'soft' | 'crystal' | 'gold';

interface Snowflake {
  anchorX: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  driftX: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  depth: number;
  kind: FlakeKind;
  curveHarmonic: number;
}

interface FlakeSprites {
  soft: HTMLCanvasElement;
  crystal: HTMLCanvasElement;
  gold: HTMLCanvasElement;
}

function getTargetCount(width: number): number {
  if (width < 768) return 32;
  if (width < 1200) return 50;
  return 68;
}

function buildSprites(): FlakeSprites {
  // 1. Copo suave blanco con sutil halo azul pizarra (visible en beige claro y fondos oscuros)
  const softSize = 64;
  const soft = document.createElement('canvas');
  soft.width = softSize;
  soft.height = softSize;
  const sCtx = soft.getContext('2d');
  if (sCtx) {
    const c = softSize / 2;
    const g = sCtx.createRadialGradient(c, c, c * 0.08, c, c, c * 0.92);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    g.addColorStop(0.45, 'rgba(250, 252, 255, 0.8)');
    g.addColorStop(0.68, 'rgba(0, 51, 102, 0.14)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = g;
    sCtx.beginPath();
    sCtx.arc(c, c, c * 0.92, 0, Math.PI * 2);
    sCtx.fill();
  }

  // 2. Copo cristalino clásico de 6 puntas pre-renderizado una sola vez
  const crystalSize = 64;
  const crystal = document.createElement('canvas');
  crystal.width = crystalSize;
  crystal.height = crystalSize;
  const cCtx = crystal.getContext('2d');
  if (cCtx) {
    const c = crystalSize / 2;
    const r = c * 0.78;
    cCtx.save();
    cCtx.translate(c, c);
    cCtx.lineCap = 'round';

    // Sutil halo posterior para legibilidad sobre fondo beige
    cCtx.strokeStyle = 'rgba(0, 51, 102, 0.24)';
    cCtx.lineWidth = 4.6;
    for (let i = 0; i < 6; i++) {
      cCtx.rotate(Math.PI / 3);
      cCtx.beginPath();
      cCtx.moveTo(0, 0);
      cCtx.lineTo(0, -r);
      cCtx.stroke();
    }

    // Brazos principales blancos y ramificaciones delicadas
    cCtx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
    cCtx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      cCtx.rotate(Math.PI / 3);
      cCtx.beginPath();
      cCtx.moveTo(0, 0);
      cCtx.lineTo(0, -r);
      const b1 = -r * 0.52;
      const b2 = -r * 0.76;
      cCtx.moveTo(0, b1);
      cCtx.lineTo(-r * 0.25, b1 - r * 0.2);
      cCtx.moveTo(0, b1);
      cCtx.lineTo(r * 0.25, b1 - r * 0.2);
      cCtx.moveTo(0, b2);
      cCtx.lineTo(-r * 0.16, b2 - r * 0.14);
      cCtx.moveTo(0, b2);
      cCtx.lineTo(r * 0.16, b2 - r * 0.14);
      cCtx.stroke();
    }

    cCtx.fillStyle = 'rgba(255, 255, 255, 1)';
    cCtx.beginPath();
    cCtx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  // 3. Partícula sutil de polvo dorado champagne
  const goldSize = 48;
  const gold = document.createElement('canvas');
  gold.width = goldSize;
  gold.height = goldSize;
  const gCtx = gold.getContext('2d');
  if (gCtx) {
    const c = goldSize / 2;
    const g = gCtx.createRadialGradient(c, c, 0, c, c, c * 0.9);
    g.addColorStop(0, 'rgba(255, 244, 184, 1)');
    g.addColorStop(0.38, 'rgba(234, 170, 0, 0.65)');
    g.addColorStop(1, 'rgba(234, 170, 0, 0)');
    gCtx.fillStyle = g;
    gCtx.beginPath();
    gCtx.arc(c, c, c * 0.9, 0, Math.PI * 2);
    gCtx.fill();
  }

  return { soft, crystal, gold };
}

function createFlake(width: number, height: number, spawnAtTop = false): Snowflake {
  const depth = 0.45 + Math.random() * 0.55;
  const roll = Math.random();
  const kind: FlakeKind = roll < 0.56 ? 'soft' : roll < 0.89 ? 'crystal' : 'gold';

  const baseRadius =
    kind === 'crystal'
      ? 5.2 + Math.random() * 4.4
      : kind === 'gold'
      ? 3.2 + Math.random() * 3.0
      : 3.4 + Math.random() * 4.6;

  return {
    anchorX: Math.random() * width,
    y: spawnAtTop ? -24 - Math.random() * 90 : Math.random() * height,
    radius: baseRadius * (0.65 + depth * 0.5),
    speedY: (18 + Math.random() * 22) * (0.6 + depth * 0.65),
    swayAmp: (20 + Math.random() * 44) * (0.65 + depth * 0.55),
    swayFreq: 0.48 + Math.random() * 0.55,
    swayPhase: Math.random() * Math.PI * 2,
    driftX: (Math.random() - 0.45) * 14 * depth,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.85,
    opacity:
      kind === 'gold'
        ? 0.42 + Math.random() * 0.38
        : (0.5 + Math.random() * 0.42) * (0.65 + depth * 0.35),
    depth,
    kind,
    curveHarmonic: 0.35 + Math.random() * 0.35,
  };
}

const ChristmasAtmosphere: React.FC<ChristmasAtmosphereProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const spritesRef = useRef<FlakeSprites | null>(null);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    if (!spritesRef.current) {
      spritesRef.current = buildSprites();
    }
    const sprites = spritesRef.current;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastResizeWidth = width;
    let lastResizeHeight = height;

    const applyCanvasSize = (nextW: number, nextH: number) => {
      width = nextW;
      height = nextH;
      const isMobile = width < 768;
      // Limitar DPR a 1.5 en móvil para reducir drásticamente el consumo GPU en pantallas Retina 3x
      const dpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 1.5)
        : Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = getTargetCount(width);
      const list = flakesRef.current;
      if (list.length < target) {
        for (let i = list.length; i < target; i++) {
          list.push(createFlake(width, height, false));
        }
      } else if (list.length > target) {
        list.length = target;
      }
      for (const f of list) {
        if (f.anchorX > width + 80) {
          f.anchorX = Math.random() * width;
        }
      }
    };

    applyCanvasSize(width, height);

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignorar micro-cambios verticales provocados por la barra dinámica de Safari en iPhone
      if (nextW === lastResizeWidth && Math.abs(nextH - lastResizeHeight) < 120) {
        return;
      }
      lastResizeWidth = nextW;
      lastResizeHeight = nextH;
      applyCanvasSize(nextW, nextH);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    if (!enabled) {
      ctx.clearRect(0, 0, width, height);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const globalBreeze = Math.sin(elapsed * 0.28) * 18;
      const list = flakesRef.current;

      for (let i = 0; i < list.length; i++) {
        const f = list[i];

        f.y += f.speedY * dt;
        f.anchorX += f.driftX * dt;
        f.rotation += f.rotSpeed * dt;

        // Trayectoria curva compuesta (onda principal + armónico suave)
        const angle = elapsed * f.swayFreq + f.swayPhase;
        const curveOffset =
          Math.sin(angle) * f.swayAmp +
          Math.sin(angle * 1.9 + f.curveHarmonic * 4) * (f.swayAmp * 0.26) +
          globalBreeze * f.depth;

        let x = f.anchorX + curveOffset;

        if (f.anchorX < -90) f.anchorX = width + 70;
        else if (f.anchorX > width + 90) f.anchorX = -70;
        if (x < -30) x += width + 60;
        else if (x > width + 30) x -= width + 60;

        if (f.y > height + 28) {
          list[i] = createFlake(width, height, true);
          continue;
        }

        const size = f.radius * 2;
        ctx.globalAlpha = f.opacity;

        if (f.kind === 'crystal') {
          const cos = Math.cos(f.rotation);
          const sin = Math.sin(f.rotation);
          ctx.save();
          ctx.transform(cos, sin, -sin, cos, x, f.y);
          ctx.drawImage(sprites.crystal, -f.radius, -f.radius, size, size);
          ctx.restore();
        } else if (f.kind === 'gold') {
          ctx.drawImage(sprites.gold, x - f.radius, f.y - f.radius, size, size);
        } else {
          ctx.drawImage(sprites.soft, x - f.radius, f.y - f.radius, size, size);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (rafId === null && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled]);

  return (
    <>
      {/* Capa global de nieve curva aislada en su propio plano GPU (sprites drawImage) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(0,0,0)', contain: 'strict' }}
        className={`fixed inset-0 z-[60] pointer-events-none will-change-transform transition-opacity duration-500 ${
          enabled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Dunas de nieve naturales de 3 capas con relieve bajo en el centro, más alto en laterales y bruma nevada en movimiento */}
      <div
        aria-hidden="true"
        style={{ transform: 'translate3d(0,0,0)', contain: 'layout style' }}
        className="fixed bottom-0 left-0 right-0 z-[62] pointer-events-none select-none overflow-hidden will-change-transform"
      >
        <div className="relative w-full h-[46px] sm:h-[62px] md:h-[78px]">
          {/* Capa 0: Bruma nevada sutil (spindrift) deslizándose suavemente con la brisa sobre las crestas */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[6px] sm:bottom-[10px] h-[34px] sm:h-[48px] overflow-hidden">
            <div
              className={`absolute bottom-0 left-0 flex w-[200%] h-full ${
                enabled ? 'snow-mist-drift-slow' : ''
              }`}
              style={{ opacity: enabled ? 0.85 : 0.35 }}
            >
              <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-1/2 h-full" fill="none">
                <defs>
                  <radialGradient id={`mist-a-${uid}`} cx="50%" cy="70%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                    <stop offset="55%" stopColor="#EAF2FB" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="180" cy="30" rx="220" ry="18" fill={`url(#mist-a-${uid})`} />
                <ellipse cx="560" cy="36" rx="190" ry="14" fill={`url(#mist-a-${uid})`} />
                <ellipse cx="960" cy="31" rx="250" ry="17" fill={`url(#mist-a-${uid})`} />
                <ellipse cx="1310" cy="28" rx="180" ry="19" fill={`url(#mist-a-${uid})`} />
              </svg>
              <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-1/2 h-full" fill="none">
                <defs>
                  <radialGradient id={`mist-a2-${uid}`} cx="50%" cy="70%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
                    <stop offset="55%" stopColor="#EAF2FB" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="180" cy="30" rx="220" ry="18" fill={`url(#mist-a2-${uid})`} />
                <ellipse cx="560" cy="36" rx="190" ry="14" fill={`url(#mist-a2-${uid})`} />
                <ellipse cx="960" cy="31" rx="250" ry="17" fill={`url(#mist-a2-${uid})`} />
                <ellipse cx="1310" cy="28" rx="180" ry="19" fill={`url(#mist-a2-${uid})`} />
              </svg>
            </div>
          </div>

          {/* Capa 1 (lejana): Duna trasera translúcida frío-azulada que respira muy lento */}
          <div
            className={`absolute bottom-0 -left-[4%] w-[108%] h-full origin-bottom ${
              enabled ? 'snow-dune-sway-far' : ''
            }`}
          >
            <svg
              viewBox="0 0 1440 84"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
            >
              <defs>
                <linearGradient id={`dune-far-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F2F7FC" stopOpacity="0.92" />
                  <stop offset="52%" stopColor="#D7E3F1" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#C4D5E8" stopOpacity="0.72" />
                </linearGradient>
                <linearGradient id={`dune-far-glow-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  <stop offset="26%" stopColor="#E6EFF8" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.18" />
                  <stop offset="76%" stopColor="#FFE885" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.6" />
                </linearGradient>
              </defs>
              {/* Silueta orgánica: más alta hacia izquierda/derecha, valle suave en el centro */}
              <path
                d="M0,18 C58,10 128,16 196,34 C252,48 312,44 378,54 C458,66 540,68 640,70 C745,72 848,66 942,58 C1022,51 1088,56 1154,38 C1226,18 1298,4 1372,16 C1404,21 1425,25 1440,22 L1440,86 L0,86 Z"
                fill={`url(#dune-far-${uid})`}
              />
              {/* Suave filo de luz en crestas lejanas */}
              <path
                d="M0,18 C58,10 128,16 196,34 C252,48 312,44 378,54 C458,66 540,68 640,70 C745,72 848,66 942,58 C1022,51 1088,56 1154,38 C1226,18 1298,4 1372,16 C1404,21 1425,25 1440,22"
                stroke={`url(#dune-far-glow-${uid})`}
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          {/* Capa 2 (intermedia): Dunas esculpidas con sombreado lateral tipo nieve compactada por el viento */}
          <div
            className={`absolute bottom-0 -left-[3%] w-[106%] h-full origin-bottom ${
              enabled ? 'snow-dune-sway-mid' : ''
            }`}
          >
            <svg
              viewBox="0 0 1440 84"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
            >
              <defs>
                <linearGradient id={`dune-mid-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                  <stop offset="48%" stopColor="#ECF2F9" stopOpacity="0.94" />
                  <stop offset="100%" stopColor="#D3DFEE" stopOpacity="0.92" />
                </linearGradient>
                <linearGradient id={`dune-mid-shadow-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#BACDE3" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#DCE7F3" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`dune-mid-shadow-r-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#B8CBE0" stopOpacity="0.42" />
                  <stop offset="65%" stopColor="#DCE7F3" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,34 C46,24 98,28 152,40 C222,56 296,42 368,58 C432,72 528,74 624,74 C716,74 794,76 892,70 C978,64 1044,44 1118,48 C1188,52 1244,24 1312,26 C1372,28 1412,38 1440,32 L1440,86 L0,86 Z"
                fill={`url(#dune-mid-${uid})`}
              />
              {/* Bolsillos internos de sombra para dar volumen 3D natural */}
              <path
                d="M72,30 C128,38 174,56 248,66 C192,78 92,84 0,84 L0,36 C28,28 52,27 72,30 Z"
                fill={`url(#dune-mid-shadow-l-${uid})`}
              />
              <path
                d="M1268,31 C1214,42 1172,58 1098,69 C1176,80 1308,84 1440,84 L1440,32 C1382,36 1326,22 1268,31 Z"
                fill={`url(#dune-mid-shadow-r-${uid})`}
              />
            </svg>
          </div>

          {/* Capa 3 (bruma rápida de crestas): Velos finos de nieve soplada delante de las dunas medias */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28px] sm:h-[40px] overflow-hidden">
            <div
              className={`absolute bottom-0 left-0 flex w-[200%] h-full ${
                enabled ? 'snow-mist-drift-fast' : ''
              }`}
              style={{ opacity: enabled ? 0.65 : 0.2 }}
            >
              <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-1/2 h-full" fill="none">
                <defs>
                  <radialGradient id={`mist-b-${uid}`} cx="50%" cy="65%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#F5F9FE" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="260" cy="24" rx="200" ry="12" fill={`url(#mist-b-${uid})`} />
                <ellipse cx="760" cy="30" rx="230" ry="10" fill={`url(#mist-b-${uid})`} />
                <ellipse cx="1220" cy="22" rx="190" ry="13" fill={`url(#mist-b-${uid})`} />
              </svg>
              <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-1/2 h-full" fill="none">
                <defs>
                  <radialGradient id={`mist-b2-${uid}`} cx="50%" cy="65%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#F5F9FE" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="260" cy="24" rx="200" ry="12" fill={`url(#mist-b2-${uid})`} />
                <ellipse cx="760" cy="30" rx="230" ry="10" fill={`url(#mist-b2-${uid})`} />
                <ellipse cx="1220" cy="22" rx="190" ry="13" fill={`url(#mist-b2-${uid})`} />
              </svg>
            </div>
          </div>

          {/* Capa 4 (frontal protagonista): Montañitas esponjosas laterales, valle delicado central y toque dorado sutil */}
          <div className="absolute bottom-0 left-0 w-full h-full">
            <svg
              viewBox="0 0 1440 84"
              preserveAspectRatio="none"
              className="w-full h-full block"
              fill="none"
            >
              <defs>
                <linearGradient id={`dune-front-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="58%" stopColor="#F7FAFD" stopOpacity="0.99" />
                  <stop offset="100%" stopColor="#E6EEF7" stopOpacity="1" />
                </linearGradient>
                <radialGradient id={`mound-hl-l-${uid}`} cx="38%" cy="18%" r="72%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="68%" stopColor="#F3F7FC" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#D7E3F0" stopOpacity="0.5" />
                </radialGradient>
                <radialGradient id={`mound-hl-r-${uid}`} cx="62%" cy="18%" r="74%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="66%" stopColor="#F2F6FB" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#D4E1EF" stopOpacity="0.55" />
                </radialGradient>
                <linearGradient id={`crest-gold-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFE885" stopOpacity="0.08" />
                  <stop offset="35%" stopColor="#FFE885" stopOpacity="0.62" />
                  <stop offset="75%" stopColor="#EAAA00" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#EAAA00" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`crest-gold-r-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#EAAA00" stopOpacity="0" />
                  <stop offset="30%" stopColor="#EAAA00" stopOpacity="0.34" />
                  <stop offset="68%" stopColor="#FFE885" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#FFE885" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Base continua muy baja en el centro que se eleva orgánicamente hacia ambos extremos */}
              <path
                d="M0,48 C62,38 118,52 178,50 C252,48 312,68 410,74 C515,80 622,78 728,77 C836,76 944,80 1046,72 C1138,65 1198,46 1272,49 C1336,52 1388,36 1440,42 L1440,86 L0,86 Z"
                fill={`url(#dune-front-${uid})`}
              />

              {/* Montículo esculpido izquierdo con volumen propio */}
              <path
                d="M0,36 C36,26 84,30 124,48 C154,62 184,56 226,64 C268,72 308,82 356,86 L0,86 Z"
                fill={`url(#mound-hl-l-${uid})`}
              />
              <path
                d="M0,36 C36,26 84,30 124,48 C154,62 184,56 226,64"
                stroke={`url(#crest-gold-l-${uid})`}
                strokeWidth="1.35"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />

              {/* Montículo esculpido derecho asimétrico */}
              <path
                d="M1440,30 C1394,24 1344,32 1304,50 C1270,64 1234,54 1192,66 C1152,77 1114,82 1068,86 L1440,86 Z"
                fill={`url(#mound-hl-r-${uid})`}
              />
              <path
                d="M1192,66 C1234,54 1270,64 1304,50 C1344,32 1394,24 1440,30"
                stroke={`url(#crest-gold-r-${uid})`}
                strokeWidth="1.35"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            </svg>

            {/* Micro-destellos estáticos tipo escarcha dorada sobre las laderas laterales */}
            <span className="absolute left-[4.5%] top-[44%] w-1.5 h-1.5 rounded-full bg-[#FFE885]/80 shadow-[0_0_7px_rgba(234,170,0,0.65)]" />
            <span className="hidden sm:block absolute left-[12%] top-[62%] w-1 h-1 rounded-full bg-white/95" />
            <span className="hidden sm:block absolute left-[17%] top-[74%] w-1 h-1 rounded-full bg-[#EAAA00]/65" />
            <span className="hidden sm:block absolute right-[16%] top-[72%] w-1 h-1 rounded-full bg-white/95" />
            <span className="hidden sm:block absolute right-[10.5%] top-[56%] w-1 h-1 rounded-full bg-[#EAAA00]/65" />
            <span className="absolute right-[4%] top-[38%] w-1.5 h-1.5 rounded-full bg-[#FFE885]/85 shadow-[0_0_7px_rgba(234,170,0,0.7)]" />
          </div>
        </div>

        {/* Relleno de seguridad inferior para barras de gestos en móviles */}
        <div
          className="w-full bg-[#E6EEF7]"
          style={{ height: 'env(safe-area-inset-bottom, 0px)' }}
        />

        <style>{`
          .snow-dune-sway-far {
            animation: snow-sway-far 26s ease-in-out infinite;
            will-change: transform;
          }
          .snow-dune-sway-mid {
            animation: snow-sway-mid 19s ease-in-out infinite;
            will-change: transform;
          }
          .snow-mist-drift-slow {
            animation: snow-mist-slide 34s linear infinite;
            will-change: transform;
          }
          .snow-mist-drift-fast {
            animation: snow-mist-slide 21s linear infinite;
            will-change: transform;
          }
          @keyframes snow-sway-far {
            0%, 100% { transform: translate3d(-1.4%, 1px, 0) scaleY(1); }
            50% { transform: translate3d(1.4%, -2px, 0) scaleY(1.045); }
          }
          @keyframes snow-sway-mid {
            0%, 100% { transform: translate3d(1.2%, 0px, 0) scaleY(1.02); }
            50% { transform: translate3d(-1.2%, -2px, 0) scaleY(0.97); }
          }
          @keyframes snow-mist-slide {
            0% { transform: translate3d(-50%, 0, 0); }
            100% { transform: translate3d(0%, 0, 0); }
          }
          @media (prefers-reduced-motion: reduce) {
            .snow-dune-sway-far,
            .snow-dune-sway-mid,
            .snow-mist-drift-slow,
            .snow-mist-drift-fast {
              animation: none;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default ChristmasAtmosphere;
