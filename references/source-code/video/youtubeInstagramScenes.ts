import {
  drawIsoLayerCard,
  drawMechanicalShredder,
  drawMixerFader,
  drawPhoneShell,
  drawSplitFlapTile,
} from './appInterfaces';
import {
  drawAssetContain,
  drawAssetCover,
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
  VIDEO_WIDTH,
} from './motion';
import type { SceneDrawCtx } from './scenes';

function ytPalette(theme: ThemeVariant) {
  const dark = theme === 'studio';
  return {
    dark,
    cardBg: dark ? '#181B22' : '#FFFFFF',
    cardBorder: dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)',
    ink: dark ? '#F8FAFC' : '#141414',
    muted: dark ? '#94A3B8' : '#64748B',
    softBg: dark ? '#232732' : '#F4F1EA',
    red: '#E63946',
    ytRed: '#FF0000',
    igPink: '#E1306C',
    yellow: '#FACC15',
    blue: '#2563EB',
    green: '#16A34A',
  };
}

/** Convenience: snappy spring driven by EXACT seconds inside the scene */
function sp(sec: number, atSec: number, stiffness = 300, damping = 12): number {
  return spring(Math.round(sec * FPS), Math.round(atSec * FPS), { stiffness, damping });
}

export function drawYoutubeInstagramScene(sceneId: string, params: SceneDrawCtx): void {
  switch (sceneId) {
    case 'yt-same-camera':
      return drawSameCameraScene(params);
    case 'yt-18min-3sec':
      return draw18MinVs3SecScene(params);
    case 'yt-google-seo':
      return drawGoogleSeoScene(params);
    case 'yt-30-strangers':
      return draw30StrangersScene(params);
    case 'yt-48h-death':
      return draw48hDeathScene(params);
    case 'yt-3years-evergreen':
      return draw3YearsEvergreenScene(params);
    case 'yt-format-packaging':
      return drawFormatPackagingScene(params);
    case 'yt-mixer-punch':
      return drawMixerPunchScene(params);
    case 'yt-adsense-passive':
      return drawAdsensePassiveScene(params);
    case 'yt-ig-deals-dm':
      return drawIgDealsDmScene(params);
    case 'yt-shredder-error':
      return drawShredderErrorScene(params);
    case 'yt-funnel-cta':
      return drawFunnelCtaScene(params);
  }
}

/* 01 · 0.00–5.00s : "Même créateur, même caméra, même montage, mais entre YT et IG, rien ne fonctionne pareil." */
function drawSameCameraScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  // Phase A (0.0–2.6s): 3 rapid setup badges slamming in at 0.05s, 0.82s, 1.58s
  const exitA = clamp((sec - 2.48) / 0.28, 0, 1);

  if (exitA < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - exitA;
    ctx.translate(0, -exitA * 90);

    // 1. Créateur Card (0.05s)
    const s1 = sp(sec, 0.05);
    if (s1 > 0.01) {
      ctx.save();
      ctx.translate(230, 690);
      ctx.rotate(-0.04);
      ctx.scale(s1, s1);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.cardBg;
      drawRoundedRect(ctx, -145, -155, 290, 310, 24);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.cardBorder;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -145, -155, 290, 310, 24);
      ctx.stroke();

      // Avatar circle
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, -34, 64, 0, Math.PI * 2);
      ctx.fill();
      drawAssetContain(ctx, assets.get('charSmile'), -56, -92, 112, 112);

      ctx.fillStyle = c.ink;
      ctx.font = '800 32px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('1 CRÉATEUR', 0, 82);
      ctx.fillStyle = c.muted;
      ctx.font = '600 18px "IBM Plex Mono", monospace';
      ctx.fillText('@createur.studio', 0, 116);
      ctx.restore();
    }

    // 2. Cinema Camera Card + blinking REC dot (0.82s)
    const s2 = sp(sec, 0.82);
    if (s2 > 0.01) {
      ctx.save();
      ctx.translate(545, 665);
      ctx.rotate(0.03);
      ctx.scale(s2, s2);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#14161B';
      drawRoundedRect(ctx, -148, -155, 296, 310, 24);
      ctx.fill();
      ctx.shadowBlur = 0;

      // REC blinking
      if (Math.floor(sec * 6) % 2 === 0) {
        ctx.fillStyle = c.red;
        ctx.beginPath();
        ctx.arc(-100, -112, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 18px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('REC 4K60', -80, -106);

      // Camera body illustration
      ctx.fillStyle = '#2A2F3A';
      drawRoundedRect(ctx, -78, -55, 118, 84, 14);
      ctx.fill();
      // Lens
      ctx.fillStyle = '#0B0E14';
      ctx.beginPath();
      ctx.arc(-19, -13, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-19, -13, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Mattebox cone
      ctx.fillStyle = '#3F4654';
      ctx.beginPath();
      ctx.moveTo(42, -30);
      ctx.lineTo(86, -50);
      ctx.lineTo(86, 26);
      ctx.lineTo(42, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c.yellow;
      ctx.font = '800 32px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('1 CAMÉRA', 0, 86);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 18px "IBM Plex Mono", monospace';
      ctx.fillText('MÊME PLAN', 0, 118);
      ctx.restore();
    }

    // 3. Montage Timeline + Razor Blade cut (1.58s)
    const s3 = sp(sec, 1.58);
    if (s3 > 0.01) {
      ctx.save();
      ctx.translate(855, 690);
      ctx.rotate(-0.025);
      ctx.scale(s3, s3);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.fillStyle = c.cardBg;
      drawRoundedRect(ctx, -145, -155, 290, 310, 24);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.cardBorder;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -145, -155, 290, 310, 24);
      ctx.stroke();

      // Animated editing timeline clips
      const cutX = lerp(-95, 85, clamp((sec - 1.65) / 0.8, 0, 1));
      ctx.fillStyle = '#1E293B';
      drawRoundedRect(ctx, -110, -86, 220, 112, 12);
      ctx.fill();
      const tracks = [
        { y: -70, w: 80, x: -96, col: c.blue },
        { y: -70, w: 100, x: -8, col: c.red },
        { y: -32, w: 120, x: -96, col: c.green },
        { y: -32, w: 68, x: 32, col: c.yellow },
      ];
      tracks.forEach((tr) => {
        ctx.fillStyle = tr.col;
        drawRoundedRect(ctx, tr.x, tr.y, tr.w, 26, 6);
        ctx.fill();
      });
      // Playhead blade
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cutX, -92, 4, 124);
      ctx.fillStyle = c.red;
      ctx.beginPath();
      ctx.arc(cutX + 2, -92, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c.ink;
      ctx.font = '800 32px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('1 MONTAGE', 0, 82);
      ctx.fillStyle = c.muted;
      ctx.font = '600 18px "IBM Plex Mono", monospace';
      ctx.fillText('MÊME EXPORT', 0, 116);
      ctx.restore();
    }

    // Center live equal banner below the 3 cards (1.85s)
    const sEq = sp(sec, 1.85);
    if (sEq > 0.01) {
      ctx.save();
      ctx.translate(540, 1020);
      ctx.scale(sEq, sEq);
      ctx.fillStyle = '#14161B';
      drawRoundedRect(ctx, -310, -54, 620, 108, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MÊME FICHIER .MP4  ·  DEUX MONDES', 0, 15);
      ctx.restore();
    }

    ctx.restore();
  }

  // Phase B (2.58–5.00s): Explosive YT vs IG Split Clash + Electric ≠ + Stamp
  const clashL = sp(sec, 2.58, 320, 11);
  const clashR = sp(sec, 3.05, 320, 11);
  if (clashL > 0.01) {
    // Left YouTube Card
    ctx.save();
    ctx.translate(lerp(-240, 305, clamp(clashL, 0, 1.06)), 870);
    ctx.rotate(-0.04);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -195, -245, 390, 490, 30);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = c.ytRed;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, -195, -245, 390, 490, 30);
    ctx.stroke();

    drawAssetContain(ctx, assets.get('youtubeLogoRed'), -105, -185, 210, 130);
    ctx.fillStyle = '#141414';
    ctx.font = '800 50px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOUTUBE', 0, 22);

    ctx.fillStyle = '#FEE2E2';
    drawRoundedRect(ctx, -145, 62, 290, 56, 12);
    ctx.fill();
    ctx.fillStyle = c.ytRed;
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillText('RECHERCHE · 18 MIN', 0, 98);

    ctx.fillStyle = c.muted;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Règle du long terme', 0, 178);
    ctx.restore();
  }

  if (clashR > 0.01) {
    // Right Instagram Card
    ctx.save();
    ctx.translate(lerp(1320, 775, clamp(clashR, 0, 1.06)), 870);
    ctx.rotate(0.04);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -195, -245, 390, 490, 30);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = c.igPink;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, -195, -245, 390, 490, 30);
    ctx.stroke();

    drawAssetContain(ctx, assets.get('instagramLogoColor'), -85, -175, 170, 140);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 50px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('INSTAGRAM', 0, 22);

    ctx.fillStyle = 'rgba(225,48,108,0.22)';
    drawRoundedRect(ctx, -145, 62, 290, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#F9A8D4';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillText('SCROLL · 3 SEC', 0, 98);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Règle du réflexe', 0, 178);
    ctx.restore();
  }

  // Center Clash Badge "≠" pulsing + sparks (3.65s)
  const sNeq = sp(sec, 3.65, 360, 10);
  if (sNeq > 0.01) {
    ctx.save();
    ctx.translate(540, 870);
    ctx.scale(sNeq, sNeq);
    ctx.fillStyle = c.yellow;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#141414';
    ctx.font = '900 84px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('≠', 0, 4);
    ctx.restore();

    // Sparks flying
    const sparkDt = sec - 3.65;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const dist = 80 + sparkDt * 140;
      ctx.fillStyle = i % 2 === 0 ? c.red : c.yellow;
      ctx.beginPath();
      ctx.arc(540 + Math.cos(a) * dist, 870 + Math.sin(a) * dist, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawStamp(ctx, 'RIEN PAREIL', 470, 1280, -6, c.red, sp(sec, 4.28));
}

/* 02 · 5.00–12.48s : "Regarde la différence d'entrée : YT 18 min de réponses vs IG 3 sec bloquer le pouce." */
function draw18MinVs3SecScene({ ctx, localFrame, globalFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;
  const videoSec = globalFrame / FPS;

  // Sub-phase A (0.0–4.2s): 16:9 YouTube Player + Split-Flap 01->18 MIN + Q&A Answer Bubbles
  const flipToIg = clamp((sec - 4.05) / 0.35, 0, 1);

  if (flipToIg < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - flipToIg;
    ctx.translate(-flipToIg * 280, 0);

    // 16:9 YouTube Cinema Player (0.12s)
    const pIn = sp(sec, 0.12);
    ctx.save();
    ctx.translate(540, 710);
    ctx.scale(pIn, pIn);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0F1117';
    drawRoundedRect(ctx, -430, -240, 860, 480, 26);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-410, -220, 820, 360, 16);
    ctx.clip();
    const hasYt = drawAssetCover(ctx, assets.get('youtubeSiteShot'), -410, -220, 820, 360, 0, videoSec);
    if (!hasYt) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-410, -220, 820, 360);
    }
    ctx.restore();

    // Progress bar advancing to 18:00
    const pPct = clamp((sec - 1.55) / 2.2, 0.08, 0.92);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-410, 152, 820, 8);
    ctx.fillStyle = c.ytRed;
    ctx.fillRect(-410, 152, 820 * pPct, 8);
    ctx.beginPath();
    ctx.arc(-410 + 820 * pPct, 156, 12, 0, Math.PI * 2);
    ctx.fill();

    drawAssetContain(ctx, assets.get('youtubeLogoRed'), -404, 178, 52, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Chapitre 3 · Réponse complète', -340, 206);
    ctx.textAlign = 'right';
    ctx.fillStyle = c.yellow;
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.fillText(`${Math.min(18, Math.max(1, Math.round(pPct * 18)))}:00 / 18:00`, 406, 206);
    ctx.restore();

    // Giant Split-Flap rolling 01 -> 18 MIN (1.65s)
    const flapIn = sp(sec, 1.65);
    if (flapIn > 0.01) {
      const mins = Math.min(18, Math.max(1, Math.round(interpolate(sec, [1.75, 2.75], [1, 18], { easing: easeOutCubic }))));
      ctx.save();
      ctx.translate(290, 1140);
      ctx.scale(flapIn, flapIn);
      drawSplitFlapTile(ctx, 0, 0, 320, 156, `${String(mins).padStart(2, '0')} MIN`, true);
      ctx.fillStyle = c.muted;
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TEMPS D’ATTENTION YOUTUBE', 0, 114);
      ctx.restore();
    }

    // 3 rapid Q&A Answer Bubbles popping (2.4s, 2.75s, 3.1s)
    const answers = [
      { t: '01 · Tutoriel complet', at: 2.35, y: 1055 },
      { t: '02 · Comparatif réel', at: 2.72, y: 1150 },
      { t: '03 · Réponse précise', at: 3.08, y: 1245 },
    ];
    answers.forEach((a) => {
      const sa = sp(sec, a.at);
      if (sa <= 0.01) return;
      ctx.save();
      ctx.translate(680, a.y);
      ctx.scale(sa, sa);
      ctx.fillStyle = c.cardBg;
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -205, -34, 410, 68, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.green;
      ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('✓', -180, 9);
      ctx.fillStyle = c.ink;
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(a.t, -146, 9);
      ctx.restore();
    });

    ctx.restore();
  }

  // Sub-phase B (4.15–7.48s): IG 9:16 Reels Phone + Red Countdown 3-2-1 + Thumb Block Shockwave
  const igIn = sp(sec, 4.18, 320, 12);
  if (igIn > 0.01) {
    ctx.save();
    ctx.translate(450, 980);
    ctx.scale(igIn, igIn);
    drawPhoneShell(ctx, -225, -420, 450, 840, '#111116', (sx, sy, sw, sh) => {
      const hasIg = drawAssetCover(ctx, assets.get('instagramSiteShot'), sx, sy, sw, sh, 0, videoSec);
      if (!hasIg) {
        ctx.fillStyle = '#1E1B2E';
        ctx.fillRect(sx, sy, sw, sh);
        drawAssetContain(ctx, assets.get('instagramLogoColor'), sx + sw / 2 - 70, sy + sh / 2 - 70, 140, 140);
      }
      // Dark scrim so countdown pops cleanly
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(sx, sy, sw, sh);

      // Giant Red Countdown Ring: 3 -> 2 -> 1
      const cElapsed = clamp(sec - 4.75, 0, 2.5);
      const digit = cElapsed < 0.72 ? 3 : cElapsed < 1.38 ? 2 : 1;
      const ringProg = clamp(cElapsed / 2.0, 0, 1);
      ctx.save();
      ctx.translate(sx + sw / 2, sy + sh * 0.36);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = c.red;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 118, -Math.PI / 2, -Math.PI / 2 + (1 - ringProg) * Math.PI * 2);
      ctx.stroke();

      const pulse = 1 + Math.max(0, Math.sin(cElapsed * 11)) * 0.14;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 132px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sec > 6.35 ? 'STOP' : `${digit}`, 0, 8);
      ctx.restore();

      // Swipe arrow trying to scroll up, STOPPED dead at 6.35s
      const stopped = sec >= 6.35;
      const thumbY = stopped
        ? sy + sh * 0.73
        : sy + sh * 0.85 - ((sec * 2.2) % 1) * 140;

      if (stopped) {
        const waveR = (sec - 6.35) * 180;
        ctx.strokeStyle = `rgba(250, 204, 21, ${clamp(1 - (sec - 6.35) * 1.1, 0, 1)})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(sx + sw / 2, thumbY, 45 + waveR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stylized Thumb Circle indicator
      ctx.fillStyle = stopped ? c.yellow : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx + sw / 2, thumbY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = '800 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(stopped ? '✋' : '↑', sx + sw / 2, thumbY + 8);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(stopped ? 'POUCE BLOQUÉ !' : 'Swipe en 0.8s…', sx + sw / 2, sy + sh - 56);
    });
    ctx.restore();

    drawStamp(ctx, 'BLOQUÉ !', 750, 880, -8, c.red, sp(sec, 6.45));
  }
}

/* 03 · 12.48–15.84s : "Sur YouTube, les gens tapent une question sur Google et viennent te trouver." */
function drawGoogleSeoScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;
  const sCard = sp(sec, 0.04);

  ctx.save();
  ctx.translate(540, 820);
  ctx.scale(sCard, sCard);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.fillStyle = c.cardBg;
  drawRoundedRect(ctx, -430, -320, 860, 640, 30);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Google Search Bar with rapid LIVE typing
  const query = 'quel micro choisir 2026 ?';
  const typedLen = Math.min(query.length, Math.floor(Math.max(0, sec - 0.55) * 18));
  ctx.fillStyle = c.softBg;
  drawRoundedRect(ctx, -385, -268, 770, 92, 46);
  ctx.fill();
  ctx.strokeStyle = sec > 1.75 ? c.blue : c.cardBorder;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -385, -268, 770, 92, 46);
  ctx.stroke();

  drawAssetContain(ctx, assets.get('googleLogo'), -352, -248, 52, 52);
  ctx.fillStyle = c.ink;
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    query.slice(0, typedLen) + (Math.floor(sec * 5) % 2 === 0 ? '|' : ''),
    -276,
    -211,
  );

  // Ghost secondary results sliding down
  const res1 = sp(sec, 1.85);
  if (res1 > 0.01) {
    ctx.save();
    ctx.translate(0, 12);
    ctx.scale(res1, res1);
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -385, -155, 770, 290, 24);
    ctx.fill();
    ctx.strokeStyle = c.yellow;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, -385, -155, 770, 290, 24);
    ctx.stroke();

    // Real YouTube thumbnail slot
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, -352, -124, 330, 210, 14);
    ctx.fill();
    drawAssetCover(ctx, assets.get('youtubePhoto'), -352, -124, 330, 210, 14);

    drawAssetContain(ctx, assets.get('youtubeLogoRed'), 12, -112, 58, 42);
    ctx.fillStyle = c.yellow;
    ctx.font = '800 22px "IBM Plex Mono", monospace';
    ctx.fillText('N° 1 SUR GOOGLE', 84, -84);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 34px "Barlow Condensed", sans-serif';
    ctx.fillText('Comparatif Micros 2026', 12, -18);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText('184K vues · Intention pure', 12, 26);

    // Click badge
    ctx.fillStyle = c.green;
    drawRoundedRect(ctx, 12, 52, 245, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TRAFIC GRATUIT ✓', 134, 84);
    ctx.restore();
  }

  // Animated Search Click Cursor
  if (sec > 1.9 && sec < 3.25) {
    const cx = interpolate(sec, [1.9, 2.5], [290, -140], { easing: easeInOutCubic });
    const cy = interpolate(sec, [1.9, 2.5], [240, 20], { easing: easeInOutCubic });
    drawCursor(ctx, cx, cy, clamp((sec - 2.5) / 0.35, 0, 1));
  }

  ctx.restore();
}

/* 04 · 15.84–20.00s : DARK STUDIO · "Sur Instagram, l'algorithme lance un test sur 30 inconnus en moins d'une heure." */
function draw30StrangersScene({ ctx, localFrame, theme }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  // Spinning Algo Radar Dish + 3 Isometric Layers (0.0–1.7s)
  const layers = [
    { n: '01', title: 'HOOK 1.2S', col: c.red, y: 690, at: 0.2 },
    { n: '02', title: 'WATCHTIME', col: c.blue, y: 605, at: 0.55 },
    { n: '03', title: 'PARTAGES DM', col: c.igPink, y: 520, at: 0.9 },
  ];
  layers.forEach((l) => {
    const ls = sp(sec, l.at);
    if (ls <= 0.01) return;
    ctx.save();
    ctx.translate(340, l.y);
    ctx.scale(ls * 0.88, ls * 0.88);
    drawIsoLayerCard(ctx, 0, 0, 440, 108, l.n, l.title, l.col, true);
    ctx.restore();
  });

  // Top-right Live Stopwatch (< 1H) racing 00 -> 59 min
  const clockS = sp(sec, 0.35);
  const mins = Math.min(59, Math.round(interpolate(sec, [0.4, 3.3], [0, 59], { easing: easeOutCubic })));
  ctx.save();
  ctx.translate(805, 625);
  ctx.scale(clockS, clockS);
  ctx.fillStyle = '#181B22';
  ctx.strokeStyle = c.igPink;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -155, -108, 310, 216, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CHRONO TEST ALGO', 0, -58);

  ctx.fillStyle = c.yellow;
  ctx.font = '900 78px "Barlow Condensed", sans-serif';
  ctx.fillText(`${String(mins).padStart(2, '0')}m`, 0, 18);

  ctx.fillStyle = '#F9A8D4';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.fillText('< 1 HEURE MAX', 0, 70);
  ctx.restore();

  // 30 Stranger Audience Nodes popping rapidly 1-by-1 (1.05s -> 3.05s)
  const gridS = sp(sec, 0.95);
  if (gridS > 0.01) {
    const litCount = Math.min(30, Math.floor(Math.max(0, sec - 1.15) * 16));
    ctx.save();
    ctx.translate(455, 1140);
    ctx.scale(gridS, gridS);
    ctx.fillStyle = '#181B22';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -380, -245, 760, 490, 30);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ÉCHANTILLON HORS-ABONNÉS', -332, -190);
    ctx.textAlign = 'right';
    ctx.fillStyle = c.red;
    ctx.font = '900 34px "Barlow Condensed", sans-serif';
    ctx.fillText(`${litCount} / 30 TESTÉS`, 332, -186);

    let idx = 0;
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 6; col++) {
        const fx = -265 + col * 106;
        const fy = -102 + r * 78;
        const hot = idx < litCount;
        const popScale = hot ? sp(sec, 1.15 + idx * 0.062, 340, 11) : 1;

        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(clamp(popScale, 0.5, 1.25), clamp(popScale, 0.5, 1.25));
        ctx.fillStyle = hot ? c.igPink : '#272B36';
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = hot ? '#FFFFFF' : '#64748B';
        ctx.beginPath();
        ctx.arc(-8, -5, 3.6, 0, Math.PI * 2);
        ctx.arc(8, -5, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        idx += 1;
      }
    }
    ctx.restore();
  }

  drawStamp(ctx, 'TEST LIVE', 670, 1410, -5, c.yellow, sp(sec, 3.45));
}

/* 05 · 20.00–23.26s : "Le verdict est brutal. Un Reel s'éteint au bout de 48 heures." */
function draw48hDeathScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  // Massive BRUTAL Slam (0.0–1.3s) that shrinks cleanly as the calendar rips away
  const shiftUp = clamp((sec - 1.25) / 0.35, 0, 1);

  if (shiftUp < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - shiftUp;
    drawStamp(ctx, 'VERDICT BRUTAL', 540, 860, -8, c.red, sp(sec, 0.55));
    ctx.restore();
  }

  // Flipping / tearing calendar pages: H+1 -> H+12 -> H+24 -> 48H
  const pages = [
    { h: 'H+1', sub: '12 400 VUES', bg: '#DCFCE7', ink: '#16A34A' },
    { h: 'H+12', sub: '18 900 VUES', bg: '#FEF9C3', ink: '#B45309' },
    { h: 'H+24', sub: '19 120 VUES', bg: '#FFEDD5', ink: '#EA580C' },
    { h: '48 H', sub: '0 VUE / H', bg: '#FEE2E2', ink: '#DC2626' },
  ];
  const pIdx = Math.min(3, Math.floor(Math.max(0, sec - 1.15) / 0.48));
  const cur = pages[pIdx];

  const calIn = sp(sec, 1.05);
  if (calIn > 0.01) {
    ctx.save();
    ctx.translate(310, 680);
    ctx.scale(calIn, calIn);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = cur.bg;
    drawRoundedRect(ctx, -185, -150, 370, 300, 24);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = cur.ink;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -185, -150, 370, 300, 24);
    ctx.stroke();

    ctx.fillStyle = c.red;
    ctx.beginPath();
    ctx.roundRect(-185, -150, 370, 68, [24, 24, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DURÉE DE VIE REEL', 0, -108);

    ctx.fillStyle = cur.ink;
    ctx.font = '900 104px "Barlow Condensed", sans-serif';
    ctx.fillText(cur.h, 0, 42);
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.fillText(cur.sub, 0, 108);
    ctx.restore();
  }

  // Torn paper sheets flying away at 1.45s, 1.95s, 2.4s
  [1.45, 1.95, 2.4].forEach((t, i) => {
    if (sec > t && sec < t + 0.7) {
      const dt = sec - t;
      ctx.save();
      ctx.globalAlpha = clamp(1 - dt * 1.4, 0, 1);
      ctx.translate(310 + dt * (280 + i * 70), 680 + dt * 180);
      ctx.rotate(dt * (2.4 - i * 0.4));
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, -70, -55, 140, 110, 12);
      ctx.fill();
      ctx.restore();
    }
  });

  // Flatline ECG Crash Curve Card
  const chIn = sp(sec, 1.2);
  if (chIn > 0.01) {
    const drawP = clamp((sec - 1.35) / 1.45, 0, 1);
    ctx.save();
    ctx.translate(465, 1160);
    ctx.scale(chIn, chIn);
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -395, -225, 790, 450, 28);
    ctx.fill();

    drawAssetContain(ctx, assets.get('instagramLogoColor'), -345, -185, 54, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('VUES PAR HEURE · REEL INSTAGRAM', -272, -148);

    const gx = -345;
    const gy = -90;
    const gw = 690;
    const gh = 260;

    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    // Curve spikes fast then flatlines dead
    ctx.strokeStyle = c.igPink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    const steps = Math.floor(drawP * 48);
    for (let i = 0; i <= steps; i++) {
      const t = i / 48;
      const px = gx + gw * t;
      const spike = t < 0.16 ? Math.sin((t / 0.16) * Math.PI * 0.5) * 0.88 : 0.88 * Math.exp(-(t - 0.16) * 8.2);
      const py = gy + gh * (0.94 - spike);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (drawP > 0.72) {
      ctx.fillStyle = c.red;
      ctx.font = '900 50px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('ÉTEINT · 0 VUE', gx + gw - 16, gy + gh - 34);
    }
    ctx.restore();
  }

  drawStamp(ctx, '48H MAX', 745, 680, 6, c.red, sp(sec, 2.52));
}

/* 06 · 23.26–26.76s : "Une vidéo YouTube, elle continue d'exploser en vues 3 ans plus tard." */
function draw3YearsEvergreenScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;
  const sMain = sp(sec, 0.04);

  // Top Year Stepper Pills (2023 -> 2024 -> 2025 -> 2026)
  const years = ['2023', '2024', '2025', '2026'];
  years.forEach((yr, idx) => {
    const active = sec >= 0.4 + idx * 0.55;
    const ys = sp(sec, 0.15 + idx * 0.14);
    if (ys <= 0.01) return;
    ctx.save();
    ctx.translate(185 + idx * 235, 565);
    ctx.scale(ys, ys);
    ctx.fillStyle = active ? c.green : c.cardBg;
    ctx.strokeStyle = active ? c.green : c.cardBorder;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -95, -42, 190, 84, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#FFFFFF' : c.ink;
    ctx.font = '900 44px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(yr, 0, 2);
    ctx.restore();
  });

  // Main Evergreen Growth Card + Live 482K Odometer
  const views = Math.round(interpolate(sec, [0.45, 2.8], [1200, 482400], { easing: easeOutCubic }));
  ctx.save();
  ctx.translate(465, 1020);
  ctx.scale(sMain, sMain);
  ctx.fillStyle = c.cardBg;
  ctx.strokeStyle = c.green;
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, -395, -310, 790, 620, 30);
  ctx.fill();
  ctx.stroke();

  drawAssetContain(ctx, assets.get('youtubeLogoRed'), -345, -262, 64, 46);
  ctx.fillStyle = c.ink;
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Vidéo publiée en 2023', -266, -228);

  ctx.fillStyle = c.green;
  ctx.font = '900 94px "Barlow Condensed", sans-serif';
  ctx.fillText(`${Math.round(views / 1000)}K VUES`, -345, -124);

  // Exploding Green Evergreen Curve
  const prog = easeOutCubic(clamp((sec - 0.35) / 2.15, 0, 1));
  const gx = -345;
  const gy = -40;
  const gw = 690;
  const gh = 290;

  ctx.strokeStyle = 'rgba(22,163,74,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(gx, gy + i * 95);
    ctx.lineTo(gx + gw, gy + i * 95);
    ctx.stroke();
  }

  ctx.strokeStyle = c.green;
  ctx.lineWidth = 10;
  ctx.beginPath();
  const steps = Math.floor(prog * 44);
  for (let i = 0; i <= steps; i++) {
    const t = i / 44;
    const px = gx + gw * t;
    const py = gy + gh * (0.94 - 0.88 * Math.pow(t, 0.72));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Hand circle around top peak
  drawHandCircle(ctx, gx + gw - 70, gy + 26, 108, 46, clamp((sec - 2.35) / 0.55, 0, 1), c.red);
  ctx.restore();

  drawStamp(ctx, 'EVERGREEN', 655, 1345, -7, c.green, sp(sec, 2.82));
}

/* 07 · 26.76–30.58s : "Et côté format, YouTube récompense ton titre, ta miniature et la rétention." */
function drawFormatPackagingScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  const cards = [
    {
      num: '01',
      title: 'TITRE CHOC',
      metric: '+11.4% CTR',
      sub: 'Promesse claire au clic',
      col: c.blue,
      at: 0.95,
      y: 660,
    },
    {
      num: '02',
      title: 'MINIATURE 16:9',
      metric: 'VISUEL FORT',
      sub: 'Contraste & lecture instantanée',
      col: c.ytRed,
      at: 1.75,
      y: 940,
    },
    {
      num: '03',
      title: 'RÉTENTION',
      metric: '68% MOYEN',
      sub: 'Relances toutes les 30 sec',
      col: c.green,
      at: 2.58,
      y: 1220,
    },
  ];

  cards.forEach((card, i) => {
    const s = sp(sec, card.at, 320, 11);
    if (s <= 0.01) return;
    const xPos = 475 + (i % 2 === 0 ? -12 : 12);
    ctx.save();
    ctx.translate(xPos, card.y);
    ctx.scale(s, s);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = c.cardBg;
    drawRoundedRect(ctx, -390, -110, 780, 220, 26);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = card.col;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, -390, -110, 780, 220, 26);
    ctx.stroke();

    // Number badge
    ctx.fillStyle = card.col;
    drawRoundedRect(ctx, -350, -76, 84, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(card.num, -308, -38);

    ctx.textAlign = 'left';
    ctx.fillStyle = c.ink;
    ctx.font = '900 48px "Barlow Condensed", sans-serif';
    ctx.fillText(card.title, -242, -32);

    ctx.fillStyle = card.col;
    ctx.font = '900 52px "Barlow Condensed", sans-serif';
    ctx.fillText(card.metric, -350, 56);

    ctx.fillStyle = c.muted;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.sub, -350, 92);

    // Extra visual preview on the right of each card!
    if (i === 1) {
      drawAssetCover(ctx, assets.get('youtubePhoto'), 105, -76, 250, 152, 14);
    } else if (i === 2) {
      // Mini retention sparkline
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(115, -45);
      ctx.bezierCurveTo(185, -30, 255, 10, 345, 32);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FEF08A';
      drawRoundedRect(ctx, 115, -52, 230, 92, 14);
      ctx.fill();
      ctx.fillStyle = '#141414';
      ctx.font = '900 32px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TEST A/B ✓', 230, 4);
    }

    // Popping green check after reveal
    const chk = sp(sec, card.at + 0.42);
    if (chk > 0.01) {
      ctx.save();
      ctx.translate(356, -86);
      ctx.scale(chk, chk);
      ctx.fillStyle = c.green;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', 0, 9);
      ctx.restore();
    }
    ctx.restore();
  });
}

/* 08 · 30.58–34.37s : DARK STUDIO · "Instagram exige une table de mixage où chaque seconde frappe fort." */
function drawMixerPunchScene({ ctx, localFrame, assets }: SceneDrawCtx) {
  const sec = localFrame / FPS;
  const sMix = sp(sec, 0.04);

  // Beat Cadence Pills flashing across top (0.3s · 0.6s · 0.9s · 1.2s)
  const ticks = ['0.3s', '0.6s', '0.9s', '1.2s'];
  const activeTick = Math.floor(sec * 3.3) % ticks.length;
  ticks.forEach((tk, i) => {
    const hot = i === activeTick;
    ctx.save();
    ctx.translate(185 + i * 235, 555);
    ctx.fillStyle = hot ? '#E63946' : '#1E222B';
    drawRoundedRect(ctx, -95, -36, 190, 72, 16);
    ctx.fill();
    ctx.fillStyle = hot ? '#FFFFFF' : '#64748B';
    ctx.font = '800 34px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tk, 0, 12);
    ctx.restore();
  });

  // 5-Fader Dark Studio Console
  ctx.save();
  ctx.translate(465, 1020);
  ctx.scale(sMix, sMix);
  ctx.fillStyle = '#181B22';
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -395, -310, 790, 620, 30);
  ctx.fill();
  ctx.stroke();

  drawAssetContain(ctx, assets.get('instagramLogoColor'), -345, -264, 52, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('MIXAGE INSTAGRAM · 3+ CUTS/SEC', -275, -228);

  const faders = [
    { label: 'HOOK', base: 0.92, hot: true },
    { label: 'CUT', base: 0.84, hot: false },
    { label: 'SFX', base: 0.95, hot: true },
    { label: 'TEXTE', base: 0.8, hot: false },
    { label: 'LOOP', base: 0.9, hot: true },
  ];

  faders.forEach((f, idx) => {
    const enter = sp(sec, 0.25 + idx * 0.14);
    const bounce = Math.sin(sec * 11 + idx * 1.4) * 0.12;
    const lvl = clamp(f.base * clamp(enter, 0.15, 1) + bounce, 0.14, 0.95);
    drawMixerFader(ctx, -265 + idx * 132, 30, 355, lvl, f.label, f.hot);
  });

  // Live VU LED Bars along bottom
  for (let b = 0; b < 22; b++) {
    const h = 16 + Math.abs(Math.sin(sec * 14 + b * 0.7)) * 42;
    ctx.fillStyle = b > 16 ? '#E63946' : b > 11 ? '#FACC15' : '#16A34A';
    drawRoundedRect(ctx, -325 + b * 30, 275 - h, 18, h, 4);
    ctx.fill();
  }
  ctx.restore();

  drawStamp(ctx, 'FRAPPE FORT', 665, 1345, -7, '#E63946', sp(sec, 2.88));
}

/* 09 · 34.37–38.22s : "Maintenant, parlons argent. YouTube te verse des revenus AdSense passifs tous les mois grâce à la pub." */
function drawAdsensePassiveScene({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  // Falling € Coins burst on "parlons argent" (0.65–2.2s)
  if (sec > 0.55) {
    for (let i = 0; i < 14; i++) {
      const t = (sec - 0.55 + i * 0.11) % 1.4;
      const cx = 110 + ((i * 79) % 860);
      const cy = 470 + t * 560;
      ctx.save();
      ctx.globalAlpha = clamp(1 - t * 0.65, 0, 0.85);
      ctx.fillStyle = c.yellow;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141414';
      ctx.font = '800 24px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('€', cx, cy + 8);
      ctx.restore();
    }
  }

  // Main YouTube AdSense Split-Flap Dashboard
  const sMain = sp(sec, 0.2);
  const amt = Math.round(interpolate(sec, [1.55, 3.05], [0, 4280], { easing: easeOutCubic }));
  ctx.save();
  ctx.translate(465, 930);
  ctx.scale(sMain, sMain);
  ctx.fillStyle = c.cardBg;
  ctx.strokeStyle = c.cardBorder;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -395, -310, 790, 620, 30);
  ctx.fill();
  ctx.stroke();

  drawAssetContain(ctx, assets.get('youtubeLogoRed'), -345, -264, 62, 44);
  ctx.fillStyle = c.ink;
  ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Revenus YouTube AdSense', -266, -230);

  drawSplitFlapTile(ctx, 0, -90, 560, 152, `${amt.toLocaleString('fr-FR')} €`, true);

  // 6 Monthly Bars growing sequentially
  const months = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN'];
  const vals = [0.42, 0.56, 0.51, 0.72, 0.84, 0.96];
  months.forEach((m, i) => {
    const bs = clamp((sec - 1.65 - i * 0.14) / 0.4, 0, 1);
    const bh = 185 * vals[i] * easeOutCubic(bs);
    const bx = -305 + i * 112;
    ctx.fillStyle = i === 5 ? c.green : '#1E293B';
    drawRoundedRect(ctx, bx, 215 - bh, 74, Math.max(8, bh), 10);
    ctx.fill();
    ctx.fillStyle = c.muted;
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(m, bx + 37, 250);
  });
  ctx.restore();

  drawStamp(ctx, 'PASSIF · PUB', 670, 1295, -6, c.green, sp(sec, 3.12));
}

/* 10 · 38.22–44.12s : DARK STUDIO · "Instagram ne paie pas tes vues, mais finance contrats marques et ventes en DM." */
function drawIgDealsDmScene({ ctx, localFrame, assets }: SceneDrawCtx) {
  const sec = localFrame / FPS;

  // Phase A (0.0–1.95s): "1,2M VUES = 0 €" X-ed out!
  const exitA = clamp((sec - 1.85) / 0.25, 0, 1);
  if (exitA < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - exitA;
    ctx.translate(540, 820);
    ctx.scale(sp(sec, 0.06), sp(sec, 0.06));
    ctx.fillStyle = '#181B22';
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, -380, -170, 760, 340, 28);
    ctx.fill();
    ctx.stroke();

    drawAssetContain(ctx, assets.get('instagramLogoColor'), -330, -125, 62, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 72px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1,2M VUES  →  0 €', 0, 10);
    ctx.fillStyle = '#F87171';
    ctx.font = '700 26px "IBM Plex Mono", monospace';
    ctx.fillText('PAS DE RÉMUNÉRATION VUES', 0, 78);

    // Big Red X slamming across
    if (sec > 0.85) {
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-260, -90);
      ctx.lineTo(260, 90);
      ctx.moveTo(260, -90);
      ctx.lineTo(-260, 90);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase B (1.92–5.90s): 3 Sponsor Envelopes + Live iPhone DM Stripe Notifications Cascade!
  const deals = [
    { name: 'Contrat Marque #1', amt: '+1 500 €', y: 650, at: 2.02 },
    { name: 'Contrat Marque #2', amt: '+950 €', y: 805, at: 2.45 },
    { name: 'Partenariat Pro', amt: '+2 400 €', y: 960, at: 2.88 },
  ];
  deals.forEach((d) => {
    const ds = sp(sec, d.at, 320, 11);
    if (ds <= 0.01) return;
    ctx.save();
    ctx.translate(295, d.y);
    ctx.scale(ds, ds);
    ctx.fillStyle = '#E5C697';
    drawRoundedRect(ctx, -230, -64, 460, 128, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -212, -46, 424, 92, 12);
    ctx.fill();
    ctx.fillStyle = '#141414';
    ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.name, -188, 8);
    ctx.fillStyle = '#16A34A';
    ctx.font = '900 36px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(d.amt, 192, 12);
    ctx.restore();
  });

  // Right Side: iPhone DM + Rapid Stripe Payment Notifications (3.55s+)
  const phoneIn = sp(sec, 3.5);
  if (phoneIn > 0.01) {
    ctx.save();
    ctx.translate(770, 935);
    ctx.scale(phoneIn, phoneIn);
    drawPhoneShell(ctx, -195, -365, 390, 730, '#0F1117', (sx, sy, sw, sh) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Messages Privés (DM)', sx + 22, sy + 72);

      // Chat bubble 1
      ctx.fillStyle = '#272B36';
      drawRoundedRect(ctx, sx + 20, sy + 106, sw - 90, 74, 18);
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('« Dispo pour le pack ? »', sx + 38, sy + 150);

      // Chat bubble 2
      ctx.fillStyle = '#E1306C';
      drawRoundedRect(ctx, sx + 68, sy + 196, sw - 88, 70, 18);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('« Lien envoyé ! »', sx + 88, sy + 239);

      // Rapid Stripe-style DM Close notifications cascading 3x/sec!
      const notifs = [
        { amt: '+490 €', sub: 'Vente DM #412', at: 3.95 },
        { amt: '+490 €', sub: 'Vente DM #413', at: 4.35 },
        { amt: '+980 €', sub: 'Pack Pro #414', at: 4.75 },
        { amt: '+490 €', sub: 'Vente DM #415', at: 5.12 },
      ];
      notifs.forEach((n, idx) => {
        const ns = sp(sec, n.at, 340, 11);
        if (ns <= 0.01) return;
        const ny = sy + 298 + idx * 86;
        ctx.save();
        ctx.translate(sx + sw / 2, ny + 34);
        ctx.scale(ns, ns);
        ctx.fillStyle = '#181B22';
        ctx.strokeStyle = '#16A34A';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -sw / 2 + 18, -32, sw - 36, 68, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#16A34A';
        ctx.font = '900 32px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(n.amt, -sw / 2 + 38, 10);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 18px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(n.sub, sw / 2 - 38, 8);
        ctx.restore();
      });
    });
    ctx.restore();
  }

  drawStamp(ctx, 'DM CLOSÉ', 340, 1220, -6, '#FACC15', sp(sec, 5.15));
}

/* 11 · 44.12–52.05s : "L'erreur fatale : recycler à l'arrache / vieux logo / intro 12s. L'algo broie ça." */
function drawShredderErrorScene({ ctx, localFrame, theme }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;

  const cards = [
    { label: 'REPOST BRUT', sub: 'Copier-coller', x: 225, dropAt: 1.55, fallAt: 5.55 },
    { label: 'VIEUX LOGO', sub: 'Filigrane visible', x: 540, dropAt: 3.15, fallAt: 5.8 },
    { label: 'INTRO 12 SEC', sub: 'Trop lente', x: 855, dropAt: 4.55, fallAt: 6.05 },
  ];

  cards.forEach((card) => {
    const enter = sp(sec, card.dropAt);
    if (enter <= 0.01) return;
    const fall = clamp((sec - card.fallAt) / 0.85, 0, 1);
    const cy = lerp(680, 1060, easeInOutCubic(fall));
    if (cy < 970) {
      ctx.save();
      ctx.translate(card.x, cy);
      ctx.scale(enter, enter);
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, -135, -90, 270, 180, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.red;
      ctx.font = '900 34px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(card.label, 0, -6);
      ctx.fillStyle = '#334155';
      ctx.font = '600 20px "IBM Plex Mono", monospace';
      ctx.fillText(card.sub, 0, 36);
      ctx.restore();
    }
  });

  // Heavy Spinning Shredder teeth chewing
  const speed = sec > 5.4 ? sec * 3.8 : sec * 0.7;
  drawMechanicalShredder(ctx, 540, 960, 860, speed);

  // Paper shreds raining down after 5.95s!
  if (sec > 5.95) {
    const dt = sec - 5.95;
    for (let s = 0; s < 26; s++) {
      const px = 170 + ((s * 61) % 740);
      const py = 1005 + dt * (190 + (s % 5) * 65);
      if (py < 1580) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(dt * (s % 2 === 0 ? 4 : -4));
        ctx.fillStyle = s % 3 === 0 ? c.red : '#CBD5E1';
        ctx.fillRect(-10, -28, 20, 56);
        ctx.restore();
      }
    }
  }

  drawStamp(ctx, 'BROYÉ !', 540, 690, -7, c.red, sp(sec, 6.45));
}

/* 12 · 52.05–63.34s : FUNNEL (0–7.4s) -> INTERACTIVE STORY POLL & HEARTS CTA (7.4–11.3s) */
function drawFunnelCtaScene({ ctx, localFrame, globalFrame, theme, assets }: SceneDrawCtx) {
  const c = ytPalette(theme);
  const sec = localFrame / FPS;
  const videoSec = globalFrame / FPS;
  const toPoll = clamp((sec - 7.3) / 0.35, 0, 1);

  // Part A (0.0–7.5s): Animated Funnel + Trust Gauge 3.4 -> 9.4/10
  if (toPoll < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - toPoll;
    ctx.translate(0, -toPoll * 120);

    const fIn = sp(sec, 0.06);
    ctx.save();
    ctx.translate(465, 860);
    ctx.scale(fIn, fIn);
    ctx.fillStyle = c.cardBg;
    ctx.strokeStyle = c.cardBorder;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -395, -320, 790, 640, 30);
    ctx.fill();
    ctx.stroke();

    // Funnel shape
    ctx.fillStyle = c.softBg;
    ctx.beginPath();
    ctx.moveTo(-290, -210);
    ctx.lineTo(290, -210);
    ctx.lineTo(95, 70);
    ctx.lineTo(95, 195);
    ctx.lineTo(-95, 195);
    ctx.lineTo(-95, 70);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 30 animated subscriber particles pouring rapidly from IG top to YT base
    for (let i = 0; i < 30; i++) {
      const t = ((sec * 0.65 + i * 0.036) % 1);
      const py = lerp(-245, 225, t);
      const spread = t < 0.64 ? lerp(230, 50, t / 0.64) : 34;
      const px = Math.sin(i * 2.1 + t * 6) * spread;
      ctx.fillStyle = t > 0.6 ? c.ytRed : c.igPink;
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom YouTube tank
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -290, 190, 580, 108, 18);
    ctx.fill();
    drawAssetCover(ctx, assets.get('customVideoClip'), -274, 204, 130, 80, 10, videoSec);
    drawAssetContain(ctx, assets.get('youtubeLogoRed'), -125, 222, 54, 42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('AUDIENCE FIDÈLE YOUTUBE', -58, 254);
    ctx.restore();

    // Trust Meter climbing 3.4 -> 9.4/10
    const score = interpolate(sec, [4.6, 6.9], [3.4, 9.4], { easing: easeOutCubic });
    ctx.save();
    ctx.translate(455, 1330);
    ctx.scale(sp(sec, 0.35), sp(sec, 0.35));
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -375, -80, 750, 160, 24);
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE DE CONFIANCE HYBRIDE', -335, -30);
    ctx.fillStyle = score > 7 ? c.green : c.yellow;
    ctx.font = '900 72px "Barlow Condensed", sans-serif';
    ctx.fillText(`${score.toFixed(1)} / 10`, -335, 50);

    ctx.fillStyle = '#272B36';
    drawRoundedRect(ctx, -40, 12, 370, 28, 14);
    ctx.fill();
    ctx.fillStyle = score > 7 ? c.green : c.red;
    drawRoundedRect(ctx, -40, 12, 370 * (score / 10), 28, 14);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // Part B (7.4–11.29s): Interactive Story Poll + Tap Cursor + Flying Hearts + Comment CTA
  const pollIn = sp(sec, 7.42, 320, 11);
  if (pollIn > 0.01) {
    const voted = sec >= 8.75;
    const ytPct = voted ? Math.round(interpolate(sec, [8.75, 9.6], [50, 62])) : 50;
    const igPct = 100 - ytPct;

    ctx.save();
    ctx.translate(465, 890);
    ctx.scale(pollIn, pollIn);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.fillStyle = c.cardBg;
    drawRoundedRect(ctx, -380, -245, 760, 490, 32);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#14161B';
    ctx.beginPath();
    ctx.roundRect(-380, -245, 760, 118, [32, 32, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 46px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TU MISES SUR QUI EN 2026 ?', 0, -170);

    // YouTube Bar
    ctx.fillStyle = '#F1F5F9';
    drawRoundedRect(ctx, -320, -76, 640, 116, 20);
    ctx.fill();
    if (voted) {
      ctx.fillStyle = 'rgba(255,0,0,0.2)';
      drawRoundedRect(ctx, -320, -76, 640 * (ytPct / 100), 116, 20);
      ctx.fill();
    }
    drawAssetContain(ctx, assets.get('youtubeLogoRed'), -288, -38, 56, 42);
    ctx.fillStyle = '#141414';
    ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('YouTube', -210, -4);
    if (voted) {
      ctx.textAlign = 'right';
      ctx.fillStyle = c.ytRed;
      ctx.font = '900 46px "Barlow Condensed", sans-serif';
      ctx.fillText(`${ytPct}%`, 290, 0);
    }

    // Instagram Bar
    ctx.fillStyle = '#F1F5F9';
    drawRoundedRect(ctx, -320, 74, 640, 116, 20);
    ctx.fill();
    if (voted) {
      ctx.fillStyle = 'rgba(225,48,108,0.2)';
      drawRoundedRect(ctx, -320, 74, 640 * (igPct / 100), 116, 20);
      ctx.fill();
    }
    drawAssetContain(ctx, assets.get('instagramLogoColor'), -288, 108, 50, 50);
    ctx.fillStyle = '#141414';
    ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Instagram', -210, 144);
    if (voted) {
      ctx.textAlign = 'right';
      ctx.fillStyle = c.igPink;
      ctx.font = '900 46px "Barlow Condensed", sans-serif';
      ctx.fillText(`${igPct}%`, 290, 148);
    }

    if (sec > 7.9 && sec < 9.3) {
      const cx = interpolate(sec, [7.9, 8.7], [240, 40], { easing: easeInOutCubic });
      const cy = interpolate(sec, [7.9, 8.7], [180, -14], { easing: easeInOutCubic });
      drawCursor(ctx, cx, cy, clamp((sec - 8.7) / 0.3, 0, 1));
    }
    ctx.restore();

    // Floating hearts + Comment Pill
    if (voted) {
      const hdt = sec - 8.75;
      for (let h = 0; h < 18; h++) {
        const hx = 170 + ((h * 63) % 640);
        const hy = 1520 - hdt * (290 + (h % 4) * 85);
        if (hy > 460) {
          ctx.fillStyle = h % 2 === 0 ? c.red : c.igPink;
          ctx.font = '700 46px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('♥', hx, hy);
        }
      }
    }

    const ctaS = sp(sec, 9.85);
    if (ctaS > 0.01) {
      ctx.save();
      ctx.translate(455, 1300);
      ctx.scale(ctaS, ctaS);
      ctx.fillStyle = '#14161B';
      drawRoundedRect(ctx, -330, -60, 660, 120, 60);
      ctx.fill();
      ctx.strokeStyle = c.yellow;
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, -330, -60, 660, 120, 60);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 42px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VOTE JUSTE EN COMMENTAIRE !', 0, 14);
      ctx.restore();
    }
  }
}
