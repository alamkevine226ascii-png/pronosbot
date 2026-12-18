import { VideoAssetStore } from './assetStore';
import { drawCreatorAvatar } from './avatar';
import {
  clamp,
  drawGlassShatterTransition,
  drawHalftoneTransition,
  drawPaperBackground,
  drawRoundedRect,
  FPS,
  spring,
  ThemeVariant,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  whipPan,
  zoomKick,
} from './motion';
import { drawSceneVisual } from './scenes';
import {
  CaptionPhrase,
  EditorialToken,
  getSceneAtFrame,
  getScenesForProject,
  ReelProjectId,
  ReelScene,
  TimedWord,
} from './scriptData';

export interface RenderOptions {
  projectId: ReelProjectId;
  theme: ThemeVariant;
  showAvatar: boolean;
  assets: VideoAssetStore;
  speechLevel?: number;
}

function drawEditorialSubtitleLine(
  ctx: CanvasRenderingContext2D,
  tokens: EditorialToken[],
  x: number,
  y: number,
  revealProgress: number,
  onDarkBg: boolean,
): void {
  let cursorX = x;

  ctx.save();
  ctx.globalAlpha = clamp(revealProgress * 1.4, 0, 1);
  ctx.translate(0, (1 - clamp(revealProgress, 0, 1.1)) * 18);

  for (const tok of tokens) {
    ctx.font = tok.italicRed
      ? 'italic 700 60px "Playfair Display", Georgia, serif'
      : '600 58px "Playfair Display", Georgia, serif';
    ctx.fillStyle = tok.italicRed ? '#E63946' : onDarkBg ? '#F8FAFC' : '#141414';
    ctx.textAlign = 'left';
    ctx.fillText(tok.text, cursorX, y);
    cursorX += ctx.measureText(tok.text).width;
  }
  ctx.restore();
}

interface CachedLine {
  words: TimedWord[];
  widths: number[];
  offsetsX: number[];
}

const phraseLayoutCache = new WeakMap<CaptionPhrase, CachedLine[]>();
const impactWidthCache = new WeakMap<ReelScene, number[]>();

function getWordFont(w: TimedWord): string {
  return w.italicRed
    ? 'italic 700 58px "Playfair Display", Georgia, serif'
    : '600 56px "Playfair Display", Georgia, serif';
}

function getOrMeasurePhraseLines(
  ctx: CanvasRenderingContext2D,
  phrase: CaptionPhrase,
  maxWidth: number,
): CachedLine[] {
  const cached = phraseLayoutCache.get(phrase);
  if (cached) return cached;

  const lines: CachedLine[] = [];
  let curWords: TimedWord[] = [];
  let curWidths: number[] = [];
  let curOffsets: number[] = [];
  let curW = 0;

  phrase.words.forEach((w) => {
    ctx.font = getWordFont(w);
    const ww = ctx.measureText(w.word + ' ').width;
    if (curWords.length > 0 && curW + ww > maxWidth) {
      lines.push({ words: curWords, widths: curWidths, offsetsX: curOffsets });
      curWords = [w];
      curWidths = [ww];
      curOffsets = [0];
      curW = ww;
    } else {
      curWords.push(w);
      curWidths.push(ww);
      curOffsets.push(curW);
      curW += ww;
    }
  });
  if (curWords.length > 0) {
    lines.push({ words: curWords, widths: curWidths, offsetsX: curOffsets });
  }

  phraseLayoutCache.set(phrase, lines);
  return lines;
}

/**
 * Reference-video-grade word-by-word animated serif caption (ghost upcoming -> snappy pop on spoken syllable)
 */
function drawTimedWordCaption(
  ctx: CanvasRenderingContext2D,
  phrases: CaptionPhrase[],
  localFrame: number,
  onDarkBg: boolean,
): void {
  const localSec = localFrame / FPS;
  const maxWidth = VIDEO_WIDTH - 160;

  let activePhrase = phrases[0];
  for (const ph of phrases) {
    if (localSec >= ph.startSec - 0.08) {
      activePhrase = ph;
    }
  }
  if (!activePhrase) return;

  const lines = getOrMeasurePhraseLines(ctx, activePhrase, maxWidth);

  // Show the active 2-line window when a sentence wraps to 3+ lines
  let activeLineIdx = 0;
  for (let li = 0; li < lines.length; li++) {
    if (lines[li].words[0] && localSec >= lines[li].words[0].atSec - 0.08) {
      activeLineIdx = li;
    }
  }
  const windowStart = Math.max(
    0,
    Math.min(lines.length - 2, activeLineIdx - (activeLineIdx % 2)),
  );
  const visibleLines = lines.slice(windowStart, windowStart + 2);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  visibleLines.forEach((ln, rowIdx) => {
    const baseY = rowIdx === 0 ? 182 : 254;
    ln.words.forEach((w, wi) => {
      const ww = ln.widths[wi];
      const cursorX = 80 + ln.offsetsX[wi];
      const leadSec = Math.max(0, w.atSec - 0.05);
      const isSpoken = localSec >= leadSec;
      const startF = Math.round(leadSec * FPS);
      const s = isSpoken
        ? spring(localFrame, startF, { stiffness: 320, damping: 14 })
        : 0;

      ctx.font = getWordFont(w);
      if (isSpoken) {
        const yOff = (1 - clamp(s, 0, 1.15)) * 16;
        const sc = clamp(0.86 + 0.14 * s, 0.8, 1.12);
        const cx = cursorX + ww * 0.42;
        ctx.save();
        ctx.translate(cx, baseY + yOff);
        ctx.scale(sc, sc);
        ctx.globalAlpha = clamp(s * 1.6, 0.35, 1);
        ctx.fillStyle = w.italicRed ? '#E63946' : onDarkBg ? '#F8FAFC' : '#141414';
        ctx.fillText(w.word, -ww * 0.42, 0);
        ctx.restore();
      } else {
        ctx.globalAlpha = onDarkBg ? 0.2 : 0.18;
        ctx.fillStyle = onDarkBg ? '#F8FAFC' : '#141414';
        ctx.fillText(w.word, cursorX, baseY);
      }
    });
  });
  ctx.globalAlpha = 1;
}

function drawKineticImpactCaption(
  ctx: CanvasRenderingContext2D,
  scene: ReelScene,
  localFrame: number,
  onDarkBg: boolean,
): void {
  const localSec = localFrame / FPS;
  const WORDS_LEAD_SEC = 0.06;

  ctx.save();
  ctx.font = '800 54px "Barlow Condensed", sans-serif';
  const gap = 14;
  let wordWidths = impactWidthCache.get(scene);
  if (!wordWidths) {
    wordWidths = scene.impactWords.map((iw) => ctx.measureText(iw.word).width + 24);
    impactWidthCache.set(scene, wordWidths);
  }
  const totalW =
    wordWidths.reduce((a, b) => a + b, 0) +
    gap * Math.max(0, scene.impactWords.length - 1);

  let cursorX = (VIDEO_WIDTH - totalW) / 2;
  const baseY = 368;

  scene.impactWords.forEach((iw, idx) => {
    const triggerSec = Math.max(0, iw.atSec - WORDS_LEAD_SEC);
    const wordStartFrame = Math.round(triggerSec * FPS);
    const active = localSec >= triggerSec;
    const s = active ? spring(localFrame, wordStartFrame, { damping: 10, stiffness: 310 }) : 0;
    const w = wordWidths[idx];

    if (active) {
      ctx.save();
      const cx = cursorX + w / 2;
      ctx.translate(cx, baseY);
      ctx.scale(clamp(s, 0.45, 1.22), clamp(s, 0.45, 1.22));

      if (iw.highlight === 'red') {
        ctx.fillStyle = '#E63946';
        drawRoundedRect(ctx, -w / 2, -37, w, 66, 10);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
      } else if (iw.highlight === 'yellow') {
        ctx.fillStyle = '#FACC15';
        drawRoundedRect(ctx, -w / 2, -37, w, 66, 10);
        ctx.fill();
        ctx.fillStyle = '#111111';
      } else {
        ctx.fillStyle = onDarkBg ? '#F8FAFC' : '#141414';
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iw.word, 0, 2);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = onDarkBg ? '#F8FAFC' : '#141414';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iw.word, cursorX + w / 2, baseY + 2);
      ctx.restore();
    }

    cursorX += w + gap;
  });

  ctx.restore();
}

export function renderVideoFrame(
  ctx: CanvasRenderingContext2D,
  frame: number,
  options: RenderOptions,
): void {
  const { scene, sceneIndex, localFrame, sceneFrames } = getSceneAtFrame(
    frame,
    options.projectId,
  );
  const projectScenes = getScenesForProject(options.projectId);

  // Reference-video rhythm: allow per-scene dramatic dark flips when in default paper mode
  const effectiveTheme: ThemeVariant =
    options.theme === 'studio' ? 'studio' : (scene.themeOverride ?? 'paper');
  const isDarkTheme = effectiveTheme === 'studio';

  drawPaperBackground(ctx, frame, effectiveTheme);

  const hasWhipIn = sceneIndex > 0 && projectScenes[sceneIndex - 1].transitionOut === 'whip';
  const pan = hasWhipIn ? whipPan(localFrame, 18) : { offsetX: 0, blur: 0 };
  const beatFrames = scene.beatOffsetsSec.map((s) => Math.round(s * FPS));
  const kick = zoomKick(localFrame, beatFrames, 0.065);

  ctx.save();
  ctx.translate(VIDEO_WIDTH / 2 + pan.offsetX, VIDEO_HEIGHT / 2);
  ctx.scale(kick, kick);
  ctx.translate(-VIDEO_WIDTH / 2, -VIDEO_HEIGHT / 2);

  // 3. Draw scene visual layer first
  drawSceneVisual(scene.id, {
    ctx,
    localFrame,
    sceneFrames,
    globalFrame: frame,
    theme: effectiveTheme,
    assets: options.assets,
  });

  // 4. Micro-header monospace
  ctx.save();
  ctx.font = '600 23px "IBM Plex Mono", monospace';
  ctx.fillStyle = isDarkTheme ? 'rgba(248, 250, 252, 0.56)' : 'rgba(20, 20, 20, 0.5)';
  ctx.textAlign = 'left';
  ctx.fillText(scene.indexLabel, 80, 78);
  ctx.textAlign = 'right';
  ctx.fillText(scene.rightMeta, VIDEO_WIDTH - 80, 78);
  ctx.restore();

  // 5. Upper Word-by-Word Editorial Serif Subtitles
  if (scene.captionPhrases && scene.captionPhrases.length > 0) {
    drawTimedWordCaption(ctx, scene.captionPhrases, localFrame, isDarkTheme);
  } else {
    const line1Prog = spring(localFrame, 2);
    const line2Prog = spring(localFrame, 15);
    drawEditorialSubtitleLine(ctx, scene.editorialLine1, 80, 184, line1Prog, isDarkTheme);
    drawEditorialSubtitleLine(ctx, scene.editorialLine2, 80, 258, line2Prog, isDarkTheme);
  }

  // 6. Central Kinetic Impact Words (-0.06s syllable lock)
  drawKineticImpactCaption(ctx, scene, localFrame, isDarkTheme);

  // 7. Creator Avatar (lower-right with sprite poses, pose-change spring & live lip-sync)
  if (options.showAvatar) {
    const switchRatio = scene.poseSwitchRatio ?? 0.52;
    const switchFrame = Math.round(sceneFrames * switchRatio);
    const usingSecondary = Boolean(scene.avatarSecondaryPose && localFrame > switchFrame);
    const activePose = usingSecondary ? scene.avatarSecondaryPose! : scene.avatarPose;
    const poseStartFrame = usingSecondary ? switchFrame : 0;
    const simulatedSpeech =
      options.speechLevel !== undefined
        ? clamp(options.speechLevel, 0, 1)
        : clamp(
            Math.abs(Math.sin(frame * 0.34)) * 0.45 + Math.abs(Math.cos(frame * 0.19)) * 0.15,
            0,
            1,
          );
    drawCreatorAvatar(
      ctx,
      frame,
      activePose,
      simulatedSpeech,
      options.assets,
      poseStartFrame,
      localFrame,
    );
  }

  ctx.restore();

  // 8. Outgoing signature transitions (snappy 0.3s)
  const transDur = 18;
  const remaining = sceneFrames - localFrame;
  if (remaining < transDur && scene.transitionOut) {
    const p = clamp(1 - remaining / transDur, 0, 1);
    if (scene.transitionOut === 'halftone') {
      drawHalftoneTransition(ctx, p, isDarkTheme ? '#F4F1EA' : '#141414');
    } else if (scene.transitionOut === 'shatter') {
      drawGlassShatterTransition(ctx, p);
    }
  }
}
