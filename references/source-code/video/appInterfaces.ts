import {
  clamp,
  drawRoundedRect,
  lerp,
} from './motion';

export function drawStepBadge(
  ctx: CanvasRenderingContext2D,
  stepNum: number,
  totalSteps: number,
  cx: number,
  cy: number,
  scale = 1,
  withRadarRing = false,
  radarProgress = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (withRadarRing) {
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 125 + Math.sin(radarProgress * Math.PI) * 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(230, 57, 70, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#141414';
  drawRoundedRect(ctx, -68, -68, 136, 136, 26);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -68, -68, 136, 136, 26);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 72px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(stepNum), 0, -8);

  // Step indicator dots at bottom of badge
  const dotSpacing = 14;
  const startX = -((totalSteps - 1) * dotSpacing) / 2;
  for (let i = 0; i < totalSteps; i++) {
    ctx.fillStyle = i === stepNum - 1 ? '#E63946' : 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.arc(startX + i * dotSpacing, 44, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMagnifyingGlass(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  angleDeg = 38,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Handle
  ctx.save();
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 10;

  ctx.fillStyle = '#92400E';
  drawRoundedRect(ctx, radius - 4, -14, 155, 28, 14);
  ctx.fill();

  ctx.fillStyle = '#B45309';
  drawRoundedRect(ctx, radius + 16, -9, 128, 18, 9);
  ctx.fill();
  ctx.restore();

  // Glass lens tint & specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 14, -Math.PI * 0.78, -Math.PI * 0.35);
  ctx.stroke();

  // Brass / gold outer ring
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawWaxSealEnvelope(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  openProgress: number,
): void {
  const op = clamp(openProgress, 0, 1);
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 12;

  // Envelope body
  ctx.fillStyle = '#D6B37C';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#B89158';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.stroke();

  // Inner flap shadow
  ctx.fillStyle = '#C49F66';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, 12);
  ctx.lineTo(w / 2, -h / 2);
  ctx.closePath();
  ctx.fill();

  // Top flap opening up
  const flapY = lerp(24, -h * 0.85, op);
  ctx.fillStyle = '#DFC08E';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, flapY);
  ctx.lineTo(w / 2, -h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red wax seal
  if (op < 0.7) {
    ctx.globalAlpha = 1 - op * 1.2;
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(0, flapY * 0.45, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, flapY * 0.45, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawMacWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  url: string,
  dark: boolean,
  drawContent: (cx: number, cy: number, cw: number, ch: number) => void,
): void {
  ctx.save();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 14;

  ctx.fillStyle = dark ? '#181A1F' : '#FFFFFF';
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.stroke();

  // Top bar
  const barH = 58;
  ctx.fillStyle = dark ? '#20232A' : '#F4F4F5';
  ctx.beginPath();
  ctx.roundRect(x, y, w, barH, [22, 22, 0, 0]);
  ctx.fill();

  // Traffic lights
  const lights = ['#EF4444', '#F59E0B', '#10B981'];
  lights.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x + 28 + i * 24, y + barH / 2, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // URL pill bar
  ctx.fillStyle = dark ? '#121317' : '#FFFFFF';
  drawRoundedRect(ctx, x + 135, y + 12, w - 270, 34, 9);
  ctx.fill();
  ctx.fillStyle = dark ? '#94A3B8' : '#475569';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(url, x + w / 2, y + 36);

  // Content clip area
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 2, y + barH, w - 4, h - barH - 2, [0, 0, 20, 20]);
  ctx.clip();
  drawContent(x + 2, y + barH, w - 4, h - barH - 2);
  ctx.restore();

  ctx.restore();
}

export function drawMacBookHardware(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  drawScreen: (sx: number, sy: number, sw: number, sh: number) => void,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 16;

  // Lid / Screen bezel
  ctx.fillStyle = '#18181B';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 24);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#71717A';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 24);
  ctx.stroke();

  // Inner screen
  const pad = 18;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, 12);
  ctx.clip();
  drawScreen(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2);
  ctx.restore();

  // MacBook notch
  ctx.fillStyle = '#18181B';
  drawRoundedRect(ctx, -44, -h / 2 + pad, 88, 18, 6);
  ctx.fill();

  // Aluminum base deck
  const baseW = w + 84;
  ctx.fillStyle = '#D4D4D8';
  drawRoundedRect(ctx, -baseW / 2, h / 2 - 4, baseW, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#A1A1AA';
  drawRoundedRect(ctx, -56, h / 2 - 4, 112, 8, 4);
  ctx.fill();

  ctx.restore();
}

export function drawFinderContextMenu(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  items: string[],
  activeIdx: number,
  scale = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const w = 260;
  const rowH = 44;
  const h = items.length * rowH + 16;

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 10;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  drawRoundedRect(ctx, 0, 0, w, h, 14);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 0, 0, w, h, 14);
  ctx.stroke();

  items.forEach((label, idx) => {
    const ry = 8 + idx * rowH;
    const isSel = idx === activeIdx;
    if (isSel) {
      ctx.fillStyle = '#2563EB';
      drawRoundedRect(ctx, 6, ry, w - 12, rowH - 4, 8);
      ctx.fill();
    }
    ctx.fillStyle = isSel ? '#FFFFFF' : '#1E293B';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 20, ry + 28);
  });

  ctx.restore();
}

export function drawIosSettingsUI(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  toggles: Array<{ label: string; sub: string; on: boolean }>,
  accentColor = '#16A34A',
): void {
  ctx.save();
  ctx.fillStyle = '#F2F2F7';
  drawRoundedRect(ctx, x, y, w, h, 26);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Réglages', x + 28, y + 66);

  // Grouped iOS settings card
  const cardX = x + 22;
  const cardY = y + 92;
  const cardW = w - 44;
  const rowH = 86;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, cardY, cardW, toggles.length * rowH, 18);
  ctx.fill();

  toggles.forEach((row, i) => {
    const ry = cardY + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 20, ry);
      ctx.lineTo(cardX + cardW - 20, ry);
      ctx.stroke();
    }

    ctx.fillStyle = '#111111';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, cardX + 22, ry + 36);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.sub, cardX + 22, ry + 64);

    // iOS Toggle Pill
    const tw = 66;
    const th = 38;
    const tx = cardX + cardW - tw - 20;
    const ty = ry + 24;
    ctx.fillStyle = row.on ? accentColor : '#CBD5E1';
    drawRoundedRect(ctx, tx, ty, tw, th, 19);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(row.on ? tx + tw - 19 : tx + 19, ty + 19, 15, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function drawFolderIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  label: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 12;

  // Folder tab back
  ctx.fillStyle = '#2563EB';
  drawRoundedRect(ctx, -w / 2, -h / 2 - 22, w * 0.42, 40, 12);
  ctx.fill();

  // Folder front body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#60A5FA');
  grad.addColorStop(1, '#3B82F6');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fill();

  ctx.shadowBlur = 0;

  // White label badge
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, -w * 0.34, -26, w * 0.68, 52, 12);
  ctx.fill();

  ctx.fillStyle = '#1E293B';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

export function drawPhoneShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  screenBg: string,
  drawScreen: (sx: number, sy: number, sw: number, sh: number) => void,
  darkBezel = true,
): void {
  ctx.save();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 14;

  const radius = 44;
  ctx.fillStyle = darkBezel ? '#18191E' : '#27272A';
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#71717A';
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.stroke();

  const pad = 12;
  const sx = x + pad;
  const sy = y + pad;
  const sw = w - pad * 2;
  const sh = h - pad * 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, radius - 8);
  ctx.clip();
  ctx.fillStyle = screenBg;
  ctx.fillRect(sx, sy, sw, sh);
  drawScreen(sx, sy, sw, sh);
  ctx.restore();

  ctx.fillStyle = '#09090B';
  drawRoundedRect(ctx, x + w / 2 - 42, sy + 10, 84, 20, 10);
  ctx.fill();
  ctx.restore();
}

export function drawSplitFlapTile(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  text: string,
  accentRed = false,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#14161A';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Hinge split line across middle
  ctx.fillStyle = accentRed ? '#DC2626' : '#FFFFFF';
  ctx.font = `800 ${Math.round(h * 0.56)}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);

  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, 0);
  ctx.stroke();

  // Hinge pins
  ctx.fillStyle = '#52525B';
  ctx.fillRect(-w / 2 + 4, -5, 8, 10);
  ctx.fillRect(w / 2 - 12, -5, 8, 10);
  ctx.restore();
}

export function drawMixerFader(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  h: number,
  level: number,
  label: string,
  active: boolean,
): void {
  const lv = clamp(level, 0.08, 0.94);
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#E2E8F0';
  drawRoundedRect(ctx, -5, -h / 2, 10, h, 5);
  ctx.fill();

  const fillH = h * lv;
  ctx.fillStyle = active ? '#E63946' : '#1E293B';
  drawRoundedRect(ctx, -5, h / 2 - fillH, 10, fillH, 5);
  ctx.fill();

  const knobY = h / 2 - fillH;
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = active ? '#E63946' : '#FFFFFF';
  drawRoundedRect(ctx, -22, knobY - 12, 44, 24, 6);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -22, knobY - 12, 44, 24, 6);
  ctx.stroke();

  ctx.fillStyle = active ? '#FFFFFF' : '#1E293B';
  ctx.fillRect(-12, knobY - 1.5, 24, 3);

  ctx.fillStyle = active ? '#E63946' : '#475569';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, h / 2 + 34);
  ctx.restore();
}

export function drawGuitarPedal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  title: string,
  sub: string,
  on: boolean,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = on ? '#FFFFFF' : '#F1F5F9';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = on ? '#141414' : '#94A3B8';
  ctx.lineWidth = on ? 3.5 : 2;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.stroke();

  // Status LED
  ctx.fillStyle = on ? '#E63946' : '#CBD5E1';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 22, 6, 0, Math.PI * 2);
  ctx.fill();

  // 2 knobs
  [-28, 28].forEach((kx) => {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(kx, -h / 2 + 54, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(kx, -h / 2 + 54);
    ctx.lineTo(kx + (on ? 7 : -6), -h / 2 + 44);
    ctx.stroke();
  });

  ctx.fillStyle = '#111111';
  ctx.font = '800 32px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 0, 12);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillText(sub, 0, 38);

  // Stomp switch button
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(0, h / 2 - 28, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawIsoLayerCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  numLabel: string,
  title: string,
  accent: string,
  bgDark = false,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, -0.14, 0.36, 0.72, 0, 0);

  // 3D depth edge
  ctx.fillStyle = bgDark ? '#090A0D' : '#CBD5E1';
  drawRoundedRect(ctx, -w / 2 + 8, -h / 2 + 12, w, h, 18);
  ctx.fill();

  ctx.fillStyle = bgDark ? '#181A20' : '#FFFFFF';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.stroke();

  ctx.fillStyle = accent;
  drawRoundedRect(ctx, -w / 2 + 24, -h / 2 + 22, 72, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(numLabel, -w / 2 + 60, -h / 2 + 47);

  ctx.fillStyle = bgDark ? '#F8FAFC' : '#141414';
  ctx.font = '800 44px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, -w / 2 + 114, -h / 2 + 52);
  ctx.restore();
}

export function drawTheaterSeats(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  totalSeats: number,
  filledCount: number,
  highlightRedFrom = 999,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const rows = [7, 9, 11, 13, 15];
  let idx = 0;

  rows.forEach((count, rIdx) => {
    const r = 135 + rIdx * 48;
    for (let c = 0; c < count; c++) {
      if (idx >= totalSeats) return;
      const t = (c / (count - 1) - 0.5) * Math.PI * 0.68;
      const sx = Math.sin(t) * r * 1.45;
      const sy = Math.cos(t) * r * 0.72 - 110;
      const isFilled = idx < filledCount;
      const isRed = isFilled && idx >= highlightRedFrom;

      ctx.fillStyle = isRed ? '#E63946' : isFilled ? '#18181B' : '#E2E8F0';
      drawRoundedRect(ctx, sx - 13, sy - 11, 26, 22, 5);
      ctx.fill();
      idx += 1;
    }
  });
  ctx.restore();
}

export function drawMechanicalShredder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  tSpin: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#27272A';
  drawRoundedRect(ctx, -w / 2, -48, w, 96, 16);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Metallic intake slot
  ctx.fillStyle = '#09090B';
  drawRoundedRect(ctx, -w / 2 + 24, -22, w - 48, 36, 8);
  ctx.fill();

  // Animated shredder teeth
  ctx.fillStyle = '#94A3B8';
  const teeth = 12;
  const step = (w - 64) / teeth;
  const jiggle = Math.sin(tSpin * 20) * 3;
  for (let i = 0; i < teeth; i++) {
    const tx = -w / 2 + 36 + i * step;
    ctx.beginPath();
    ctx.moveTo(tx, -20);
    ctx.lineTo(tx + step * 0.5, -2 + jiggle);
    ctx.lineTo(tx + step, -20);
    ctx.closePath();
    ctx.fill();
  }

  // Danger stripe
  ctx.fillStyle = '#E63946';
  ctx.fillRect(-w / 2 + 24, 24, w - 48, 8);
  ctx.restore();
}

export function drawQuestionMark3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  idxLabel: string,
  dropScale: number,
): void {
  if (dropScale <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);

  // Cast shadow ellipse on floor
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.62, size * 0.42 * clamp(dropScale, 0.4, 1.1), 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(dropScale, dropScale);
  // 3D extrusion back
  ctx.fillStyle = '#991B1B';
  ctx.font = `900 ${size}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 7, 7);

  ctx.fillStyle = '#E63946';
  ctx.fillText('?', 0, 0);

  ctx.fillStyle = '#475569';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.fillText(idxLabel, 0, size * 0.85);
  ctx.restore();
}

export function drawTicketDispenser(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  servingNum: string,
  ticketNum: string,
  pullProgress: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Black digital counter "NOW SERVING"
  ctx.fillStyle = '#18181B';
  drawRoundedRect(ctx, -120, -145, 240, 140, 18);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MAINTENANT', 0, -110);
  ctx.fillStyle = '#E63946';
  ctx.font = '800 68px "Barlow Condensed", sans-serif';
  ctx.fillText(servingNum, 0, -40);

  // Red paper ticket sliding out below
  const pullY = lerp(20, 95, clamp(pullProgress, 0, 1));
  ctx.save();
  ctx.translate(0, pullY);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#E63946';
  drawRoundedRect(ctx, -155, -52, 310, 104, 10);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, -140, -38, 280, 76, 6);
  ctx.fill();

  ctx.fillStyle = '#141414';
  ctx.font = '800 44px "Barlow Condensed", sans-serif';
  ctx.fillText(`N° ${ticketNum}`, 0, 14);
  ctx.restore();
  ctx.restore();
}
