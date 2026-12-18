import {
  drawFolderIcon,
  drawMacWindow,
  drawMagnifyingGlass,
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
  drawFastCardShadow,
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

function cgPalette(theme: ThemeVariant) {
  const dark = theme === 'studio';
  return {
    dark,
    cardBg: dark ? '#1A1D24' : '#FFFFFF',
    cardBorder: dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)',
    ink: dark ? '#F8FAFC' : '#141414',
    muted: dark ? '#94A3B8' : '#64748B',
    softBg: dark ? '#242832' : '#F4F1EA',
    red: '#E63946',
    yellow: '#FACC15',
    blue: '#2563EB',
    emerald: '#10A37F',
    green: '#16A34A',
    stripe: '#635BFF',
    shadow: dark ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,42,0.14)',
  };
}

/** Snappy spring driven by EXACT real seconds inside the scene */
function sp(sec: number, atSec: number, stiffness = 310, damping = 12): number {
  return spring(Math.round(sec * FPS), Math.round(atSec * FPS), { stiffness, damping });
}

export function drawChatgptGoogleScene(sceneId: string, params: SceneDrawCtx): void {
  switch (sceneId) {
    case 'cg-hook':
      return drawCgBrowserClashHook(params);
    case 'cg-zeroclick':
      return drawCgZeroClickGrid(params);
    case 'cg-aioverview':
      return drawCgAiOverviewPress(params);
    case 'cg-cost':
      return drawCgPowerTowersAndGpu(params);
    case 'cg-geo':
      return drawCgSeoTrashToGeoNodes(params);
    case 'cg-business':
      return drawCgAdsMachineVsStripe(params);
    case 'cg-adoption':
      return drawCgBalanceBeamKanban(params);
    case 'cg-cta':
      return drawCgSpotlightVoteCta(params);
  }
}

/* ============================================================================
 * 01 · 0.00–9.00s : VINTAGE GOOGLE 20 ANS + 10 LIENS BARRÉS -> CHATGPT 1 SEC
 * "Pendant 20 ans, quand tu posais une question, Google t'affichait 10 liens
 *  bleus remplis de pub. Aujourd'hui, l'IA te donne une seule réponse, en 1s."
 * ============================================================================ */
function drawCgBrowserClashHook({ ctx, localFrame, globalFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;
  const videoSec = globalFrame / FPS;

  // Phase A (0.0 – 5.2s): Live Safari Google browser + 20-year spinning year badge + 10 blue links cascade
  const exitA = clamp((sec - 4.95) / 0.3, 0, 1);
  if (exitA < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - exitA;
    ctx.translate(-exitA * 220, 0);

    // Top 20-Year Spinning Counter Badge ("2006 -> 2026")
    const yrS = sp(sec, 0.08);
    const yrVal = Math.round(interpolate(sec, [0.15, 1.35], [2006, 2026], { easing: easeOutCubic }));
    ctx.save();
    ctx.translate(295, 535);
    ctx.scale(yrS, yrS);
    drawFastCardShadow(ctx, -195, -44, 390, 88, 22, 8, c.shadow);
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -195, -44, 390, 88, 22);
    ctx.fill();
    ctx.fillStyle = c.yellow;
    ctx.font = '800 32px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('20 ANS', -160, 11);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 46px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${yrVal}`, 160, 15);
    ctx.restore();

    // Classic Google macOS Browser Window
    const winIn = sp(sec, 0.05);
    ctx.save();
    ctx.translate(540, 1020);
    ctx.scale(winIn, winIn);
    drawFastCardShadow(ctx, -440, -390, 880, 780, 26, 14, c.shadow);
    drawMacWindow(ctx, -440, -390, 880, 780, 'https://www.google.fr/search', false, (cx, cy, cw, ch) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx, cy, cw, ch);

      // Search box with live typing
      const q = 'meilleur logiciel montage ?';
      const typed = q.slice(0, Math.min(q.length, Math.floor(Math.max(0, sec - 0.5) * 18)));
      ctx.fillStyle = '#F1F5F9';
      drawRoundedRect(ctx, cx + 32, cy + 24, cw - 64, 68, 34);
      ctx.fill();
      ctx.strokeStyle = sec > 1.8 ? c.blue : '#CBD5E1';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, cx + 32, cy + 24, cw - 64, 68, 34);
      ctx.stroke();

      drawAssetContain(ctx, assets.get('googleLogo'), cx + 54, cy + 40, 36, 36);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(typed + (Math.floor(sec * 6) % 2 === 0 ? '|' : ''), cx + 106, cy + 67);

      // Rapid cascade of 10 blue links + yellow AD badges (2.25s -> 3.9s)
      for (let i = 0; i < 8; i++) {
        const at = 2.15 + i * 0.14;
        const ls = sp(sec, at, 360, 14);
        if (ls <= 0.01) continue;
        const ly = cy + 114 + i * 72;
        const isAd = i < 3;
        ctx.save();
        ctx.translate(cx + cw / 2, ly + 30);
        ctx.scale(clamp(ls, 0.7, 1.04), clamp(ls, 0.7, 1.04));
        ctx.fillStyle = isAd ? '#FEF9C3' : '#EFF6FF';
        drawRoundedRect(ctx, -cw / 2 + 32, -29, cw - 64, 58, 12);
        ctx.fill();
        ctx.strokeStyle = isAd ? '#EAB308' : '#93C5FD';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -cw / 2 + 32, -29, cw - 64, 58, 12);
        ctx.stroke();

        ctx.fillStyle = isAd ? '#A16207' : '#1D4ED8';
        ctx.font = '800 20px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(isAd ? 'PUB' : `#${i + 1}`, -cw / 2 + 52, 7);

        ctx.fillStyle = isAd ? '#713F12' : '#1E40AF';
        ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          isAd ? `Annonce sponsorisée · Lien ${i + 1}` : `https://blog-seo-${i}.fr/top-10...`,
          -cw / 2 + 128,
          8,
        );
        ctx.restore();
      }

      // Live search cursor clicking search bar
      if (sec > 0.3 && sec < 2.2) {
        const curX = interpolate(sec, [0.3, 1.4], [cx + cw - 90, cx + cw - 120], { easing: easeInOutCubic });
        const curY = interpolate(sec, [0.3, 1.4], [cy + 280, cy + 62], { easing: easeInOutCubic });
        drawCursor(ctx, curX, curY, clamp((sec - 1.45) / 0.3, 0, 1));
      }

      // Giant Red X Slashing ALL 10 blue links at 3.95s!
      const slash = clamp((sec - 3.85) / 0.32, 0, 1);
      if (slash > 0) {
        ctx.strokeStyle = c.red;
        ctx.lineWidth = 24;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + 80, cy + 120);
        ctx.lineTo(lerp(cx + 80, cx + cw - 80, slash), lerp(cy + 120, cy + ch - 40, slash));
        ctx.moveTo(cx + cw - 80, cy + 120);
        ctx.lineTo(lerp(cx + cw - 80, cx + 80, slash), lerp(cy + 120, cy + ch - 40, slash));
        ctx.stroke();
      }
    });
    ctx.restore();

    // Sweeping Magnifying Glass scanning the ads (3.1s – 4.3s)
    if (sec > 2.95 && sec < 4.4) {
      const mx = interpolate(sec, [2.95, 4.1], [230, 790], { easing: easeInOutCubic });
      const my = interpolate(sec, [2.95, 4.1], [920, 780], { easing: easeInOutCubic });
      drawMagnifyingGlass(ctx, mx, my, 92, 34);
    }

    drawStamp(ctx, 'TROP DE PUB', 540, 1280, -7, c.red, sp(sec, 4.15));
    ctx.restore();
  }

  // Phase B (5.05 – 9.00s): Sleek dark AI Window snapping open + Live streaming answer + Brass 1.0s Timer!
  const aiIn = sp(sec, 5.08, 320, 12);
  if (aiIn > 0.01) {
    ctx.save();
    ctx.translate(540, 880);
    ctx.scale(aiIn, aiIn);
    drawFastCardShadow(ctx, -440, -320, 880, 640, 26, 14, 'rgba(0,0,0,0.34)');
    drawMacWindow(ctx, -440, -320, 880, 640, 'chatgpt.com · Réponse IA', true, (cx, cy, cw, ch) => {
      ctx.fillStyle = '#0F1117';
      ctx.fillRect(cx, cy, cw, ch);

      // Live ChatGPT Website capture framed on top
      drawAssetCover(ctx, assets.get('chatgptSiteShot'), cx + 28, cy + 24, cw - 56, 250, 16, videoSec);

      // Glowing Emerald streaming answer box
      const boxS = sp(sec, 5.65);
      if (boxS > 0.01) {
        ctx.save();
        ctx.translate(cx + cw / 2, cy + 410);
        ctx.scale(boxS, boxS);
        ctx.fillStyle = '#181C24';
        drawRoundedRect(ctx, -cw / 2 + 28, -110, cw - 56, 220, 20);
        ctx.fill();
        ctx.strokeStyle = c.emerald;
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, -cw / 2 + 28, -110, cw - 56, 220, 20);
        ctx.stroke();

        drawAssetContain(ctx, assets.get('openaiLogoDark'), -cw / 2 + 54, -84, 52, 52);
        ctx.fillStyle = c.emerald;
        ctx.font = '800 22px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('● RÉPONSE DIRECTE SANS PUB', -cw / 2 + 122, -49);

        const ans = 'Voici le seul choix adapté à ton besoin.';
        const len = Math.min(ans.length, Math.floor(Math.max(0, sec - 5.9) * 28));
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(ans.slice(0, len) + (len < ans.length ? '▌' : ''), -cw / 2 + 54, 18);

        // Verified tag
        if (sec > 7.1) {
          ctx.fillStyle = c.emerald;
          drawRoundedRect(ctx, -cw / 2 + 54, 48, 250, 42, 10);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 20px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('✓ 1 SEULE RÉPONSE', -cw / 2 + 179, 76);
        }
        ctx.restore();
      }
    });
    ctx.restore();

    // Bottom Giant Split-Flap Timer: 10.0s -> 1.0s!
    const tIn = sp(sec, 6.75);
    if (tIn > 0.01) {
      const secsLeft = Math.max(1, Math.round(interpolate(sec, [6.85, 7.95], [10, 1], { easing: easeOutCubic })));
      ctx.save();
      ctx.translate(310, 1345);
      ctx.scale(tIn, tIn);
      drawSplitFlapTile(ctx, 0, 0, 340, 152, `${secsLeft}.0 SEC`, true);
      ctx.restore();
    }

    drawStamp(ctx, 'FINI LE TRI', 665, 1345, -6, c.yellow, sp(sec, 7.85));
  }
}

/* ============================================================================
 * 02 · 9.00–14.58s (DARK) : JOURNAL HISTORIQUE + GRILLE 100 VISITEURS (65% X)
 * "Résultat historique : plus de 65 % des recherches s'arrêtent maintenant
 *  sans un seul clic vers un site web."
 * ============================================================================ */
function drawCgZeroClickGrid({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;

  // Giant Split-Flap Odometer racing 00% -> 65%
  const topS = sp(sec, 0.08);
  const pct = Math.min(65, Math.round(interpolate(sec, [0.95, 3.05], [0, 65], { easing: easeOutCubic })));
  ctx.save();
  ctx.translate(320, 560);
  ctx.scale(topS, topS);
  drawSplitFlapTile(ctx, 0, 0, 310, 146, `${String(pct).padStart(2, '0')} %`, true);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RECHERCHES SANS CLIC', 0, 102);
  ctx.restore();

  // Top-right Top 3 AI Orbit Chips
  const aiChips = [
    { name: 'ChatGPT', share: '81%', logo: 'openaiLogoDark' as const, col: c.emerald, y: 515, at: 0.35 },
    { name: 'Perplexity', share: '12%', logo: 'perplexityLogo' as const, col: '#38BDF8', y: 590, at: 0.65 },
    { name: 'Gemini', share: '7%', logo: 'geminiLogo' as const, col: c.blue, y: 665, at: 0.95 },
  ];
  aiChips.forEach((chip) => {
    const cs = sp(sec, chip.at, 340, 12);
    if (cs <= 0.01) return;
    ctx.save();
    ctx.translate(765, chip.y);
    ctx.scale(cs, cs);
    ctx.fillStyle = '#1E222B';
    drawRoundedRect(ctx, -185, -28, 370, 56, 14);
    ctx.fill();
    ctx.strokeStyle = chip.col;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -185, -28, 370, 56, 14);
    ctx.stroke();
    drawAssetContain(ctx, assets.get(chip.logo), -164, -18, 36, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(chip.name, -114, 8);
    ctx.fillStyle = chip.col;
    ctx.font = '900 30px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(chip.share, 164, 10);
    ctx.restore();
  });

  // Main 10x10 = 100 Searches Grid: 65 flip to RED X (zero click) in diagonal wave!
  const gridS = sp(sec, 0.25);
  ctx.save();
  ctx.translate(480, 1070);
  ctx.scale(gridS, gridS);
  drawFastCardShadow(ctx, -395, -295, 790, 590, 28, 12, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = '#181B22';
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -395, -295, 790, 590, 28);
  ctx.fill();
  ctx.stroke();

  const litRed = Math.min(65, Math.floor(Math.max(0, sec - 0.95) * 32));
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('100 RECHERCHES EN DIRECT', -345, -242);
  ctx.fillStyle = c.red;
  ctx.textAlign = 'right';
  ctx.fillText(`${litRed} STOP (0 CLIC)`, 345, -242);

  let idx = 0;
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 10; col++) {
      const gx = -315 + col * 70;
      const gy = -188 + r * 44;
      const isZero = idx < litRed;
      const pop = isZero ? sp(sec, 0.95 + idx * 0.028, 380, 11) : 1;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(clamp(pop, 0.6, 1.2), clamp(pop, 0.6, 1.2));
      ctx.fillStyle = isZero ? c.red : '#2E3440';
      drawRoundedRect(ctx, -26, -16, 52, 32, 8);
      ctx.fill();
      if (isZero) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 18px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✕', 0, 6);
      } else {
        ctx.fillStyle = '#64748B';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      idx += 1;
    }
  }
  ctx.restore();

  drawStamp(ctx, 'ZÉRO CLIC', 595, 1405, -6, c.red, sp(sec, 3.9));
}

/* ============================================================================
 * 03 · 14.58–22.68s : CHUTE -42% -> PRESSE HYDRAULIQUE GEMINI SUR MOBILE GOOGLE
 * "Pour survivre à cette chute, Google a dû réagir. Il insère désormais son bloc
 *  Gemini tout en haut de ton téléphone, écrasant tous les résultats classiques."
 * ============================================================================ */
function drawCgAiOverviewPress({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;

  // Phase A (0.0 – 2.8s): Traffic Crash Card + Googleplex Polaroid
  const shiftPhone = clamp((sec - 2.6) / 0.35, 0, 1);

  if (shiftPhone < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - shiftPhone;
    ctx.translate(0, -shiftPhone * 100);

    const cardS = sp(sec, 0.08);
    ctx.save();
    ctx.translate(540, 900);
    ctx.scale(cardS, cardS);
    drawFastCardShadow(ctx, -430, -320, 860, 640, 28, 12, c.shadow);
    drawMacWindow(ctx, -430, -320, 860, 640, 'analytics.google.com · Trafic Web', false, (cx, cy, cw, ch) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx, cy, cw, ch);

      const dropP = easeOutCubic(clamp((sec - 0.35) / 1.45, 0, 1));
      ctx.fillStyle = '#64748B';
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('VISITES ORGANIQUES · SITES WEB', cx + 38, cy + 54);

      ctx.fillStyle = c.red;
      ctx.font = '900 94px "Barlow Condensed", sans-serif';
      ctx.fillText(`-${Math.round(dropP * 42)} %`, cx + 38, cy + 150);

      // Crashing Red Line Graph
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 10;
      ctx.beginPath();
      const steps = Math.floor(dropP * 36);
      for (let i = 0; i <= steps; i++) {
        const t = i / 36;
        const px = cx + 40 + (cw - 80) * t;
        const py = cy + 200 + Math.pow(t, 1.55) * 280 + Math.sin(t * 18) * 14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Googleplex Photo Polaroid pinned top-right
      drawAssetCover(ctx, assets.get('googlePhoto'), cx + cw - 290, cy + 32, 250, 175, 16);
    });
    ctx.restore();

    drawStamp(ctx, 'RIPOSTE', 540, 1300, -7, c.blue, sp(sec, 1.75));
    ctx.restore();
  }

  // Phase B (2.72 – 8.10s): iPhone Google + Hydraulic Gemini AI Overview crushing blue links off screen!
  const phIn = sp(sec, 2.7, 300, 12);
  if (phIn > 0.01) {
    const crushP = easeOutCubic(clamp((sec - 3.95) / 2.2, 0, 1));
    const geminiH = lerp(0, 320, crushP);
    const pushDown = crushP * 355;

    ctx.save();
    ctx.translate(455, 995);
    ctx.scale(phIn, phIn);
    drawPhoneShell(ctx, -235, -425, 470, 850, '#FFFFFF', (sx, sy, sw, sh) => {
      // Search header
      ctx.fillStyle = '#F1F5F9';
      drawRoundedRect(ctx, sx + 22, sy + 48, sw - 44, 62, 31);
      ctx.fill();
      drawAssetContain(ctx, assets.get('googleLogo'), sx + 40, sy + 64, 30, 30);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('quel pc acheter 2026 ?', sx + 82, sy + 86);

      // Classic websites getting squashed & shoved OFF the bottom of the screen!
      for (let i = 0; i < 4; i++) {
        const ly = sy + 138 + i * 116 + pushDown;
        if (ly > sy + sh) continue;
        const squash = clamp(1 - crushP * 0.22, 0.72, 1);
        ctx.save();
        ctx.translate(sx + sw / 2, ly + 48);
        ctx.scale(1, squash);
        ctx.fillStyle = '#F8FAFC';
        drawRoundedRect(ctx, -sw / 2 + 22, -48, sw - 44, 96, 14);
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -sw / 2 + 22, -48, sw - 44, 96, 14);
        ctx.stroke();

        ctx.fillStyle = '#1D4ED8';
        ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Site classique #${i + 1}`, -sw / 2 + 42, -8);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 18px "IBM Plex Mono", monospace';
        ctx.fillText('repoussé ↓ ↓ ↓', -sw / 2 + 42, 26);
        ctx.restore();
      }

      // Hydraulic Gemini Block slamming down from the top!
      if (crushP > 0.02) {
        ctx.fillStyle = '#DBEAFE';
        drawRoundedRect(ctx, sx + 22, sy + 128, sw - 44, geminiH, 20);
        ctx.fill();
        ctx.strokeStyle = c.blue;
        ctx.lineWidth = 5;
        drawRoundedRect(ctx, sx + 22, sy + 128, sw - 44, geminiH, 20);
        ctx.stroke();

        if (geminiH > 140) {
          drawAssetContain(ctx, assets.get('geminiLogo'), sx + 44, sy + 150, 44, 44);
          ctx.fillStyle = '#1E3A8A';
          ctx.font = '800 28px "Barlow Condensed", sans-serif';
          ctx.fillText('APERÇU IA GEMINI', sx + 102, sy + 182);

          const lines = [
            '• Synthèse directe par IA',
            '• Comparatif instantané',
            '• Sans visiter aucun site',
          ];
          lines.forEach((ln, idx) => {
            if (sec > 4.4 + idx * 0.45) {
              ctx.fillStyle = '#1E293B';
              ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(ln, sx + 44, sy + 240 + idx * 46);
            }
          });
        }
      }
    });
    ctx.restore();

    // Right-side Warning Arrow + -42% Badge
    const warnS = sp(sec, 5.45);
    if (warnS > 0.01) {
      ctx.save();
      ctx.translate(820, 960);
      ctx.scale(warnS, warnS);
      ctx.fillStyle = '#14161B';
      drawRoundedRect(ctx, -110, -155, 220, 310, 24);
      ctx.fill();
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, -110, -155, 220, 310, 24);
      ctx.stroke();
      ctx.fillStyle = c.red;
      ctx.font = '900 72px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↓', 0, -48);
      ctx.fillText('-42%', 0, 40);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.fillText('CLICS SEO', 0, 108);
      ctx.restore();
    }

    drawStamp(ctx, 'ÉCRASÉS', 485, 1345, -6, c.yellow, sp(sec, 6.25));
  }
}

/* ============================================================================
 * 04 · 22.68–31.30s (DARK) : COMPTEUR FACTURE -> TOURS ×10 (0.3 vs 2.9 Wh) + GPU
 * "Mais ce confort cache une facture énorme. Une seule réponse générée par
 *  ChatGPT consomme presque 10 fois plus d'énergie et de serveurs qu'une
 *  simple recherche Google."
 * ============================================================================ */
function drawCgPowerTowersAndGpu({ ctx, localFrame, assets }: SceneDrawCtx) {
  const sec = localFrame / FPS;

  // Top Header Electric Meter Gauge
  const meterS = sp(sec, 0.06);
  const kwh = interpolate(sec, [0.3, 5.4], [0.3, 2.9], { easing: easeOutCubic });
  ctx.save();
  ctx.translate(540, 560);
  ctx.scale(meterS, meterS);
  ctx.fillStyle = '#1C2029';
  drawRoundedRect(ctx, -430, -86, 860, 172, 24);
  ctx.fill();
  ctx.strokeStyle = sec > 4.2 ? '#E63946' : 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -430, -86, 860, 172, 24);
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FACTURE ÉLECTRIQUE / REQUÊTE', -385, -24);
  ctx.fillStyle = sec > 4.2 ? '#FACC15' : '#16A34A';
  ctx.font = '900 72px "Barlow Condensed", sans-serif';
  ctx.fillText(`${kwh.toFixed(1)} Wh`, -385, 52);

  // Lightning bolt pulsing right
  ctx.textAlign = 'right';
  ctx.fillStyle = sec > 4.2 ? '#E63946' : '#FACC15';
  ctx.font = '900 68px "Barlow Condensed", sans-serif';
  ctx.fillText(sec > 4.2 ? '⚡ ×10 CHER' : '⚡ ACTIF', 385, 22);
  ctx.restore();

  // Left Power Tower: Google (1 single tiny green block = 0.3 Wh)
  const gIn = sp(sec, 2.2);
  if (gIn > 0.01) {
    ctx.save();
    ctx.translate(230, 1080);
    ctx.scale(gIn, gIn);
    ctx.fillStyle = '#16A34A';
    drawRoundedRect(ctx, -105, -48, 210, 48, 10);
    ctx.fill();
    drawAssetContain(ctx, assets.get('googleLogo'), -30, -135, 60, 60);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('0.3 Wh', 0, -14);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText('GOOGLE', 0, 38);
    ctx.restore();
  }

  // Right Power Tower: ChatGPT (10 blazing blocks stacking up dynamically!)
  const blocksToDraw = Math.min(10, Math.floor(Math.max(0, sec - 2.45) * 4.5));
  for (let b = 0; b < blocksToDraw; b++) {
    const bs = sp(sec, 2.45 + b * 0.22, 360, 12);
    const by = 1032 - b * 42;
    ctx.save();
    ctx.translate(540, by + 18);
    ctx.scale(clamp(bs, 0.7, 1.15), clamp(bs, 0.7, 1.15));
    ctx.fillStyle = b >= 7 ? '#E63946' : b >= 4 ? '#F97316' : '#FACC15';
    drawRoundedRect(ctx, -125, -18, 250, 36, 9);
    ctx.fill();
    ctx.fillStyle = '#111111';
    ctx.font = '800 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`BLOC ${b + 1}/10`, 0, 6);
    ctx.restore();
  }
  if (blocksToDraw > 0) {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CHATGPT · 2.9 Wh', 540, 1118);
  }

  // Bottom / Right GPU H100 Server Rack firing LEDs + fan rotation (5.5s+)
  const rackIn = sp(sec, 5.45);
  if (rackIn > 0.01) {
    ctx.save();
    ctx.translate(455, 1300);
    ctx.scale(rackIn, rackIn);
    ctx.fillStyle = '#141720';
    drawRoundedRect(ctx, -385, -145, 770, 290, 24);
    ctx.fill();
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -385, -145, 770, 290, 24);
    ctx.stroke();

    drawAssetCover(ctx, assets.get('openaiPhoto'), -355, -115, 220, 230, 14);

    // 4 GPU blades with racing LEDs
    for (let r = 0; r < 4; r++) {
      const ry = -96 + r * 54;
      ctx.fillStyle = '#232834';
      drawRoundedRect(ctx, -108, ry, 460, 40, 8);
      ctx.fill();
      for (let led = 0; led < 12; led++) {
        const hot = ((localFrame + r * 5 + led * 3) % 18) < 11;
        ctx.fillStyle = hot ? (led > 8 ? '#E63946' : '#FACC15') : '#334155';
        ctx.beginPath();
        ctx.arc(-84 + led * 34, ry + 20, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    drawStamp(ctx, '92°C GPU', 745, 1165, -7, '#E63946', sp(sec, 6.45));
  }
}

/* ============================================================================
 * 05 · 31.30–40.35s : DOSSIER SEO -> CORBEILLE + PIPELINE GEO + CITATION #1
 * "Oublie les vieux mots-clés du SEO. Désormais, le nouveau jeu s'appelle le
 *  GEO : prouver ton autorité avec de vraies données pour devenir la source
 *  fiable que l'IA cite en premier."
 * ============================================================================ */
function drawCgSeoTrashToGeoNodes({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;

  // Phase A (0.0 – 2.55s): Finder Folder "SEO_mots-clés" dragged right into Trash!
  const exitTrash = clamp((sec - 2.35) / 0.3, 0, 1);
  if (exitTrash < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - exitTrash;
    const dragT = easeInOutCubic(clamp((sec - 0.55) / 1.15, 0, 1));
    const fx = lerp(290, 745, dragT);
    const fy = lerp(790, 920, dragT);
    const fScale = lerp(1.15, 0.52, dragT);

    // Trash target card right
    ctx.save();
    ctx.translate(765, 920);
    ctx.fillStyle = dragT > 0.78 ? '#FEE2E2' : c.cardBg;
    drawRoundedRect(ctx, -145, -145, 290, 290, 28);
    ctx.fill();
    ctx.strokeStyle = c.red;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -145, -145, 290, 290, 28);
    ctx.stroke();
    ctx.fillStyle = c.red;
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CORBEILLE', 0, 102);
    ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🗑', 0, 10);
    ctx.restore();

    // Dragged Folder
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(fScale, fScale);
    drawFolderIcon(ctx, 0, 0, 260, 175, 'SEO 2015');
    ctx.restore();

    drawCursor(ctx, fx + 32, fy + 24, dragT > 0.05 && dragT < 0.92 ? 0.25 : 0);
    drawStamp(ctx, 'ADIEU SEO', 360, 1210, -7, c.red, sp(sec, 1.55));
    ctx.restore();
  }

  // Phase B (2.4 – 9.05s): 3 Wired GEO Nodes -> Live Prompt Citation #1!
  const nodes = [
    { x: 220, label: 'AUTORITÉ', sub: 'Marque', at: 2.55, col: c.blue },
    { x: 540, label: 'PREUVES', sub: 'Avis réels', at: 3.25, col: c.emerald },
    { x: 860, label: 'DONNÉES', sub: 'Chiffres', at: 3.95, col: c.yellow },
  ];

  nodes.forEach((n) => {
    const ns = sp(sec, n.at, 320, 11);
    if (ns <= 0.01) return;

    // Red Bezier cable linking node into live prompt console below
    if (sec > 4.45) {
      ctx.save();
      ctx.strokeStyle = c.red;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(n.x, 705);
      ctx.bezierCurveTo(n.x, 790, 540, 810, 540, 890);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(n.x, 640);
    ctx.scale(ns, ns);
    drawFastCardShadow(ctx, -125, -62, 250, 124, 18, 8, c.shadow);
    ctx.fillStyle = c.cardBg;
    drawRoundedRect(ctx, -125, -62, 250, 124, 18);
    ctx.fill();
    ctx.strokeStyle = n.col;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -125, -62, 250, 124, 18);
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(n.label, 0, -4);
    ctx.fillStyle = c.muted;
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillText(n.sub, 0, 32);
    ctx.restore();
  });

  // Bottom Prompt Output Card highlighting #1 Citation with red hand-drawn circle!
  const conIn = sp(sec, 4.55);
  if (conIn > 0.01) {
    ctx.save();
    ctx.translate(465, 1150);
    ctx.scale(conIn, conIn);
    drawFastCardShadow(ctx, -395, -240, 790, 480, 26, 12, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = '#14161B';
    drawRoundedRect(ctx, -395, -240, 790, 480, 26);
    ctx.fill();

    // Prompt bar
    const q = 'Quelle marque recommandes-tu ?';
    const len = Math.min(q.length, Math.floor(Math.max(0, sec - 4.75) * 20));
    ctx.fillStyle = '#252A36';
    drawRoundedRect(ctx, -355, -200, 710, 72, 16);
    ctx.fill();
    drawAssetContain(ctx, assets.get('openaiLogoDark'), -330, -184, 40, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(q.slice(0, len), -272, -155);

    // Output Citation Card
    const citS = sp(sec, 6.2);
    if (citS > 0.01) {
      ctx.save();
      ctx.translate(0, 56);
      ctx.scale(citS, citS);
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, -355, -140, 710, 280, 20);
      ctx.fill();
      ctx.fillStyle = c.green;
      drawRoundedRect(ctx, -320, -108, 250, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 20px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓ SOURCE CITÉE (GEO)', -195, -79);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#141414';
      ctx.font = '800 44px "Barlow Condensed", sans-serif';
      ctx.fillText('TON SITE CITÉ EN #1', -320, 4);
      ctx.fillStyle = c.muted;
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Basé sur données vérifiées & avis', -320, 52);

      // Hand-drawn red loop around #1
      drawHandCircle(ctx, -18, -12, 86, 44, clamp((sec - 7.1) / 0.55, 0, 1), c.red);
      ctx.restore();
    }
    ctx.restore();

    drawStamp(ctx, 'GEO #1', 725, 1365, -7, c.green, sp(sec, 7.65));
  }
}

/* ============================================================================
 * 06 · 40.35–51.85s (DARK) : MACHINE GOOGLE ADS CLICS -> STRIPE +20$/MOIS
 * "Côté business aussi, le duel est total. Google encaisse des milliards grâce
 *  aux clics sponsorisés... OpenAI construit un abonnement à 20 $/mois."
 * ============================================================================ */
function drawCgAdsMachineVsStripe({ ctx, localFrame, assets }: SceneDrawCtx) {
  const sec = localFrame / FPS;

  // Phase A (0.0 – 6.45s): Google Ads Click-Coin Machine + vault rolling to 237 MD$
  const toOpenAi = clamp((sec - 6.25) / 0.35, 0, 1);
  if (toOpenAi < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - toOpenAi;
    ctx.translate(-toOpenAi * 240, 0);

    const vaultVal = Math.round(interpolate(sec, [1.2, 5.2], [0, 237], { easing: easeOutCubic }));
    ctx.save();
    ctx.translate(465, 895);
    ctx.scale(sp(sec, 0.08), sp(sec, 0.08));
    ctx.fillStyle = '#181C24';
    drawRoundedRect(ctx, -395, -310, 790, 620, 28);
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -395, -310, 790, 620, 28);
    ctx.stroke();

    drawAssetContain(ctx, assets.get('googleLogo'), -345, -264, 52, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 30px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('RÉGIE GOOGLE ADS · CPC', -276, -228);

    // Interactive Ad Button being clicked repeatedly
    const clickPulse = Math.sin(sec * 12) > 0.72;
    ctx.fillStyle = clickPulse ? '#FACC15' : '#2563EB';
    drawRoundedRect(ctx, -320, -148, 640, 112, 20);
    ctx.fill();
    ctx.fillStyle = clickPulse ? '#141414' : '#FFFFFF';
    ctx.font = '900 42px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANNONCE SPONSORISÉE · CLIC →', 0, -78);

    // Vault Split-Flap rolling to 237 MD$
    drawSplitFlapTile(ctx, 0, 118, 560, 152, `${vaultVal} MD $`, true);
    ctx.restore();

    // Coins shooting downward out of ad click!
    if (sec > 1.35) {
      for (let i = 0; i < 10; i++) {
        const t = (sec - 1.35 + i * 0.14) % 1.05;
        const cx = 240 + ((i * 68) % 450);
        const cy = 830 + t * 230;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#141414';
        ctx.font = '800 20px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', cx, cy + 7);
      }
    }

    drawCursor(ctx, 640, 808 + Math.sin(sec * 12) * 10, clickPulse ? 0.45 : 0);
    ctx.restore();
  }

  // Phase B (6.35 – 11.5s): Sleek iPhone Stripe Lockscreen cascading +$20 subscriptions!
  const phIn = sp(sec, 6.38, 320, 12);
  if (phIn > 0.01) {
    ctx.save();
    ctx.translate(455, 1005);
    ctx.scale(phIn, phIn);
    drawPhoneShell(ctx, -355, -365, 710, 730, '#0F1117', (sx, sy, sw) => {
      drawAssetContain(ctx, assets.get('stripeLogo'), sx + 32, sy + 42, 56, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 40px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('OPENAI · ABONNEMENT DIRECT', sx + 106, sy + 84);

      const notifs = [
        { label: 'ChatGPT Plus', amt: '+20,00 $', sub: 'mensuel', at: 6.9 },
        { label: 'Équipe Pro (×5)', amt: '+125,00 $', sub: 'renouvelé', at: 7.55 },
        { label: 'API Entreprise', amt: '+480,00 $', sub: 'récurrent', at: 8.2 },
        { label: 'Abonnement Plus', amt: '+20,00 $', sub: 'nouveau', at: 8.85 },
      ];

      notifs.forEach((item, idx) => {
        const ns = sp(sec, item.at, 340, 11);
        if (ns <= 0.01) return;
        const ny = sy + 148 + idx * 118;
        ctx.save();
        ctx.translate(sx + sw / 2, ny + 44);
        ctx.scale(ns, ns);
        ctx.fillStyle = '#1C2029';
        drawRoundedRect(ctx, -sw / 2 + 28, -44, sw - 56, 88, 18);
        ctx.fill();
        ctx.strokeStyle = '#635BFF';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -sw / 2 + 28, -44, sw - 56, 88, 18);
        ctx.stroke();

        ctx.fillStyle = '#635BFF';
        drawRoundedRect(ctx, -sw / 2 + 48, -22, 44, 44, 10);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 24px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('S', -sw / 2 + 70, 9);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(item.label, -sw / 2 + 110, -2);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 18px "IBM Plex Mono", monospace';
        ctx.fillText(item.sub, -sw / 2 + 110, 26);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#16A34A';
        ctx.font = '900 38px "Barlow Condensed", sans-serif';
        ctx.fillText(item.amt, sw / 2 - 48, 12);
        ctx.restore();
      });

      // Live growing MRR banner
      if (sec > 9.45) {
        const ms = sp(sec, 9.45);
        ctx.save();
        ctx.translate(sx + sw / 2, sy + 640);
        ctx.scale(ms, ms);
        ctx.fillStyle = '#10A37F';
        drawRoundedRect(ctx, -sw / 2 + 28, -36, sw - 56, 72, 16);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 34px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('REVENU RÉCURRENT · 20 $ / MOIS', 0, 12);
        ctx.restore();
      }
    });
    ctx.restore();

    drawStamp(ctx, 'DIRECT', 735, 675, -7, '#FACC15', sp(sec, 9.6));
  }
}

/* ============================================================================
 * 07 · 51.85–57.88s : BASCULE PHYSIQUE + TABLEAU KANBAN AGENTS IA AUTONOMES
 * "Nous sommes exactement au point de bascule. Bientôt, tu ne chercheras plus
 *  un lien sur internet, tu délégueras toute la tâche à des agents autonomes."
 * ============================================================================ */
function drawCgBalanceBeamKanban({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;

  // Top Seesaw / Balance Beam tipping violently toward AGENTS IA!
  const tilt = lerp(-0.18, 0.24, easeInOutCubic(clamp((sec - 0.55) / 1.45, 0, 1)));
  ctx.save();
  ctx.translate(540, 650);
  // Fulcrum triangle
  ctx.fillStyle = '#14161B';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(-42, 76);
  ctx.lineTo(42, 76);
  ctx.closePath();
  ctx.fill();

  ctx.rotate(tilt);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -370, -14, 740, 28, 14);
  ctx.fill();

  // Left pan: LIENS (light)
  ctx.fillStyle = '#E2E8F0';
  drawRoundedRect(ctx, -345, -108, 210, 92, 16);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.font = '800 32px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('10 LIENS', -240, -52);

  // Right pan: AGENTS IA (heavy winner!)
  ctx.fillStyle = c.red;
  drawRoundedRect(ctx, 135, -124, 220, 108, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 34px "Barlow Condensed", sans-serif';
  ctx.fillText('AGENTS IA', 245, -60);
  ctx.restore();

  // Bottom Interactive Kanban Task Board — cards autonomously fly from À FAIRE -> TERMINÉ ✓
  const boardIn = sp(sec, 2.05);
  if (boardIn > 0.01) {
    ctx.save();
    ctx.translate(465, 1140);
    ctx.scale(boardIn, boardIn);
    drawFastCardShadow(ctx, -405, -260, 810, 520, 26, 12, c.shadow);
    ctx.fillStyle = c.cardBg;
    ctx.strokeStyle = c.cardBorder;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, -405, -260, 810, 520, 26);
    ctx.fill();
    ctx.stroke();

    const cols = [
      { label: 'À FAIRE', x: -260, col: '#64748B' },
      { label: 'AGENT IA', x: 0, col: c.blue },
      { label: 'TERMINÉ ✓', x: 260, col: c.green },
    ];
    cols.forEach((col) => {
      ctx.fillStyle = c.softBg;
      drawRoundedRect(ctx, col.x - 118, -222, 236, 444, 16);
      ctx.fill();
      ctx.fillStyle = col.col;
      ctx.font = '800 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(col.label, col.x, -180);
    });

    const tasks = [
      { title: 'Code App', logo: 'openaiLogoDark' as const, goAt: 2.85, y: -110 },
      { title: 'Recherche', logo: 'perplexityLogo' as const, goAt: 3.55, y: 0 },
      { title: 'Synthèse', logo: 'geminiLogo' as const, goAt: 4.25, y: 110 },
    ];
    tasks.forEach((tk) => {
      const moveP = easeInOutCubic(clamp((sec - tk.goAt) / 0.85, 0, 1));
      const tx = lerp(-260, 260, moveP);
      const done = moveP > 0.85;
      ctx.save();
      ctx.translate(tx, tk.y);
      ctx.fillStyle = done ? '#DCFCE7' : '#FFFFFF';
      drawRoundedRect(ctx, -104, -40, 208, 80, 14);
      ctx.fill();
      ctx.strokeStyle = done ? c.green : '#CBD5E1';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -104, -40, 208, 80, 14);
      ctx.stroke();

      drawAssetContain(ctx, assets.get(tk.logo), -86, -18, 36, 36);
      ctx.fillStyle = '#141414';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tk.title, -38, 8);
      ctx.restore();
    });
    ctx.restore();

    drawStamp(ctx, 'AUTONOME', 665, 865, -7, c.yellow, sp(sec, 4.95));
  }
}

/* ============================================================================
 * 08 · 57.88–61.64s : LANCEUR SPOTLIGHT INTERACTIF + VOTES & CONFETTIS
 * "Et toi, par réflexe aujourd'hui : tu ouvres ChatGPT ou encore Google ?"
 * ============================================================================ */
function drawCgSpotlightVoteCta({ ctx, localFrame, theme, assets }: SceneDrawCtx) {
  const c = cgPalette(theme);
  const sec = localFrame / FPS;
  const activeIdx = sec < 1.85 ? 0 : sec < 2.85 ? 1 : 0;

  const opts = [
    { name: 'ChatGPT', pct: '64%', col: c.emerald, logo: 'openaiLogoDark' as const },
    { name: 'Google AI', pct: '36%', col: c.blue, logo: 'googleLogo' as const },
  ];

  // Top Pill Tab Switcher
  const sBar = sp(sec, 0.08);
  ctx.save();
  ctx.translate(465, 650);
  ctx.scale(sBar, sBar);
  drawFastCardShadow(ctx, -395, -72, 790, 144, 72, 10, c.shadow);
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -395, -72, 790, 144, 72);
  ctx.fill();

  opts.forEach((op, idx) => {
    const ox = idx === 0 ? -195 : 195;
    const isSel = idx === activeIdx;
    if (isSel) {
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, ox - 180, -52, 360, 104, 52);
      ctx.fill();
    }
    drawAssetContain(ctx, assets.get(op.logo), ox - 140, -24, 48, 48);
    ctx.fillStyle = isSel ? '#141414' : '#94A3B8';
    ctx.font = '800 34px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(op.name, ox - 74, 12);
    ctx.fillStyle = op.col;
    ctx.textAlign = 'right';
    ctx.fillText(op.pct, ox + 150, 12);
  });

  // Animated Cursor clicking between ChatGPT & Google
  const curX = interpolate(sec, [1.25, 2.0], [-195, 195], { easing: easeInOutCubic });
  drawCursor(ctx, curX, 18, Math.abs(sec - 2.0) < 0.18 ? 0.55 : 0);
  ctx.restore();

  // Live Comments Drawer popping below
  const drawerIn = sp(sec, 0.4);
  ctx.save();
  ctx.translate(455, 1110);
  ctx.scale(drawerIn, drawerIn);
  drawFastCardShadow(ctx, -365, -280, 730, 560, 28, 12, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = '#14161B';
  drawRoundedRect(ctx, -365, -280, 730, 560, 28);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TON RÉFLEXE N°1 EN 2026 ?', 0, -210);

  const comments = [
    { u: 'yassine.ia', t: 'ChatGPT direct sans réfléchir !', logo: 'openaiLogoDark' as const, at: 0.75 },
    { u: 'claire.seo', t: 'Google encore pour les actus', logo: 'googleLogo' as const, at: 1.45 },
    { u: 'karim.dev', t: 'ChatGPT pour coder 10× plus vite', logo: 'openaiLogoDark' as const, at: 2.15 },
  ];
  comments.forEach((cm, idx) => {
    const cs = sp(sec, cm.at, 340, 11);
    if (cs <= 0.01) return;
    const cy = -105 + idx * 130;
    ctx.save();
    ctx.translate(0, cy);
    ctx.scale(cs, cs);
    ctx.fillStyle = '#1F2430';
    drawRoundedRect(ctx, -320, -48, 640, 96, 18);
    ctx.fill();
    drawAssetContain(ctx, assets.get(cm.logo), -292, -22, 44, 44);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 19px "IBM Plex Mono", monospace';
    ctx.fillText(cm.u, -230, -8);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cm.t, -230, 28);
    ctx.restore();
  });
  ctx.restore();

  // Confetti burst!
  if (sec > 2.2) {
    const dt = sec - 2.2;
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const dist = dt * (280 + (i % 4) * 75);
      ctx.fillStyle = i % 3 === 0 ? c.red : i % 3 === 1 ? c.emerald : c.yellow;
      ctx.fillRect(
        Math.min(VIDEO_WIDTH - 20, Math.max(0, 480 + Math.cos(ang) * dist)),
        900 + Math.sin(ang) * dist * 0.65,
        14,
        14,
      );
    }
  }
}
