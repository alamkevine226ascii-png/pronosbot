import { AssetSlotKey, VideoAssetStore } from './assetStore';
import { clamp, spring } from './motion';
import { AvatarPose } from './scriptData';

const POSE_TO_ASSET: Record<Exclude<AvatarPose, 'shocked' | 'wink'>, AssetSlotKey> = {
  wave: 'charWave',
  pointUp: 'charPointUp',
  bothUp: 'charBothUp',
  pointLeft: 'charPointLeft',
  pointRight: 'charPointRight',
  count1: 'charCount1',
  count2: 'charCount2',
  thumbsUp: 'charThumbsUp',
};

const spriteCache = new Map<string, HTMLCanvasElement>();

function getCachedSprite(
  assetKey: string,
  img: HTMLImageElement,
  targetH: number,
): HTMLCanvasElement | HTMLImageElement {
  const cacheKey = `${assetKey}:${targetH}`;
  const existing = spriteCache.get(cacheKey);
  if (existing) return existing;
  if (typeof document === 'undefined') return img;

  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return img;

  const pad = 28;
  const drawW = Math.round((natW / natH) * targetH);
  const off = document.createElement('canvas');
  off.width = drawW + pad * 2;
  off.height = targetH + pad * 2;
  const octx = off.getContext('2d');
  if (!octx) return img;

  octx.shadowColor = 'rgba(15, 23, 42, 0.24)';
  octx.shadowBlur = 20;
  octx.shadowOffsetY = 8;
  octx.drawImage(img, pad, pad, drawW, targetH);

  spriteCache.set(cacheKey, off);
  return off;
}

export function drawCreatorAvatar(
  ctx: CanvasRenderingContext2D,
  frame: number,
  pose: AvatarPose,
  speechAmount: number,
  assets?: VideoAssetStore,
  poseStartFrame = 0,
  localFrame = 0,
  centerX = 855,
  baseY = 1920,
): void {
  const speech = clamp(speechAmount, 0, 1);
  const idleBob = Math.sin(frame * 0.085) * 4.5;
  const speechLift = -speech * 11;
  const speechTilt = Math.sin(frame * 0.42) * 0.024 * speech;
  const idleTilt = Math.sin(frame * 0.055) * 0.018;

  // Snappy spring on scene entry or secondary pose switch
  const popSpring = spring(localFrame, poseStartFrame, {
    damping: 11,
    stiffness: 245,
  });
  const enterScale = clamp(0.84 + 0.16 * popSpring, 0.72, 1.08);
  const enterOffsetY = (1 - Math.min(popSpring, 1.12)) * 58;

  const squashY = 1 + speech * 0.026;
  const squashX = 1 - speech * 0.013;

  const isBustPose = pose === 'shocked' || pose === 'wink';

  // Pick exact sprite (including live mouth-shape alternation on bust poses)
  let assetKey: AssetSlotKey;
  if (pose === 'shocked') {
    const lipToggle = speech > 0.36 || (speech > 0.12 && frame % 12 < 6);
    assetKey = lipToggle ? 'charShocked' : 'charSurprised';
  } else if (pose === 'wink') {
    assetKey = frame % 110 < 84 ? 'charWink' : 'charSmile';
  } else {
    assetKey = POSE_TO_ASSET[pose];
  }

  const media = assets?.get(assetKey) ?? assets?.get('charWave');
  const img = media?.ready ? media.image : undefined;

  // Nudge center slightly left for wide right-pointing / double-hand poses so fingers never clip
  const anchorX =
    pose === 'pointRight'
      ? centerX - 42
      : pose === 'bothUp'
        ? centerX - 20
        : pose === 'pointLeft'
          ? centerX - 10
          : centerX;

  ctx.save();
  // Clip cleanly at the bottom frame edge so bouncy motion stays anchored flush
  ctx.beginPath();
  ctx.rect(0, 0, 1080, baseY);
  ctx.clip();

  ctx.translate(anchorX, baseY + idleBob + speechLift + enterOffsetY);
  ctx.scale(enterScale * squashX, enterScale * squashY);
  ctx.rotate(idleTilt + speechTilt);

  if (img && (img.naturalWidth || img.width) > 0) {
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    const targetH = isBustPose
      ? 455
      : pose === 'bothUp'
        ? 865
        : 825;
    const drawW = (natW / natH) * targetH;
    const drawX = -drawW / 2;
    const drawY = isBustPose ? -targetH + 26 : -targetH + 312;

    const cached = getCachedSprite(assetKey, img, targetH);
    if (cached instanceof HTMLCanvasElement) {
      ctx.drawImage(cached, drawX - 28, drawY - 28);
    } else {
      ctx.drawImage(img, drawX, drawY, drawW, targetH);
    }

    // Subtle animated speech-aura ring on energetic syllables
    if (speech > 0.25) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${clamp((speech - 0.25) * 0.45, 0, 0.35)})`;
      ctx.lineWidth = 4;
      const pulseY = isBustPose ? -targetH * 0.56 : -targetH * 0.46;
      const pulseR = 135 + speech * 24;
      ctx.beginPath();
      ctx.arc(0, pulseY, pulseR, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }
  } else {
    // Minimal clean fallback badge while character PNG finishes initial decode
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, -140, 92, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
