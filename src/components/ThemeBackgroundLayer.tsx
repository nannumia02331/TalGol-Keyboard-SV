import React, { useEffect, useId, useRef } from 'react';
import { LayoutBackgroundConfig, LiveWallpaperPreset } from '../types/keyboard';

interface ThemeBackgroundLayerProps {
  config: LayoutBackgroundConfig;
  className?: string;
}

function LiveWallpaperCanvas({ preset }: { preset: LiveWallpaperPreset }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = canvas.offsetWidth || 400);
    let height = (canvas.height = canvas.offsetHeight || 260);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 400;
      height = canvas.height = canvas.offsetHeight || 260;
    };
    window.addEventListener('resize', handleResize);

    // Particles state
    const dots = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 47) % width,
      y: (i * 31) % height,
      r: 4 + (i % 5) * 4,
      vx: ((i % 3) - 1) * 0.45 + 0.15,
      vy: (((i + 1) % 3) - 1) * 0.35 - 0.1,
      hue: 165 + (i % 6) * 14,
    }));

    const cols = Math.max(12, Math.floor(width / 18));
    const drops = Array.from({ length: cols }, (_, i) => (i * 13) % height);
    let t = 0;

    const render = () => {
      t += 0.018;
      if (preset === 'aurora_waves') {
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, '#090D16');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);

        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 12) {
            const y =
              height * (0.35 + w * 0.18) +
              Math.sin(x * 0.014 + t * (1 + w * 0.35) + w) * 26 +
              Math.cos(x * 0.008 - t * 0.6) * 14;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          const colors = ['rgba(20, 184, 166, 0.22)', 'rgba(14, 165, 233, 0.16)', 'rgba(16, 185, 129, 0.18)'];
          ctx.fillStyle = colors[w];
          ctx.fill();
        }
      } else if (preset === 'floating_bokeh') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, width, height);
        for (const d of dots) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -30) d.x = width + 30;
          if (d.x > width + 30) d.x = -30;
          if (d.y < -30) d.y = height + 30;
          if (d.y > height + 30) d.y = -30;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${d.hue}, 78%, 55%, 0.16)`;
          ctx.fill();
        }
      } else if (preset === 'matrix_rain') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.22)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#14B8A6';
        ctx.font = '11px monospace';
        const chars = 'অআইউএকখগঘচছজঝটঠডঢতথদধনপফবভমযরলশষসহ০১২৩৪৫৬৭৮৯';
        for (let i = 0; i < drops.length; i++) {
          const ch = chars[Math.floor((t * 15 + i * 7) % chars.length)];
          ctx.fillText(ch, i * 18, drops[i]);
          drops[i] += 4.2;
          if (drops[i] > height && Math.random() > 0.96) {
            drops[i] = 0;
          }
        }
      } else if (preset === 'starfield') {
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, width, height);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const alpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + i));
          ctx.beginPath();
          ctx.arc((d.x + t * 8) % width, d.y, 1.4 + (i % 2), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
          ctx.fill();
        }
      } else {
        // ripple_grid
        ctx.fillStyle = '#0B132B';
        ctx.fillRect(0, 0, width, height);
        const step = 28;
        for (let x = step / 2; x < width; x += step) {
          for (let y = step / 2; y < height; y += step) {
            const dist = Math.hypot(x - width / 2, y - height / 2);
            const r = 2 + 2.2 * Math.sin(dist * 0.05 - t * 2.5);
            ctx.beginPath();
            ctx.arc(x, y, Math.max(0.8, r), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(45, 212, 191, 0.32)';
            ctx.fill();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [preset]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full pointer-events-none" />;
}

export const ThemeBackgroundLayer: React.FC<ThemeBackgroundLayerProps> = ({ config, className = '' }) => {
  const overlayAlpha = config.overlayOpacity ?? 0.3;

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {config.type === 'solid' && (
        <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
      )}

      {config.type === 'gradient' && (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${config.gradientAngle}deg, ${config.gradientFrom}, ${config.gradientTo})`,
          }}
        />
      )}

      {(config.type === 'image' || config.type === 'gif') && (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
          {config.mediaUrl && (
            <img
              src={config.mediaUrl}
              alt="Keyboard theme backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${overlayAlpha})` }} />
        </>
      )}

      {config.type === 'video' && (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: config.solidColor }} />
          {config.mediaUrl && (
            <video
              src={config.mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${overlayAlpha})` }} />
        </>
      )}

      {config.type === 'live_wallpaper' && (
        <LiveWallpaperCanvas preset={config.livePreset ?? 'aurora_waves'} />
      )}

      {config.type === 'animation' && (
        <div
          className="absolute inset-0 animate-talgol-aurora"
          style={{
            background: `linear-gradient(${config.gradientAngle}deg, ${config.gradientFrom}, ${config.gradientTo}, ${config.solidColor})`,
            backgroundSize: '220% 220%',
          }}
        />
      )}

      {config.backdropPattern && config.backdropPattern !== 'none' && (
        <BackdropPatternOverlay pattern={config.backdropPattern} />
      )}
    </div>
  );
};

const BackdropPatternOverlay: React.FC<{ pattern: NonNullable<LayoutBackgroundConfig['backdropPattern']> }> = ({
  pattern,
}) => {
  const uid = useId().replace(/:/g, '');
  if (pattern === 'snowflakes') {
    return (
      <div
        className="absolute inset-0 opacity-65 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 14% 20%, rgba(255,255,255,0.85) 1.5px, transparent 2px), radial-gradient(circle at 42% 12%, rgba(255,255,255,0.65) 1px, transparent 1.6px), radial-gradient(circle at 78% 26%, rgba(255,255,255,0.8) 1.5px, transparent 2px), radial-gradient(circle at 26% 64%, rgba(255,255,255,0.6) 1.2px, transparent 1.8px), radial-gradient(circle at 65% 74%, rgba(255,255,255,0.75) 1.5px, transparent 2px), radial-gradient(circle at 88% 58%, rgba(255,255,255,0.7) 1.2px, transparent 1.8px)',
          backgroundSize: '120px 110px',
        }}
      />
    );
  }

  if (pattern === 'polka_pink') {
    return (
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 138, 178, 0.55) 4px, transparent 4.5px)',
          backgroundSize: '26px 26px',
        }}
      />
    );
  }

  if (pattern === 'starlight') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 18%, rgba(254, 240, 138, 0.85) 1.3px, transparent 2px), radial-gradient(circle at 54% 14%, rgba(255, 255, 255, 0.9) 1.4px, transparent 2px), radial-gradient(circle at 82% 24%, rgba(254, 240, 138, 0.8) 1.6px, transparent 2.2px), radial-gradient(circle at 32% 48%, rgba(255, 255, 255, 0.65) 1px, transparent 1.6px), radial-gradient(circle at 74% 68%, rgba(254, 240, 138, 0.7) 1.2px, transparent 1.8px)',
          backgroundSize: '130px 100px',
        }}
      />
    );
  }

  if (pattern === 'fireflies') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 16% 24%, rgba(253, 224, 71, 0.45) 0px, transparent 18px), radial-gradient(circle at 52% 45%, rgba(253, 224, 71, 0.35) 0px, transparent 22px), radial-gradient(circle at 84% 28%, rgba(167, 243, 208, 0.35) 0px, transparent 20px), radial-gradient(circle at 30% 78%, rgba(253, 224, 71, 0.32) 0px, transparent 18px), radial-gradient(circle at 74% 82%, rgba(250, 204, 21, 0.38) 0px, transparent 24px)',
        }}
      />
    );
  }

  if (pattern === 'lucky_coins') {
    return (
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(251, 191, 36, 0.75) 5px, rgba(217, 119, 6, 0.35) 7px, transparent 8px)',
          backgroundSize: '64px 56px',
          backgroundPosition: '12px 8px',
        }}
      />
    );
  }

  if (pattern === 'tropical_beach') {
    return (
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-x-0 top-[44%] h-[18%] opacity-75"
          style={{ background: 'linear-gradient(180deg, #06B6D4 0%, #0284C7 100%)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[38%] opacity-90"
          style={{ background: 'linear-gradient(180deg, #FDE68A 0%, #FCD34D 100%)' }}
        />
        <div className="absolute top-3 right-6 w-8 h-8 rounded-full bg-yellow-300/80 blur-[1px]" />
      </div>
    );
  }

  if (pattern === 'cyber_grid') {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(236, 72, 153, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.22) 1px, transparent 1px)',
          backgroundSize: '28px 24px',
        }}
      />
    );
  }

  if (pattern === 'daisy_meadow') {
    return (
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
        aria-hidden="true"
      >
        {/* Top-left large white daisy */}
        <g transform="translate(28, 36)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-22"
              rx="10"
              ry="20"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="11" fill="#FBBF24" />
        </g>
        {/* Top-right flower */}
        <g transform="translate(295, 22)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-16"
              rx="8"
              ry="15"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="8" fill="#F59E0B" />
        </g>
        {/* Bottom-right mid flower */}
        <g transform="translate(210, 148)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-14"
              rx="6.5"
              ry="13"
              fill="#FFFFFF"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="7" fill="#FBBF24" />
        </g>
      </svg>
    );
  }

  if (pattern === 'plaid_red') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-80"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(10, 5, 5, 0.55) 0 26px, transparent 26px 52px), repeating-linear-gradient(0deg, rgba(10, 5, 5, 0.55) 0 26px, transparent 26px 52px)',
        }}
      />
    );
  }

  if (pattern === 'omnom_green') {
    return (
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="242" cy="72" r="24" fill="#FFFFFF" stroke="#1F2937" strokeWidth="3" />
        <circle cx="286" cy="74" r="25" fill="#FFFFFF" stroke="#1F2937" strokeWidth="3" />
        <circle cx="248" cy="74" r="7.5" fill="#111827" />
        <circle cx="280" cy="75" r="7.5" fill="#111827" />
        <path d="M210 112 Q265 135 320 110" fill="none" stroke="#1F2937" strokeWidth="3" />
        <polygon points="222,116 232,126 240,118" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
      </svg>
    );
  }

  if (pattern === 'scrapbook_pastel') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(12deg, rgba(191, 219, 254, 0.65) 0 18%, transparent 18%), radial-gradient(circle at 82% 18%, rgba(244, 114, 182, 0.55) 3px, transparent 4px), radial-gradient(circle at 18% 24%, rgba(96, 165, 250, 0.55) 2.5px, transparent 3.5px)',
          backgroundSize: '100% 100%, 72px 72px, 84px 84px',
        }}
      />
    );
  }

  if (pattern === 'petal_hearts') {
    return (
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 28%, rgba(244, 63, 94, 0.45) 4px, transparent 5px), radial-gradient(circle at 74% 68%, rgba(251, 113, 133, 0.5) 5px, transparent 6px), radial-gradient(circle at 48% 18%, rgba(225, 29, 72, 0.35) 3px, transparent 4px)',
          backgroundSize: '96px 76px',
        }}
      />
    );
  }

  if (pattern === 'nature_crystal_dew') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Multi-zone nature atmosphere: Sunny blue sky -> lush green bokeh meadow -> turquoise water + gold sun reflection */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 38% 26% at 55% 92%, rgba(254, 240, 138, 0.72) 0%, rgba(250, 204, 21, 0.25) 45%, transparent 78%),
              radial-gradient(ellipse 95% 42% at 50% 48%, rgba(74, 222, 128, 0.92) 0%, rgba(34, 197, 94, 0.85) 48%, transparent 82%),
              radial-gradient(circle at 18% 42%, rgba(190, 242, 100, 0.65) 0%, transparent 28%),
              radial-gradient(circle at 82% 52%, rgba(163, 230, 53, 0.55) 0%, transparent 32%),
              linear-gradient(180deg, #38BDF8 0%, #60A5FA 14%, #93C5FD 26%, #4ADE80 46%, #16A34A 66%, #0EA5E9 82%, #0284C7 100%)
            `,
          }}
        />
        <svg
          viewBox="0 0 400 280"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`ncd-cloud-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="65%" stopColor="#E0F2FE" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ncd-leaf-bright-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BEF264" />
              <stop offset="55%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <linearGradient id={`ncd-leaf-wet-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#84CC16" />
              <stop offset="55%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#166534" />
            </linearGradient>
            <radialGradient id={`ncd-pink-petal-${uid}`} cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="45%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#BE185D" />
            </radialGradient>
            <linearGradient id={`ncd-morpho-blue-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="45%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>

          {/* Soft sky clouds */}
          <ellipse cx="62" cy="18" rx="75" ry="20" fill={`url(#ncd-cloud-${uid})`} />
          <ellipse cx="195" cy="14" rx="95" ry="22" fill={`url(#ncd-cloud-${uid})`} />
          <ellipse cx="322" cy="20" rx="72" ry="18" fill={`url(#ncd-cloud-${uid})`} />

          {/* Lush bokeh light orbs in meadow */}
          <circle cx="52" cy="128" r="24" fill="#BEF264" fillOpacity="0.28" />
          <circle cx="145" cy="148" r="30" fill="#FEF08A" fillOpacity="0.24" />
          <circle cx="255" cy="130" r="26" fill="#86EFAC" fillOpacity="0.3" />
          <circle cx="348" cy="154" r="28" fill="#A3E635" fillOpacity="0.26" />
          <circle cx="96" cy="94" r="14" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="305" cy="96" r="16" fill="#FEF9C3" fillOpacity="0.25" />

          {/* Calm turquoise water shimmer ripples at bottom */}
          <ellipse cx="225" cy="252" rx="140" ry="18" fill="#FDE047" fillOpacity="0.26" />
          <ellipse cx="235" cy="264" rx="100" ry="12" fill="#FEF9C3" fillOpacity="0.32" />
          <path d="M130 246 Q210 242 290 247" stroke="#E0F2FE" strokeOpacity="0.45" strokeWidth="1.4" fill="none" />
          <path d="M165 259 Q235 255 315 260" stroke="#FEF08A" strokeOpacity="0.55" strokeWidth="1.6" fill="none" />

          {/* Upper-right sunlit leaves overhanging */}
          <g transform="translate(318, -4) scale(1.12)">
            <path d="M12 2 C32 10, 58 14, 74 3 C60 22, 34 26, 12 2 Z" fill={`url(#ncd-leaf-bright-${uid})`} />
            <path d="M22 15 C46 22, 66 34, 76 50 C54 46, 32 32, 22 15 Z" fill={`url(#ncd-leaf-bright-${uid})`} />
            <path d="M42 26 C58 42, 68 60, 68 82 C52 66, 40 48, 42 26 Z" fill="#22C55E" fillOpacity="0.95" />
            <circle cx="48" cy="22" r="2.4" fill="#FFFFFF" fillOpacity="0.9" />
            <circle cx="58" cy="40" r="1.8" fill="#E0F2FE" fillOpacity="0.88" />
          </g>

          {/* Bottom-left dewdrop leaves elevated slightly to frame bottom row and spacebar */}
          <g transform="translate(-8, 198)">
            <path d="M0 82 C16 32, 58 16, 94 28 C68 58, 38 78, 0 82 Z" fill={`url(#ncd-leaf-wet-${uid})`} />
            <path d="M18 82 C44 42, 104 30, 154 48 C114 72, 66 82, 18 82 Z" fill={`url(#ncd-leaf-bright-${uid})`} />
            <path d="M72 82 C100 40, 160 28, 212 48 C176 72, 122 82, 72 82 Z" fill={`url(#ncd-leaf-wet-${uid})`} />
            <path d="M148 82 C176 54, 224 46, 264 64 C228 78, 186 82, 148 82 Z" fill="#22C55E" />
            {/* Leaf veins */}
            <path d="M14 74 Q48 44 82 32" stroke="#ECFCCB" strokeOpacity="0.45" strokeWidth="1" fill="none" />
            <path d="M42 74 Q94 48 142 48" stroke="#ECFCCB" strokeOpacity="0.45" strokeWidth="1" fill="none" />
            {/* Realistic dewdrops on leaves */}
            <circle cx="58" cy="44" r="3.6" fill="#E0F2FE" fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="0.8" />
            <circle cx="56.6" cy="42.6" r="1.2" fill="#FFFFFF" />
            <circle cx="122" cy="52" r="4.5" fill="#E0F2FE" fillOpacity="0.9" stroke="#FFFFFF" strokeWidth="0.9" />
            <circle cx="120.4" cy="50.4" r="1.4" fill="#FFFFFF" />
            <circle cx="176" cy="56" r="3.2" fill="#E0F2FE" fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="0.7" />
          </g>

          {/* Left pink cosmos/hibiscus blossom */}
          <g transform="translate(38, 246) scale(1.12)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-11.5"
                rx="7.4"
                ry="12.5"
                fill={`url(#ncd-pink-petal-${uid})`}
                stroke="#FDF2F8"
                strokeWidth="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="4.5" fill="#FDE047" stroke="#EA580C" strokeWidth="0.9" />
          </g>

          {/* Center-left second pink blossom beneath spacebar */}
          <g transform="translate(194, 250) scale(1.06)">
            {[15, 87, 159, 231, 303].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-11"
                rx="7"
                ry="12"
                fill={`url(#ncd-pink-petal-${uid})`}
                stroke="#FDF2F8"
                strokeWidth="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="4" fill="#FACC15" stroke="#D97706" strokeWidth="0.9" />
          </g>

          {/* Iridescent Blue Morpho Butterfly perched visibly at bottom-left */}
          <g transform="translate(102, 224) rotate(-14) scale(1.18)">
            {/* Left wing */}
            <path
              d="M0 0 C-10 -22, -30 -24, -28 -6 C-26 4, -14 10, 0 4 Z"
              fill={`url(#ncd-morpho-blue-${uid})`}
              stroke="#0F172A"
              strokeWidth="2.2"
            />
            <path
              d="M0 4 C-14 6, -24 14, -18 22 C-10 26, -2 18, 0 8 Z"
              fill="#0284C7"
              stroke="#0F172A"
              strokeWidth="2"
            />
            {/* Right wing */}
            <path
              d="M2 0 C12 -22, 32 -22, 30 -4 C28 6, 14 10, 2 4 Z"
              fill={`url(#ncd-morpho-blue-${uid})`}
              stroke="#0F172A"
              strokeWidth="2.2"
            />
            <path
              d="M2 4 C16 6, 26 14, 20 22 C12 26, 4 18, 2 8 Z"
              fill="#0284C7"
              stroke="#0F172A"
              strokeWidth="2"
            />
            {/* Wing highlights & dots */}
            <circle cx="-22" cy="-10" r="1.2" fill="#FFFFFF" />
            <circle cx="-24" cy="-4" r="1" fill="#FFFFFF" />
            <circle cx="24" cy="-9" r="1.2" fill="#FFFFFF" />
            <circle cx="26" cy="-3" r="1" fill="#FFFFFF" />
            {/* Body & antennae */}
            <ellipse cx="1" cy="5" rx="2.2" ry="9" fill="#0F172A" />
            <path d="M0 -3 Q-5 -11 -9 -12" stroke="#0F172A" strokeWidth="1.1" fill="none" />
            <path d="M2 -3 Q7 -11 11 -12" stroke="#0F172A" strokeWidth="1.1" fill="none" />
          </g>
        </svg>
      </div>
    );
  }

  return null;
};
