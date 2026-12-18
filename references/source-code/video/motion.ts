export const FPS = 60;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export type ThemeVariant = 'paper' | 'studio';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function interpolate(
  val: number,
  [inMin, inMax]: [number, number],
  [outMin, outMax]: [number, number],
  options?: { clamp?: boolean; easing?: (t: number) => number },
): number {
  if (inMax === inMin) return outMax;
  let t = (val - inMin) / (inMax - inMin);
  if (options?.clamp !== false) {
    t = clamp(t, 0, 1);
  }
  if (options?.easing) {
    t = options.easing(t);
  }
  return lerp(outMin, outMax, t);
}

/**
 * Deterministic damped spring matching ~45% overshoot signature from the reference reels
 */
export function spring(
  frame: number,
  startFrame: number,
  config?: {
    stiffness?: number;
    damping?: number;
    mass?: number;
    durationSec?: number;
  },
): number {
  const local = frame - startFrame;
  if (local <= 0) return 0;

  const t = local / FPS;
  const stiffness = config?.stiffness ?? 240;
  const damping = config?.damping ?? 11.5; // yields crisp ~35-45% overshoot
  const mass = config?.mass ?? 0.85;

  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const val =
      1 -
      Math.exp(-zeta * omega0 * t) *
        (Math.cos(omegaD * t) +
          ((zeta * omega0) / omegaD) * Math.sin(omegaD * t));
    return Math.abs(1 - val) < 0.001 && t > 0.6 ? 1 : val;
  }

  const val = 1 - Math.exp(-omega0 * t) * (1 + omega0 * t);
  return t > 0.8 ? 1 : val;
}

/**
 * 0.43s whip-pan displacement helper
 */
export function whipPan(localFrame: number, durationFrames = 26): {
  offsetX: number;
  blur: number;
} {
  if (localFrame >= durationFrames) {
    return { offsetX: 0, blur: 0 };
  }
  const t = clamp(localFrame / durationFrames, 0, 1);
  const eased = 1 - Math.pow(1 - t, 4);
  const offsetX = (1 - eased) * 1180;
  const blur = Math.sin(t * Math.PI) * 18;
  return { offsetX, blur };
}

/**
 * 1.08x Zoom kick on stressed word / beat frames
 */
export function zoomKick(
  frame: number,
  beatFrames: number[],
  amount = 0.08,
): number {
  let boost = 0;
  for (const bf of beatFrames) {
    const dt = frame - bf;
    if (dt >= 0 && dt < 18) {
      const p = dt / 18;
      const env = Math.sin(Math.min(1, p * 3) * Math.PI * 0.5) * Math.pow(1 - p, 2);
      boost = Math.max(boost, env * amount);
    }
  }
  return 1 + boost;
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const bgCache: Partial<Record<ThemeVariant, HTMLCanvasElement>> = {};
const BG_SPACING = 28;

function getOrBuildBackgroundCache(theme: ThemeVariant): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const existing = bgCache[theme];
  if (existing) return existing;

  const isStudio = theme === 'studio';
  const off = document.createElement('canvas');
  off.width = VIDEO_WIDTH;
  off.height = VIDEO_HEIGHT + BG_SPACING;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.fillStyle = isStudio ? '#121316' : '#F4F1EA';
  octx.fillRect(0, 0, off.width, off.height);

  const grad = octx.createRadialGradient(
    VIDEO_WIDTH * 0.5,
    VIDEO_HEIGHT * 0.42,
    80,
    VIDEO_WIDTH * 0.5,
    VIDEO_HEIGHT * 0.42,
    820,
  );
  if (isStudio) {
    grad.addColorStop(0, 'rgba(230, 57, 70, 0.11)');
    grad.addColorStop(1, 'rgba(18, 19, 22, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    grad.addColorStop(1, 'rgba(230, 224, 212, 0.25)');
  }
  octx.fillStyle = grad;
  octx.fillRect(0, 0, off.width, off.height);

  octx.fillStyle = isStudio ? 'rgba(255,255,255,0.065)' : 'rgba(25, 23, 20, 0.088)';
  for (let x = 14; x < VIDEO_WIDTH; x += BG_SPACING) {
    for (let y = 14; y < off.height; y += BG_SPACING) {
      octx.fillRect(x, y, 2.2, 2.2);
    }
  }

  bgCache[theme] = off;
  return off;
}

/**
 * Fast crisp offset paper-cut shadow (zero GPU Gaussian blur cost)
 */
export function drawFastCardShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  offsetY = 10,
  color = 'rgba(15, 23, 42, 0.14)',
): void {
  ctx.fillStyle = color;
  drawRoundedRect(ctx, x, y + offsetY, w, h, r);
  ctx.fill();
}

export function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  theme: ThemeVariant,
): void {
  const cached = getOrBuildBackgroundCache(theme);
  if (!cached) {
    ctx.fillStyle = theme === 'studio' ? '#121316' : '#F4F1EA';
    ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    return;
  }
  const driftY = (frame * 0.15) % BG_SPACING;
  // Single blit from pre-rendered offscreen tile
  ctx.drawImage(
    cached,
    0,
    BG_SPACING - driftY,
    VIDEO_WIDTH,
    VIDEO_HEIGHT,
    0,
    0,
    VIDEO_WIDTH,
    VIDEO_HEIGHT,
  );
}

export function drawStamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  angleDeg: number,
  color: string,
  progress: number,
): void {
  if (progress <= 0.01) return;
  const s = lerp(2.2, 1, clamp(progress, 0, 1.15));
  const alpha = clamp(progress * 2.5, 0, 1);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;

  ctx.font = '800 54px "Barlow Condensed", sans-serif';
  const metrics = ctx.measureText(text);
  const pw = metrics.width + 48;
  const ph = 78;

  ctx.fillStyle = 'rgba(244, 241, 234, 0.9)';
  drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, 10);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = color;
  drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, 10);
  ctx.stroke();

  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -pw / 2 + 7, -ph / 2 + 7, pw - 14, ph - 14, 6);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

export function drawHandCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  progress: number,
  color = '#E63946',
): void {
  if (progress <= 0) return;
  const p = clamp(progress, 0, 1);
  const steps = Math.floor(p * 60);
  if (steps < 2) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / 60;
    const angle = -Math.PI * 0.6 + t * Math.PI * 2.12;
    const wobble = 1 + Math.sin(t * 11) * 0.035;
    const px = cx + Math.cos(angle) * rx * wobble;
    const py = cy + Math.sin(angle) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  clickProgress: number,
): void {
  ctx.save();
  if (clickProgress > 0 && clickProgress < 1) {
    const r = lerp(12, 68, easeOutCubic(clickProgress));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(230, 57, 70, ${1 - clickProgress})`;
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  const pressScale = clickProgress > 0 && clickProgress < 0.35 ? 0.85 : 1;
  ctx.translate(x, y);
  ctx.scale(pressScale, pressScale);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 46);
  ctx.lineTo(12, 35);
  ctx.lineTo(22, 54);
  ctx.lineTo(30, 50);
  ctx.lineTo(20, 31);
  ctx.lineTo(35, 31);
  ctx.closePath();

  ctx.fillStyle = '#111111';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

export function drawHalftoneTransition(
  ctx: CanvasRenderingContext2D,
  progress: number,
  color = '#141414',
): void {
  if (progress <= 0 || progress >= 1) return;
  const cols = 15;
  const rows = 26;
  const cellW = VIDEO_WIDTH / cols;
  const cellH = VIDEO_HEIGHT / rows;

  ctx.save();
  ctx.fillStyle = color;
  // Expand then contract
  const wave = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const diag = (r / rows + c / cols) * 0.5;
      const local = clamp((wave * 1.45 - diag * 0.45), 0, 1);
      const radius = local * cellW * 0.78;
      if (radius > 0.5) {
        ctx.beginPath();
        ctx.arc(c * cellW + cellW / 2, r * cellH + cellH / 2, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawGlassShatterTransition(
  ctx: CanvasRenderingContext2D,
  progress: number,
): void {
  if (progress <= 0 || progress >= 1) return;
  const shards = 18;
  ctx.save();
  const p = easeOutCubic(progress);
  for (let i = 0; i < shards; i++) {
    const angle = (i / shards) * Math.PI * 2 + 0.2;
    const dist = p * (360 + (i % 3) * 180);
    const sx = VIDEO_WIDTH / 2 + Math.cos(angle) * dist;
    const sy = VIDEO_HEIGHT * 0.52 + Math.sin(angle) * dist;
    const rot = p * (i % 2 === 0 ? 1.8 : -1.5);
    const alpha = clamp(1 - progress * 1.15, 0, 0.85);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = i % 3 === 0 ? '#E63946' : i % 2 === 0 ? '#FFFFFF' : '#1E293B';
    ctx.strokeStyle = 'rgba(15,23,42,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-45, -30);
    ctx.lineTo(50, -10);
    ctx.lineTo(18, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
