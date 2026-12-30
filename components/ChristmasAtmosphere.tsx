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

function getTargetCount(width: number): number {
  if (width < 768) return 34;
  if (width < 1200) return 52;
  return 70;
}

function createFlake(width: number, height: number, spawnAtTop = false): Snowflake {
  const depth = 0.45 + Math.random() * 0.55; // 0.45 lejano -> 1.0 cercano
  const roll = Math.random();
  const kind: FlakeKind = roll < 0.56 ? 'soft' : roll < 0.89 ? 'crystal' : 'gold';

  const baseRadius =
    kind === 'crystal'
      ? 2.6 + Math.random() * 2.8
      : kind === 'gold'
      ? 1.1 + Math.random() * 1.4
      : 1.5 + Math.random() * 2.6;

  return {
    anchorX: Math.random() * width,
    y: spawnAtTop ? -20 - Math.random() * 90 : Math.random() * height,
    radius: baseRadius * (0.65 + depth * 0.55),
    speedY: (18 + Math.random() * 22) * (0.6 + depth * 0.65),
    swayAmp: (20 + Math.random() * 44) * (0.65 + depth * 0.55),
    swayFreq: 0.48 + Math.random() * 0.55,
    swayPhase: Math.random() * Math.PI * 2,
    driftX: (Math.random() - 0.45) * 14 * depth,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.85,
    opacity:
      kind === 'gold'
        ? 0.35 + Math.random() * 0.4
        : (0.48 + Math.random() * 0.42) * (0.65 + depth * 0.35),
    depth,
    kind,
    curveHarmonic: 0.35 + Math.random() * 0.35,
  };
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = 'round';

  // Sutil halo azul pizarra para que los copos blancos destaquen también sobre el fondo beige claro
  ctx.strokeStyle = `rgba(0, 51, 102, ${(opacity * 0.22).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.5, radius * 0.42);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius * 1.15);
    ctx.stroke();
  }

  // Brazos principales en blanco clásico con ramificaciones delicadas
  ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.96, opacity + 0.1).toFixed(3)})`;
  ctx.lineWidth = Math.max(0.95, radius * 0.22);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius * 1.15);
    // Ramas pequeñas
    const b1 = -radius * 0.56;
    const b2 = -radius * 0.84;
    ctx.moveTo(0, b1);
    ctx.lineTo(-radius * 0.28, b1 - radius * 0.22);
    ctx.moveTo(0, b1);
    ctx.lineTo(radius * 0.28, b1 - radius * 0.22);
    ctx.moveTo(0, b2);
    ctx.lineTo(-radius * 0.18, b2 - radius * 0.16);
    ctx.moveTo(0, b2);
    ctx.lineTo(radius * 0.18, b2 - radius * 0.16);
    ctx.stroke();
  }

  // Centro luminoso
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, opacity + 0.12).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.8, radius * 0.18), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSoftFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opacity: number
) {
  // Contorno externo difuminado ultra sutil para visibilidad en lienzos claros y oscuros
  const outer = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius * 1.65);
  outer.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, opacity + 0.12).toFixed(3)})`);
  outer.addColorStop(0.55, `rgba(248, 251, 255, ${(opacity * 0.72).toFixed(3)})`);
  outer.addColorStop(0.78, `rgba(0, 51, 102, ${(opacity * 0.11).toFixed(3)})`);
  outer.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.65, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoldMote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opacity: number
) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.1);
  grad.addColorStop(0, `rgba(255, 240, 165, ${opacity.toFixed(3)})`);
  grad.addColorStop(0.45, `rgba(234, 170, 0, ${(opacity * 0.6).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(234, 170, 0, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();
}

const ChristmasAtmosphere: React.FC<ChristmasAtmosphereProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      // Re-distribuir copos que queden muy fuera tras rotar o achicar pantalla
      for (const f of list) {
        if (f.anchorX > width + 80) {
          f.anchorX = Math.random() * width;
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (!enabled) {
      ctx.clearRect(0, 0, width, height);
      return () => {
        window.removeEventListener('resize', resize);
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

      // Brisa curva suave compartida para dar cohesión natural a la nevada
      const globalBreeze = Math.sin(elapsed * 0.28) * 18;
      const list = flakesRef.current;

      for (let i = 0; i < list.length; i++) {
        const f = list[i];

        f.y += f.speedY * dt;
        f.anchorX += f.driftX * dt;
        f.rotation += f.rotSpeed * dt;

        // Trayectoria curva compuesta (onda principal + armónico suave para evitar líneas rectas)
        const angle = elapsed * f.swayFreq + f.swayPhase;
        const curveOffset =
          Math.sin(angle) * f.swayAmp +
          Math.sin(angle * 1.9 + f.curveHarmonic * 4) * (f.swayAmp * 0.26) +
          globalBreeze * f.depth;

        let x = f.anchorX + curveOffset;

        // Envolver suavemente en los laterales
        if (f.anchorX < -90) f.anchorX = width + 70;
        else if (f.anchorX > width + 90) f.anchorX = -70;
        if (x < -30) x += width + 60;
        else if (x > width + 30) x -= width + 60;

        // Reciclar por la parte superior cuando alcance las montañitas inferiores
        if (f.y > height + 24) {
          const recycled = createFlake(width, height, true);
          list[i] = recycled;
          continue;
        }

        if (f.kind === 'crystal') {
          drawCrystalFlake(ctx, x, f.y, f.radius, f.rotation, f.opacity);
        } else if (f.kind === 'gold') {
          drawGoldMote(ctx, x, f.y, f.radius, f.opacity);
        } else {
          drawSoftFlake(ctx, x, f.y, f.radius, f.opacity);
        }
      }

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
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  return (
    <>
      {/* Capa global de nieve curva (ignora clics y se desvanece suavemente al pausar) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] pointer-events-none transition-opacity duration-500 ${
          enabled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Montañitas de nieve fijas en la parte inferior con delicado filo dorado (siempre detrás del reproductor z-[90]) */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 z-[62] pointer-events-none select-none overflow-hidden"
      >
        <div className="relative w-full h-[28px] sm:h-[36px] md:h-[46px]">
          <svg
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
            className="w-full h-full block drop-shadow-[0_-3px_10px_rgba(0,51,102,0.12)]"
            fill="none"
          >
            <defs>
              <linearGradient id={`snow-back-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#EFF4FA" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#DCE6F2" stopOpacity="0.72" />
              </linearGradient>
              <linearGradient id={`snow-front-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                <stop offset="72%" stopColor="#F8FAFC" stopOpacity="0.97" />
                <stop offset="100%" stopColor="#EEF2F7" stopOpacity="0.98" />
              </linearGradient>
              <linearGradient id={`snow-gold-crest-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#EAAA00" stopOpacity="0.18" />
                <stop offset="22%" stopColor="#FFE885" stopOpacity="0.62" />
                <stop offset="50%" stopColor="#EAAA00" stopOpacity="0.28" />
                <stop offset="78%" stopColor="#FFE885" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#EAAA00" stopOpacity="0.18" />
              </linearGradient>
              <linearGradient id={`snow-back-edge-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#003366" stopOpacity="0.06" />
                <stop offset="50%" stopColor="#EAAA00" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#003366" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* Capa trasera de montañitas suaves */}
            <path
              d="M0,40 C95,22 205,14 315,28 C425,42 520,26 635,34 C760,42 865,18 995,26 C1120,34 1235,12 1350,24 C1395,29 1422,34 1440,36 L1440,62 L0,62 Z"
              fill={`url(#snow-back-${uid})`}
            />
            <path
              d="M0,40 C95,22 205,14 315,28 C425,42 520,26 635,34 C760,42 865,18 995,26 C1120,34 1235,12 1350,24 C1395,29 1422,34 1440,36"
              stroke={`url(#snow-back-edge-${uid})`}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />

            {/* Capa frontal de montañitas con relieve suave más alto en laterales */}
            <path
              d="M0,32 C78,10 176,12 268,30 C356,47 458,42 548,36 C648,30 742,46 848,41 C952,36 1044,18 1152,24 C1260,30 1345,10 1440,26 L1440,62 L0,62 Z"
              fill={`url(#snow-front-${uid})`}
            />
            <path
              d="M0,32 C78,10 176,12 268,30 C356,47 458,42 548,36 C648,30 742,46 848,41 C952,36 1044,18 1152,24 C1260,30 1345,10 1440,26"
              stroke={`url(#snow-gold-crest-${uid})`}
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
          </svg>

          {/* Cuatro destellos dorados mínimos y estáticos en las crestas laterales */}
          <span className="absolute left-[11%] top-[24%] w-1.5 h-1.5 rounded-full bg-[#FFE885]/80 shadow-[0_0_8px_rgba(234,170,0,0.7)]" />
          <span className="hidden sm:block absolute left-[28%] top-[54%] w-1 h-1 rounded-full bg-[#EAAA00]/65 shadow-[0_0_6px_rgba(234,170,0,0.55)]" />
          <span className="hidden sm:block absolute right-[25%] top-[40%] w-1 h-1 rounded-full bg-[#FFE885]/75 shadow-[0_0_6px_rgba(234,170,0,0.6)]" />
          <span className="absolute right-[9%] top-[22%] w-1.5 h-1.5 rounded-full bg-[#FFE885]/85 shadow-[0_0_8px_rgba(234,170,0,0.75)]" />
        </div>

        {/* Relleno de seguridad inferior para barras de gestos en móviles */}
        <div
          className="w-full bg-[#EEF2F7]"
          style={{ height: 'env(safe-area-inset-bottom, 0px)' }}
        />
      </div>
    </>
  );
};

export default ChristmasAtmosphere;
