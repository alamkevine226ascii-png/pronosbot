import {
  drawFinderContextMenu,
  drawFolderIcon,
  drawIosSettingsUI,
  drawMacBookHardware,
  drawMacWindow,
  drawMagnifyingGlass,
  drawStepBadge,
  drawWaxSealEnvelope,
} from './appInterfaces';
import {
  drawAssetContain,
  drawAssetCover,
  VideoAssetStore,
} from './assetStore';
import {
  clamp,
  drawCursor,
  drawHandCircle,
  drawRoundedRect,
  drawStamp,
  easeInOutCubic,
  easeOutCubic,
  FPS,
  interpolate,
  lerp,
  spring,
  ThemeVariant,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './motion';
import { drawChatgptGoogleScene } from './chatgptGoogleScenes';
import { drawYoutubeInstagramScene } from './youtubeInstagramScenes';

export interface SceneDrawCtx {
  ctx: CanvasRenderingContext2D;
  localFrame: number;
  sceneFrames: number;
  globalFrame: number;
  theme: ThemeVariant;
  assets: VideoAssetStore;
}

function cardColors(theme: ThemeVariant) {
  const dark = theme === 'studio';
  return {
    cardBg: dark ? '#1C1E24' : '#FFFFFF',
    cardBorder: dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.13)',
    ink: dark ? '#F8FAFC' : '#141414',
    muted: dark ? '#94A3B8' : '#64748B',
    softBg: dark ? '#252830' : '#F4F1EA',
    red: '#E63946',
    yellow: '#FACC15',
    blue: '#2563EB',
    green: '#16A34A',
  };
}

function drawPhoneFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  brand: 'apple' | 'samsung',
  screenBg: string,
  drawScreen?: (sx: number, sy: number, sw: number, sh: number) => void,
): void {
  ctx.save();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 16;

  const radius = brand === 'apple' ? 46 : 22;
  ctx.fillStyle = brand === 'apple' ? '#25272C' : '#181A20';
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = brand === 'apple' ? '#A1A1AA' : '#52525B';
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
  if (drawScreen) drawScreen(sx, sy, sw, sh);
  ctx.restore();

  ctx.fillStyle = '#0B0B0D';
  if (brand === 'apple') {
    drawRoundedRect(ctx, x + w / 2 - 42, sy + 12, 84, 22, 11);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x + w / 2, sy + 20, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const APPLE_REF_FRAMES: Record<string, number> = {
  hook: Math.round(4.2 * FPS),
  roadmap: Math.round(4.0 * FPS),
  sites: Math.round(4.4 * FPS),
  finder: Math.round(4.6 * FPS),
  ecosystem: Math.round(4.6 * FPS),
  freedom: Math.round(4.6 * FPS),
  camera: Math.round(4.8 * FPS),
  resale: Math.round(5.0 * FPS),
  cta: Math.round(4.8 * FPS),
};

export function drawSceneVisual(sceneId: string, params: SceneDrawCtx): void {
  if (sceneId.startsWith('yt-')) {
    return drawYoutubeInstagramScene(sceneId, params);
  }
  if (sceneId.startsWith('cg-')) {
    return drawChatgptGoogleScene(sceneId, params);
  }
  const refFrames = APPLE_REF_FRAMES[sceneId];
  const scaledParams: SceneDrawCtx = refFrames
    ? {
        ...params,
        localFrame: Math.round(
          (params.localFrame / Math.max(1, params.sceneFrames)) * refFrames,
        ),
        sceneFrames: refFrames,
      }
    : params;
  switch (sceneId) {
    case 'hook':
      return drawHookCorkboardScene(scaledParams);
    case 'roadmap':
      return drawRoadmapEnvelopeScene(scaledParams);
    case 'sites':
      return drawSitesBrowserScene(scaledParams);
    case 'finder':
      return drawFinderFolderScene(scaledParams);
    case 'ecosystem':
      return drawEcosystemIosScene(scaledParams);
    case 'freedom':
      return drawFreedomOneUiScene(scaledParams);
    case 'camera':
      return drawCameraViewfinderScene(scaledParams);
    case 'resale':
      return drawResaleMotionCheckScene(scaledParams);
    case 'cta':
      return drawCtaInstagramScene(scaledParams);
  }
}

/* 01 · CORKBOARD INVESTIGATION HOOK (Matches Video 00:00–00:04) */
function drawHookCorkboardScene({ ctx, localFrame, globalFrame, assets }: SceneDrawCtx) {
  // Corkboard rich texture overlay below header
  ctx.save();
  ctx.fillStyle = '#7C593A';
  ctx.fillRect(0, 445, VIDEO_WIDTH, VIDEO_HEIGHT - 445);
  for (let i = 0; i < 240; i++) {
    const px = ((i * 197) % VIDEO_WIDTH);
    const py = 450 + ((i * 313) % (VIDEO_HEIGHT - 450));
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,235,205,0.06)';
    ctx.fillRect(px, py, 4, 4);
  }
  ctx.restore();

  const videoSec = globalFrame / FPS;
  const pinnedCards = [
    { x: 215, y: 740, rot: -0.06, label: 'iPhone 16 Pro', asset: 'iphonePhoto' as const, delay: 2 },
    { x: 540, y: 690, rot: 0.02, label: 'Apple.com', asset: 'appleSiteShot' as const, delay: 8 },
    { x: 865, y: 740, rot: 0.07, label: 'Samsung.com', asset: 'samsungSiteShot' as const, delay: 14 },
    { x: 225, y: 1185, rot: 0.04, label: 'Galaxy S24', asset: 'galaxyPhoto' as const, delay: 20 },
    { x: 840, y: 1210, rot: -0.05, label: 'Clip / Démo', asset: 'customVideoClip' as const, delay: 26 },
  ];

  // Red yarn strings connecting cards
  const yarnProg = clamp((localFrame - 34) / 36, 0, 1);
  if (yarnProg > 0) {
    ctx.save();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(215, 620);
    ctx.lineTo(lerp(215, 540, yarnProg), lerp(620, 960, yarnProg));
    ctx.moveTo(865, 620);
    ctx.lineTo(lerp(865, 540, yarnProg), lerp(620, 960, yarnProg));
    ctx.moveTo(225, 1060);
    ctx.lineTo(lerp(225, 540, yarnProg), lerp(1060, 960, yarnProg));
    ctx.stroke();
    ctx.restore();
  }

  // Pinned Polaroid Cards with real Web Photos & Live Site Screenshots
  pinnedCards.forEach((card) => {
    const s = spring(localFrame, card.delay);
    if (s <= 0.01) return;
    ctx.save();
    ctx.translate(card.x, card.y);
    ctx.rotate(card.rot);
    ctx.scale(s, s);

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -125, -148, 250, 296, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Image slot
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(-110, -132, 220, 210);
    const drawn = drawAssetCover(ctx, assets.get(card.asset), -110, -132, 220, 210, 4, videoSec);
    if (!drawn) {
      drawAssetContain(ctx, assets.get('appleLogoDark'), -60, -80, 120, 120);
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = 'italic 600 22px "Playfair Display", serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.label, 0, 118);

    // Silver pushpin
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(0, -138, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(-2, -140, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // Yellow sticky note "VS ?"
  const sSticky = spring(localFrame, 32);
  if (sSticky > 0.01) {
    ctx.save();
    ctx.translate(540, 880);
    ctx.rotate(-0.04);
    ctx.scale(sSticky, sSticky);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-105, -95, 210, 190);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#111111';
    ctx.font = 'italic 800 72px "Playfair Display", serif';
    ctx.textAlign = 'center';
    ctx.fillText('VS ?', 0, 22);
    ctx.restore();
  }

  // EXHIBIT A · N° 001 Card + Real Apple & Samsung Logos + Sweeping Magnifying Glass
  const sExh = spring(localFrame, 64);
  if (sExh > 0.01) {
    ctx.save();
    ctx.translate(540, 1020);
    ctx.scale(sExh, sExh);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FAF6EE';
    drawRoundedRect(ctx, -350, -145, 700, 290, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -350, -145, 700, 290, 14);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('EXHIBIT A', -310, -90);
    ctx.textAlign = 'right';
    ctx.fillText('N° 001', 310, -90);

    drawAssetContain(ctx, assets.get('appleLogoDark'), -270, -35, 110, 110);
    ctx.fillStyle = '#E63946';
    ctx.font = '800 58px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VS', -85, 36);
    drawAssetContain(ctx, assets.get('samsungLogoBlue'), 10, -45, 280, 130);

    ctx.restore();

    // Sweeping brass magnifying glass
    const magX = interpolate(localFrame, [66, 145], [760, 340], { easing: easeInOutCubic });
    const magY = interpolate(localFrame, [66, 145], [880, 1050], { easing: easeInOutCubic });
    drawMagnifyingGlass(ctx, magX, magY, 128, 36);
  }

  // Torn paper slam banner "MAIS QUELLE DIFFÉRENCE ?"
  const sBanner = spring(localFrame, 154);
  if (sBanner > 0.01) {
    ctx.save();
    ctx.translate(540, 1080);
    ctx.scale(sBanner, sBanner);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -400, -135, 800, 270, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#141414';
    ctx.font = '800 62px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LA VRAIE', 0, -32);
    ctx.fillStyle = '#E63946';
    ctx.font = '800 108px "Barlow Condensed", sans-serif';
    ctx.fillText('DIFFÉRENCE ?', 0, 74);
    ctx.restore();
  }
}

/* 02 · WAX SEAL ENVELOPE -> 6-STEP CURVED ROADMAP (Matches Video 00:04–00:08) */
function drawRoadmapEnvelopeScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const envIn = spring(localFrame, 2);
  const envOpen = clamp((localFrame - 20) / 30, 0, 1);
  const gridIn = spring(localFrame, 48);

  // Envelope moves down-left as 6-step grid expands
  const envX = lerp(540, 250, gridIn);
  const envY = lerp(890, 1520, gridIn);
  const envScale = lerp(1, 0.56, gridIn) * envIn;

  ctx.save();
  ctx.translate(envX, envY);
  ctx.scale(envScale, envScale);
  drawWaxSealEnvelope(ctx, 0, 0, 440, 270, envOpen);
  ctx.restore();

  if (gridIn > 0.02) {
    // 6-step curved track path behind cards
    ctx.save();
    ctx.strokeStyle = c.red;
    ctx.lineWidth = 6;
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -localFrame * 3;
    ctx.beginPath();
    ctx.moveTo(280, 730);
    ctx.lineTo(800, 730);
    ctx.quadraticCurveTo(920, 730, 920, 860);
    ctx.lineTo(920, 880);
    ctx.quadraticCurveTo(920, 960, 800, 960);
    ctx.lineTo(280, 960);
    ctx.quadraticCurveTo(160, 960, 160, 1080);
    ctx.lineTo(160, 1110);
    ctx.quadraticCurveTo(160, 1190, 280, 1190);
    ctx.lineTo(780, 1190);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const steps = [
      { n: 1, title: 'Sites Web', sub: 'apple.com / samsung', x: 300, y: 730, d: 48 },
      { n: 2, title: 'Dossier', sub: 'composants clés', x: 760, y: 730, d: 58 },
      { n: 3, title: 'Écosystème', sub: 'iOS Réglages', x: 300, y: 960, d: 68 },
      { n: 4, title: 'Liberté', sub: 'OneUI & Fold', x: 760, y: 960, d: 78 },
      { n: 5, title: 'Photo 100×', sub: 'vs Vidéo 4K60', x: 300, y: 1190, d: 88 },
      { n: 6, title: 'Revente', sub: 'sur 24 mois', x: 760, y: 1190, d: 98 },
    ];

    steps.forEach((st) => {
      const ss = spring(localFrame, st.d);
      if (ss <= 0.01) return;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.scale(ss, ss);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.cardBg;
      ctx.strokeStyle = st.n === 1 ? c.red : c.cardBorder;
      ctx.lineWidth = st.n === 1 ? 4 : 2.5;
      drawRoundedRect(ctx, -195, -70, 390, 140, 20);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Number tile
      ctx.fillStyle = '#141414';
      drawRoundedRect(ctx, -168, -40, 74, 74, 14);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(st.n), -131, 12);

      ctx.textAlign = 'left';
      ctx.fillStyle = c.ink;
      ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(st.title, -72, -4);
      ctx.fillStyle = c.muted;
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      ctx.fillText(st.sub, -72, 32);
      ctx.restore();
    });
  }

  // Mini phone preview popping in at 2.6s ("COMME ÇA")
  const sPhone = spring(localFrame, 152);
  if (sPhone > 0.02) {
    ctx.save();
    ctx.translate(450, 960);
    ctx.scale(sPhone, sPhone);
    drawPhoneFrame(ctx, -170, -320, 340, 640, 'apple', '#F4F1EA', (sx, sy, sw, sh) => {
      drawAssetContain(ctx, assets.get('appleLogoDark'), sx + 45, sy + 95, 95, 95);
      drawAssetContain(ctx, assets.get('samsungLogoBlue'), sx + sw - 165, sy + 95, 130, 95);
      ctx.fillStyle = '#E63946';
      ctx.font = '800 46px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('APPLE VS SAMSUNG', sx + sw / 2, sy + sh * 0.56);
    });
    ctx.restore();
  }
}

/* 03 · STEP 1 · LIVE WEB CAPTURES & MACBOOK (Matches Video 00:08–00:13) */
function drawSitesBrowserScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);

  // Step 1 Badge radar zoom-in then shrink to corner
  const badgeMove = spring(localFrame, 38);
  const bx = lerp(540, 880, badgeMove);
  const by = lerp(920, 560, badgeMove);
  const bScale = lerp(1.35, 0.72, badgeMove) * spring(localFrame, 2);
  drawStepBadge(ctx, 1, 6, bx, by, bScale, badgeMove < 0.3, localFrame / 30);

  // Live Safari Browser Window with real fetched Apple.com screenshot
  const winIn = spring(localFrame, 44);
  const macIn = spring(localFrame, 150);

  if (winIn > 0.02 && macIn < 0.8) {
    const showSamsung = localFrame > 105;
    const activeUrl = showSamsung ? 'https://www.samsung.com' : 'https://www.apple.com';
    const shotKey = showSamsung ? 'samsungSiteShot' : 'appleSiteShot';
    const logoKey = showSamsung ? 'samsungLogoBlue' : 'appleLogoDark';

    ctx.save();
    ctx.translate(540, 940);
    ctx.scale(winIn * (1 - macIn * 0.2), winIn * (1 - macIn * 0.2));
    drawMacWindow(ctx, -440, -290, 880, 580, activeUrl, false, (cx, cy, cw, ch) => {
      const drawn = drawAssetCover(ctx, assets.get(shotKey), cx, cy, cw, ch);
      if (!drawn) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(cx, cy, cw, ch);
        drawAssetContain(ctx, assets.get(logoKey), cx + cw / 2 - 120, cy + ch / 2 - 120, 240, 240);
      }
      // Animated badge pill on corner of browser
      ctx.fillStyle = 'rgba(20,20,20,0.84)';
      drawRoundedRect(ctx, cx + 22, cy + 20, 290, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('● CAPTURE WEB EN DIRECT', cx + 40, cy + 49);
    });
    ctx.restore();
  }

  // MacBook Pro hardware revealing real product photos side by side
  if (macIn > 0.02) {
    ctx.save();
    ctx.translate(540, 1060);
    ctx.scale(macIn, macIn);
    drawMacBookHardware(ctx, 0, 0, 820, 510, (sx, sy, sw, sh) => {
      ctx.fillStyle = '#111318';
      ctx.fillRect(sx, sy, sw, sh);

      // Left Apple half
      ctx.fillStyle = '#1C1E24';
      drawRoundedRect(ctx, sx + 22, sy + 42, sw / 2 - 34, sh - 64, 16);
      ctx.fill();
      drawAssetContain(ctx, assets.get('appleLogoLight'), sx + 48, sy + 64, 62, 62);
      drawAssetContain(ctx, assets.get('iphonePhoto'), sx + 42, sy + 145, sw / 2 - 74, sh - 190);

      // Right Samsung half
      ctx.fillStyle = '#1C1E24';
      drawRoundedRect(ctx, sx + sw / 2 + 12, sy + 42, sw / 2 - 34, sh - 64, 16);
      ctx.fill();
      drawAssetContain(ctx, assets.get('samsungLogoLight'), sx + sw / 2 + 34, sy + 58, 165, 68);
      drawAssetContain(ctx, assets.get('galaxyPhoto'), sx + sw / 2 + 32, sy + 145, sw / 2 - 74, sh - 190);
    });
    ctx.restore();
    drawStamp(ctx, 'MÊME OLED', 540, 740, -5, c.red, spring(localFrame, 185));
  }
}

/* 04 · STEP 2 · MACOS FINDER RIGHT-CLICK MENU & FOLDER FAN-OUT (Matches Video 00:13–00:19) */
function drawFinderFolderScene({ ctx, localFrame, globalFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const fanPhase = spring(localFrame, 155);
  const winIn = spring(localFrame, 6);

  drawStepBadge(ctx, 2, 6, 910, 520, 0.72 * winIn);

  // Finder window
  if (fanPhase < 0.85) {
    ctx.save();
    ctx.translate(540, 960);
    ctx.scale(winIn * (1 - fanPhase * 0.25), winIn * (1 - fanPhase * 0.25));
    ctx.globalAlpha = 1 - fanPhase;

    drawMacWindow(ctx, -440, -320, 880, 640, 'Finder · Desktop / Comparatif', false, (cx, cy, cw, ch) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx, cy, cw, ch);

      // Left Finder sidebar
      ctx.fillStyle = '#F3F4F6';
      ctx.fillRect(cx, cy, 210, ch);
      const sidebar = ['Favoris', 'Bureau', 'Téléchargements', 'Projets', 'Captures'];
      sidebar.forEach((s, idx) => {
        ctx.fillStyle = idx === 1 ? '#2563EB' : '#475569';
        ctx.font = `${idx === 1 ? '700' : '500'} 22px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(s, cx + 28, cy + 56 + idx * 48);
      });

      // Created folder icon inside Finder
      const folderAppear = spring(localFrame, 68);
      if (folderAppear > 0.02) {
        const nameFull = 'Apple vs Samsung';
        const typedLen = Math.min(nameFull.length, Math.floor(Math.max(0, localFrame - 82) / 3));
        const nameText = localFrame < 82 ? 'nouveau dossier' : nameFull.slice(0, typedLen);

        ctx.save();
        ctx.translate(cx + 460, cy + 200);
        ctx.scale(folderAppear, folderAppear);
        drawFolderIcon(ctx, 0, 0, 170, 118, '2026');
        ctx.fillStyle = '#2563EB';
        drawRoundedRect(ctx, -140, 82, 280, 44, 8);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(nameText, 0, 111);
        ctx.restore();
      }

      // Right-click context menu popping at frame 20..76
      if (localFrame > 18 && localFrame < 78) {
        const menuS = spring(localFrame, 18);
        const selIdx = localFrame > 45 ? 0 : -1;
        drawFinderContextMenu(
          ctx,
          cx + 390,
          cy + 140,
          ['Nouveau dossier', 'Lire les infos', 'Importer logo web', 'Capture site'],
          selIdx,
          menuS,
        );
      }

      // Animated macOS Cursor
      const curX = interpolate(localFrame, [6, 38], [cx + 680, cx + 440], { easing: easeInOutCubic });
      const curY = interpolate(localFrame, [6, 38], [cy + 420, cy + 165], { easing: easeInOutCubic });
      const clickP = clamp((localFrame - 16) / 20, 0, 1);
      drawCursor(ctx, curX, curY, clickP);
    });
    ctx.restore();
  }

  // Folder Burst & Fan-out of real Web Assets
  if (fanPhase > 0.02) {
    const videoSec = globalFrame / FPS;
    const fanAssets = [
      { key: 'appleLogoDark' as const, label: 'Logo Apple', x: -300, y: -270, rot: -0.18 },
      { key: 'iphonePhoto' as const, label: 'iPhone 16 Pro', x: -100, y: -330, rot: -0.06 },
      { key: 'galaxyPhoto' as const, label: 'Galaxy S24', x: 100, y: -330, rot: 0.06 },
      { key: 'samsungLogoBlue' as const, label: 'Logo Samsung', x: 300, y: -270, rot: 0.18 },
    ];

    fanAssets.forEach((item, idx) => {
      const is = spring(localFrame, 158 + idx * 8);
      ctx.save();
      ctx.translate(540 + item.x * is, 1140 + item.y * is);
      ctx.rotate(item.rot * is);
      ctx.scale(is, is);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.cardBg;
      ctx.strokeStyle = c.cardBorder;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -105, -135, 210, 270, 18);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      drawAssetContain(ctx, assets.get(item.key), -85, -110, 170, 170, videoSec);
      ctx.fillStyle = c.ink;
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.label, 0, 102);
      ctx.restore();
    });

    ctx.save();
    ctx.translate(540, 1210);
    ctx.scale(fanPhase * 1.15, fanPhase * 1.15);
    drawFolderIcon(ctx, 0, 0, 340, 220, 'Apple vs Samsung');
    ctx.restore();
  }
}

/* 05 · STEP 3 · AUTHENTIC IOS RÉGLAGES APP + JARDIN FERMÉ */
function drawEcosystemIosScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const sPhone = spring(localFrame, 4);
  drawStepBadge(ctx, 3, 6, 900, 520, 0.72 * sPhone);

  const toggle1 = localFrame > 45;
  const toggle2 = localFrame > 80;
  const toggle3 = localFrame > 115;

  ctx.save();
  ctx.translate(490, 1020);
  ctx.scale(sPhone, sPhone);

  drawPhoneFrame(ctx, -230, -420, 460, 840, 'apple', '#F2F2F7', (sx, sy, sw, sh) => {
    drawIosSettingsUI(
      ctx,
      sx,
      sy + 36,
      sw,
      sh - 36,
      [
        { label: 'AirDrop', sub: 'Envoi instantané Mac ↔ iPhone', on: toggle1 },
        { label: 'Presse-papier', sub: 'Copier ici, coller sur iPad', on: toggle2 },
        { label: 'Audio AirPods', sub: 'Bascule automatique', on: toggle3 },
        { label: 'Apps externes', sub: 'Restreint hors App Store', on: false },
      ],
      '#16A34A',
    );

    // Apple Logo water-header inside settings
    drawAssetContain(ctx, assets.get('appleLogoDark'), sx + sw - 78, sy + 52, 46, 46);

    // Bottom status banner inside iOS screen
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, sx + 22, sy + 505, sw - 44, 155, 18);
    ctx.fill();
    ctx.fillStyle = '#111111';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Expérience sans friction', sx + 44, sy + 558);
    ctx.fillStyle = '#E63946';
    ctx.font = '600 21px "IBM Plex Mono", monospace';
    ctx.fillText('Mais dans le jardin Apple', sx + 44, sy + 598);
  });

  // Animated tap cursor on switches
  const curY = localFrame < 68 ? -165 : localFrame < 102 ? -78 : 8;
  const clickT = localFrame < 68 ? (localFrame - 42) / 18 : localFrame < 102 ? (localFrame - 77) / 18 : (localFrame - 112) / 18;
  if (localFrame > 30 && localFrame < 150) {
    drawCursor(ctx, 130, curY, clamp(clickT, 0, 1));
  }

  ctx.restore();

  drawStamp(ctx, 'JARDIN FERMÉ', 520, 1270, -7, c.red, spring(localFrame, 165));
}

/* 06 · STEP 4 · CONNECTED TOOL NODES + SAMSUNG ONEUI & Z FOLD (Matches Video 00:26–00:33) */
function drawFreedomOneUiScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const sTop = spring(localFrame, 4);
  const foldIn = spring(localFrame, 105);

  drawStepBadge(ctx, 4, 6, 900, 520, 0.72 * sTop);

  // Connected nodes wired with red Bezier cables into dark OneUI console
  const nodes = [
    { x: 220, y: 690, label: 'OneUI 7', sub: 'Icônes', d: 10 },
    { x: 540, y: 690, label: 'Good Lock', sub: 'Thèmes', d: 22 },
    { x: 860, y: 690, label: 'S-Pen', sub: 'Stylet', d: 34 },
  ];

  nodes.forEach((n) => {
    const ns = spring(localFrame, n.d);
    if (ns <= 0.01) return;

    // Red curved cable down to console
    ctx.save();
    ctx.strokeStyle = c.red;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(n.x, n.y + 62);
    ctx.bezierCurveTo(n.x, n.y + 150, 540, 820, 540, 895);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.scale(ns, ns);
    ctx.fillStyle = c.cardBg;
    ctx.strokeStyle = c.blue;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, -125, -62, 250, 124, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.ink;
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(n.label, 0, -4);
    ctx.fillStyle = c.muted;
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText(n.sub, 0, 32);
    ctx.restore();
  });

  // Dark Studio Console Card with progress bar
  const consIn = spring(localFrame, 30);
  const pct = Math.round(interpolate(localFrame, [35, 95], [15, 100], { easing: easeOutCubic }));
  ctx.save();
  ctx.translate(540, 995);
  ctx.scale(consIn, consIn);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -400, -105, 800, 210, 24);
  ctx.fill();

  drawAssetContain(ctx, assets.get('samsungLogoLight'), -355, -75, 165, 50);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${pct}%`, 355, -42);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Personnalisation système totale', -355, 12);

  // Progress bar
  ctx.fillStyle = '#27272A';
  drawRoundedRect(ctx, -355, 42, 710, 20, 10);
  ctx.fill();
  ctx.fillStyle = c.blue;
  drawRoundedRect(ctx, -355, 42, 7.1 * pct, 20, 10);
  ctx.fill();
  ctx.restore();

  // Galaxy Z Fold Unfolding below
  if (foldIn > 0.02) {
    const halfW = lerp(120, 275, clamp(foldIn, 0, 1.05));
    ctx.save();
    ctx.translate(480, 1340);
    ctx.scale(foldIn, foldIn);
    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, -halfW, -195, halfW * 2, 390, 24);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -halfW, -195, halfW * 2, 390, 24);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(0, -185);
    ctx.lineTo(0, 185);
    ctx.stroke();

    drawAssetContain(ctx, assets.get('galaxyPhoto'), -halfW + 24, -165, halfW - 38, 330);
    drawAssetContain(ctx, assets.get('androidLogo'), halfW / 2 - 48, -95, 96, 96);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 36px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ÉCRAN PLIABLE', halfW / 2, 75);
    ctx.restore();

    drawStamp(ctx, 'FOLD', 735, 1245, 7, c.blue, spring(localFrame, 160));
  }
}

/* 07 · STEP 5 · LIVE VIEWFINDER + VIDEO/PHOTO REEL (Matches Video 00:34–00:44) */
function drawCameraViewfinderScene({ ctx, localFrame, globalFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const videoSec = globalFrame / FPS;
  const sCard = spring(localFrame, 4);
  const zoomVal = Math.round(interpolate(localFrame, [30, 115], [1, 100], { easing: easeOutCubic }));

  drawStepBadge(ctx, 5, 6, 900, 520, 0.72 * sCard);

  // Left: Live Samsung Viewfinder / Custom Video Clip inside Phone Frame
  ctx.save();
  ctx.translate(310, 1020);
  ctx.scale(sCard, sCard);
  drawPhoneFrame(ctx, -200, -410, 400, 820, 'samsung', '#0B0E14', (sx, sy, sw, sh) => {
    const hasCustomVid = drawAssetCover(ctx, assets.get('customVideoClip'), sx, sy, sw, sh, 0, videoSec);
    if (!hasCustomVid) {
      // Zooming Moon viewfinder
      const moonS = interpolate(localFrame, [30, 115], [0.3, 1.45], { easing: easeOutCubic });
      ctx.save();
      ctx.translate(sx + sw / 2, sy + sh * 0.42);
      ctx.scale(moonS, moonS);
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(-26, -18, 19, 0, Math.PI * 2);
      ctx.arc(28, 18, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Viewfinder HUD
    ctx.strokeStyle = c.yellow;
    ctx.lineWidth = 4;
    ctx.strokeRect(sx + 55, sy + 165, sw - 110, 270);

    ctx.fillStyle = 'rgba(11,14,20,0.85)';
    drawRoundedRect(ctx, sx + 22, sy + sh - 175, sw - 44, 130, 18);
    ctx.fill();
    ctx.fillStyle = c.yellow;
    ctx.font = '800 68px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${zoomVal}× ZOOM`, sx + sw / 2, sy + sh - 92);
  });
  ctx.restore();

  // Right: Live Build / Specs Checklist Card + Apple ProRes Card
  const sPanel = spring(localFrame, 18);
  ctx.save();
  ctx.translate(770, 920);
  ctx.scale(sPanel, sPanel);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -210, -245, 420, 490, 24);
  ctx.fill();

  drawAssetContain(ctx, assets.get('appleLogoLight'), -175, -210, 48, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Apple ProRes', -112, -176);

  const checks = [
    { label: '4K 60fps natif', at: 45 },
    { label: 'Stabilisation Action', at: 95 },
    { label: 'Rendu cinéma', at: 150 },
    { label: 'Transitions fluides', at: 190 },
  ];

  checks.forEach((ck, idx) => {
    const done = localFrame >= ck.at;
    const cy = -88 + idx * 82;
    ctx.fillStyle = done ? 'rgba(22,163,74,0.16)' : '#1E2128';
    drawRoundedRect(ctx, -175, cy, 350, 62, 14);
    ctx.fill();

    ctx.fillStyle = done ? c.green : '#64748B';
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.fillText(done ? '✓' : '○', -154, cy + 39);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ck.label, -118, cy + 39);
  });
  ctx.restore();

  drawStamp(ctx, 'VIDÉO ROI', 770, 1265, -6, c.red, spring(localFrame, 180));
}

/* 08 · STEP 6 · MOTION CHECK + AVANT/APRÈS DÉCOTE 24 MOIS (Matches Video 00:44–00:52) */
function drawResaleMotionCheckScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const sMain = spring(localFrame, 4);
  const lineProg = easeInOutCubic(clamp((localFrame - 20) / 110, 0, 1));
  const circleP = clamp((localFrame - 135) / 36, 0, 1);

  drawStepBadge(ctx, 6, 6, 900, 520, 0.72 * sMain);

  // Top Card: 24-month resale value chart
  ctx.save();
  ctx.translate(540, 860);
  ctx.scale(sMain, sMain);
  ctx.fillStyle = c.cardBg;
  ctx.strokeStyle = c.cardBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -430, -245, 860, 490, 26);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = c.muted;
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('VALEUR SUR 24 MOIS · BASE 1 000 €', -380, -182);

  const gx = -370;
  const gy = -110;
  const gw = 740;
  const gh = 250;

  // Grid
  ctx.strokeStyle = c.cardBorder;
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 3; i++) {
    const yy = gy + (gh / 3) * i;
    ctx.beginPath();
    ctx.moveTo(gx, yy);
    ctx.lineTo(gx + gw, yy);
    ctx.stroke();
  }

  // Samsung dashed curve
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  const steps = Math.floor(lineProg * 40);
  for (let i = 0; i <= steps; i++) {
    const t = i / 40;
    const px = gx + gw * t;
    const py = gy + gh * (0.1 + 0.78 * Math.pow(t, 0.75));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Apple red curve
  ctx.strokeStyle = c.red;
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / 40;
    const px = gx + gw * t;
    const py = gy + gh * (0.1 + 0.34 * Math.pow(t, 0.85));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  if (lineProg > 0.85) {
    ctx.textAlign = 'right';
    ctx.fillStyle = c.red;
    ctx.font = '800 44px "Barlow Condensed", sans-serif';
    ctx.fillText('APPLE · ~690 €', gx + gw - 12, gy + 78);
    ctx.fillStyle = '#64748B';
    ctx.font = '700 34px "Barlow Condensed", sans-serif';
    ctx.fillText('SAMSUNG · ~450 €', gx + gw - 12, gy + 208);
  }

  drawHandCircle(ctx, gx + gw - 135, gy + 66, 160, 44, circleP, c.red);
  ctx.restore();

  // Bottom ECG Motion/Fluidity Monitor Card
  const sEcg = spring(localFrame, 65);
  ctx.save();
  ctx.translate(450, 1300);
  ctx.scale(sEcg, sEcg);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -350, -110, 700, 220, 22);
  ctx.fill();

  drawAssetContain(ctx, assets.get('appleLogoLight'), -310, -76, 44, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FLUIDITÉ 5 ANS · 60 FPS', -250, -45);

  // ECG bars
  for (let b = 0; b < 24; b++) {
    const bh = 24 + Math.abs(Math.sin(b * 0.65 + localFrame * 0.14)) * 75;
    ctx.fillStyle = b % 5 === 0 ? c.red : '#E2E8F0';
    drawRoundedRect(ctx, -310 + b * 26, 68 - bh, 14, bh, 4);
    ctx.fill();
  }
  ctx.restore();

  drawStamp(ctx, 'VALIDÉ', 700, 1275, -8, c.green, spring(localFrame, 175));
}

/* 09 · CHECKLIST ROADMAP + FOLDER BURST + INSTAGRAM COMMENTS CTA (Matches Video 00:52–01:00) */
function drawCtaInstagramScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cardColors(theme);
  const typedText = 'TEAM ?';
  const chars = Math.min(typedText.length, Math.floor(Math.max(0, localFrame - 12) / 6));
  const shown = typedText.slice(0, chars);

  // Typing CTA pill
  const sPill = spring(localFrame, 4);
  ctx.save();
  ctx.translate(540, 585);
  ctx.scale(sPill, sPill);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -370, -64, 740, 128, 64);
  ctx.fill();
  ctx.strokeStyle = c.red;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -370, -64, 740, 128, 64);
  ctx.stroke();

  drawAssetContain(ctx, assets.get('instagramLogo'), -326, -30, 60, 60);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 56px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(shown + (localFrame % 30 < 15 ? '|' : ''), -235, 19);

  ctx.fillStyle = c.red;
  ctx.beginPath();
  ctx.arc(305, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✓', 305, 13);
  ctx.restore();

  // Instagram Comments Drawer + Live Brand Votes
  const sDrawer = spring(localFrame, 32);
  ctx.save();
  ctx.translate(440, 1080);
  ctx.scale(sDrawer, sDrawer);
  ctx.fillStyle = '#121318';
  drawRoundedRect(ctx, -340, -330, 680, 660, 32);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Commentaires en direct', 0, -262);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-340, -225);
  ctx.lineTo(340, -225);
  ctx.stroke();

  const comments = [
    { user: 'lucas.tech', msg: 'Team Apple à 100% pour la vidéo', badge: 'appleLogoLight' as const, delay: 48 },
    { user: 'ines_dev', msg: 'Samsung Ultra + zoom 100× imbattable', badge: 'samsungLogoLight' as const, delay: 78 },
    { user: 'theo.design', msg: 'L’écosystème Mac + iPhone reste roi', badge: 'appleLogoLight' as const, delay: 108 },
    { user: 'sarah.m', msg: 'OneUI et le S-Pen tous les jours !', badge: 'samsungLogoLight' as const, delay: 138 },
  ];

  comments.forEach((cm, idx) => {
    const cs = spring(localFrame, cm.delay);
    if (cs <= 0.01) return;
    const cy = -148 + idx * 116;
    ctx.save();
    ctx.globalAlpha = clamp(cs, 0, 1);
    ctx.translate(0, (1 - cs) * 24);

    ctx.fillStyle = idx % 2 === 0 ? c.red : c.blue;
    ctx.beginPath();
    ctx.arc(-270, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    drawAssetContain(ctx, assets.get(cm.badge), -288, cy - 18, 36, 36);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(cm.user, -224, cy - 10);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cm.msg, -224, cy + 24);
    ctx.restore();
  });

  ctx.restore();

  // Confetti burst
  if (localFrame > 110) {
    const dt = localFrame - 110;
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const dist = dt * (5.5 + (i % 4) * 1.4);
      const px = 785 + Math.cos(ang) * dist;
      const py = 1480 + Math.sin(ang) * dist * 0.65 - dt * 2;
      ctx.fillStyle = i % 3 === 0 ? c.red : i % 3 === 1 ? c.yellow : c.blue;
      ctx.fillRect(px, py, 14, 14);
    }
  }
}
