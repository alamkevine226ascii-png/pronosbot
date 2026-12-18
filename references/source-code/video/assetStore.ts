export type AssetSlotKey =
  | 'appleLogoDark'
  | 'appleLogoLight'
  | 'samsungLogoBlue'
  | 'samsungLogoLight'
  | 'androidLogo'
  | 'instagramLogo'
  | 'iphonePhoto'
  | 'galaxyPhoto'
  | 'appleSiteShot'
  | 'samsungSiteShot'
  | 'youtubeLogoRed'
  | 'youtubeLogoLight'
  | 'instagramLogoColor'
  | 'googleLogo'
  | 'youtubePhoto'
  | 'instagramPhoto'
  | 'youtubeSiteShot'
  | 'instagramSiteShot'
  | 'openaiLogoDark'
  | 'geminiLogo'
  | 'perplexityLogo'
  | 'stripeLogo'
  | 'openaiPhoto'
  | 'googlePhoto'
  | 'chatgptSiteShot'
  | 'googleSiteShot'
  | 'customVideoClip'
  | 'charWave'
  | 'charPointUp'
  | 'charBothUp'
  | 'charPointLeft'
  | 'charPointRight'
  | 'charCount1'
  | 'charCount2'
  | 'charThumbsUp'
  | 'charNeutral'
  | 'charSmile'
  | 'charShocked'
  | 'charSurprised'
  | 'charWink';

export interface LoadedMedia {
  url: string;
  kind: 'image' | 'video';
  image?: HTMLImageElement;
  video?: HTMLVideoElement;
  ready: boolean;
}

export class VideoAssetStore {
  private assets = new Map<AssetSlotKey, LoadedMedia>();
  private listeners = new Set<() => void>();

  constructor() {
    this.loadCharacterSprites();
  }

  loadCharacterSprites(): void {
    const sprites: Array<[AssetSlotKey, string]> = [
      ['charWave', '/assets/character/wave.png'],
      ['charPointUp', '/assets/character/pointUp.png'],
      ['charBothUp', '/assets/character/bothUp.png'],
      ['charPointLeft', '/assets/character/pointLeft.png'],
      ['charPointRight', '/assets/character/pointRight.png'],
      ['charCount1', '/assets/character/count1.png'],
      ['charCount2', '/assets/character/count2.png'],
      ['charThumbsUp', '/assets/character/thumbsUp.png'],
      ['charNeutral', '/assets/character/neutral.png'],
      ['charSmile', '/assets/character/smile.png'],
      ['charShocked', '/assets/character/shocked.png'],
      ['charSurprised', '/assets/character/surprised.png'],
      ['charWink', '/assets/character/wink.png'],
    ];
    for (const [k, url] of sprites) {
      if (!this.assets.has(k)) {
        this.loadImage(k, url);
      }
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(): void {
    for (const fn of this.listeners) fn();
  }

  get(key: AssetSlotKey): LoadedMedia | undefined {
    return this.assets.get(key);
  }

  getAll(): Array<{ key: AssetSlotKey; media: LoadedMedia }> {
    return Array.from(this.assets.entries()).map(([key, media]) => ({ key, media }));
  }

  loadImage(key: AssetSlotKey, url: string): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const entry: LoadedMedia = { url, kind: 'image', image: img, ready: false };
    this.assets.set(key, entry);

    img.onload = () => {
      entry.ready = true;
      this.notify();
    };
    img.onerror = () => {
      entry.ready = false;
      this.notify();
    };
    img.src = url;
  }

  loadVideo(key: AssetSlotKey, url: string): void {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';

    const entry: LoadedMedia = { url, kind: 'video', video, ready: false };
    this.assets.set(key, entry);

    video.onloadeddata = () => {
      entry.ready = true;
      this.notify();
    };
    video.onerror = () => {
      entry.ready = false;
      this.notify();
    };
    video.src = url;
  }

  async loadAppleSamsungWebPack(): Promise<void> {
    this.loadImage('appleLogoDark', '/api/web-asset/logo?slug=apple&color=111111');
    this.loadImage('appleLogoLight', '/api/web-asset/logo?slug=apple&color=FFFFFF');
    this.loadImage('samsungLogoBlue', '/api/web-asset/logo?slug=samsung&color=1428A0');
    this.loadImage('samsungLogoLight', '/api/web-asset/logo?slug=samsung&color=FFFFFF');
    this.loadImage('androidLogo', '/api/web-asset/logo?slug=android&color=16A34A');
    this.loadImage('instagramLogo', '/api/web-asset/logo?slug=instagram&color=FFFFFF');

    try {
      const resp = await fetch('/api/web-asset/apple-samsung-pack');
      if (!resp.ok) return;
      const data = (await resp.json()) as { assets?: Record<string, string> };
      const pack = data.assets ?? {};
      for (const [k, url] of Object.entries(pack)) {
        if (url && !this.assets.has(k as AssetSlotKey)) {
          this.loadImage(k as AssetSlotKey, url);
        } else if (
          url &&
          (k === 'iphonePhoto' ||
            k === 'galaxyPhoto' ||
            k === 'appleSiteShot' ||
            k === 'samsungSiteShot')
        ) {
          this.loadImage(k as AssetSlotKey, url);
        }
      }
    } catch {
      // Non-fatal
    }
  }

  async loadYoutubeInstagramWebPack(): Promise<void> {
    this.loadImage('youtubeLogoRed', '/api/web-asset/logo?slug=youtube&color=FF0000');
    this.loadImage('youtubeLogoLight', '/api/web-asset/logo?slug=youtube&color=FFFFFF');
    this.loadImage('instagramLogoColor', '/api/web-asset/logo?slug=instagram&color=E1306C');
    this.loadImage('instagramLogo', '/api/web-asset/logo?slug=instagram&color=FFFFFF');
    this.loadImage('googleLogo', '/api/web-asset/logo?slug=google&color=4285F4');

    try {
      const resp = await fetch('/api/web-asset/youtube-instagram-pack');
      if (!resp.ok) return;
      const data = (await resp.json()) as { assets?: Record<string, string> };
      const pack = data.assets ?? {};
      for (const [k, url] of Object.entries(pack)) {
        if (url && !this.assets.has(k as AssetSlotKey)) {
          this.loadImage(k as AssetSlotKey, url);
        } else if (
          url &&
          (k === 'youtubePhoto' ||
            k === 'instagramPhoto' ||
            k === 'youtubeSiteShot' ||
            k === 'instagramSiteShot')
        ) {
          this.loadImage(k as AssetSlotKey, url);
        }
      }
    } catch {
      // Non-fatal
    }
  }

  async loadChatgptGoogleWebPack(): Promise<void> {
    const openaiSvg = 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg';
    this.loadImage(
      'openaiLogoDark',
      `/api/web-asset/proxy?url=${encodeURIComponent(openaiSvg)}`,
    );
    this.loadImage('googleLogo', '/api/web-asset/logo?slug=google&color=4285F4');
    this.loadImage('geminiLogo', '/api/web-asset/logo?slug=googlegemini&color=2563EB');
    this.loadImage('perplexityLogo', '/api/web-asset/logo?slug=perplexity&color=111111');
    this.loadImage('stripeLogo', '/api/web-asset/logo?slug=stripe&color=635BFF');

    try {
      const resp = await fetch('/api/web-asset/chatgpt-google-pack');
      if (!resp.ok) return;
      const data = (await resp.json()) as { assets?: Record<string, string> };
      const pack = data.assets ?? {};
      for (const [k, url] of Object.entries(pack)) {
        if (url && !this.assets.has(k as AssetSlotKey)) {
          this.loadImage(k as AssetSlotKey, url);
        } else if (
          url &&
          (k === 'openaiPhoto' ||
            k === 'googlePhoto' ||
            k === 'chatgptSiteShot' ||
            k === 'googleSiteShot')
        ) {
          this.loadImage(k as AssetSlotKey, url);
        }
      }
    } catch {
      // Non-fatal
    }
  }
}

export function drawAssetContain(
  ctx: CanvasRenderingContext2D,
  media: LoadedMedia | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  videoTimeSec = 0,
): boolean {
  if (!media || !media.ready) return false;
  const source = media.kind === 'video' ? media.video : media.image;
  if (!source) return false;

  let sw = 0;
  let sh = 0;
  if (media.kind === 'video' && media.video) {
    sw = media.video.videoWidth;
    sh = media.video.videoHeight;
    if (media.video.duration > 0) {
      const target = videoTimeSec % media.video.duration;
      if (Math.abs(media.video.currentTime - target) > 0.08) {
        media.video.currentTime = target;
      }
    }
  } else if (media.image) {
    sw = media.image.naturalWidth || media.image.width;
    sh = media.image.naturalHeight || media.image.height;
  }

  if (!sw || !sh) return false;
  const scale = Math.min(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(source, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return true;
}

export function drawAssetCover(
  ctx: CanvasRenderingContext2D,
  media: LoadedMedia | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
  videoTimeSec = 0,
): boolean {
  if (!media || !media.ready) return false;
  const source = media.kind === 'video' ? media.video : media.image;
  if (!source) return false;

  let sw = 0;
  let sh = 0;
  if (media.kind === 'video' && media.video) {
    sw = media.video.videoWidth;
    sh = media.video.videoHeight;
    if (media.video.duration > 0) {
      const target = videoTimeSec % media.video.duration;
      if (Math.abs(media.video.currentTime - target) > 0.08) {
        media.video.currentTime = target;
      }
    }
  } else if (media.image) {
    sw = media.image.naturalWidth || media.image.width;
    sh = media.image.naturalHeight || media.image.height;
  }

  if (!sw || !sh) return false;
  const scale = Math.max(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;

  ctx.save();
  if (radius > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }
  ctx.drawImage(source, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
  return true;
}
