import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const app = express();
const PORT = 3000;

const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const ttsCache = new Map<string, string>();
const webCache = new Map<string, { buf: Buffer; contentType: string }>();

function isAllowedPublicHttpsUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.startsWith('169.254.')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function fetchCachedBinary(
  url: string,
  timeoutMs = 10000,
): Promise<{ buf: Buffer; contentType: string }> {
  const hit = webCache.get(url);
  if (hit) return hit;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'MotionReelStudio/1.0 (+https://example.org)',
      },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} sur ${url}`);
    }
    const contentType = resp.headers.get('content-type') || 'application/octet-stream';
    const arr = await resp.arrayBuffer();
    const buf = Buffer.from(arr);
    if (buf.byteLength > 15 * 1024 * 1024) {
      throw new Error('Fichier web trop volumineux (>15 Mo).');
    }
    const entry = { buf, contentType };
    webCache.set(url, entry);
    return entry;
  } finally {
    clearTimeout(timer);
  }
}

app.use(express.json({ limit: '2mb' }));

/* ---------------- WEB ASSET ROUTES (Logos, Photos, Live Screenshots) ---------------- */

app.get('/api/web-asset/logo', async (req, res) => {
  try {
    const slug = String(req.query.slug || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');
    const color = String(req.query.color || '111111')
      .replace(/[^a-fA-F0-9]/g, '')
      .slice(0, 6);

    if (!slug) {
      res.status(400).json({ error: 'Paramètre slug requis.' });
      return;
    }

    const url = `https://cdn.simpleicons.org/${slug}/${color || '111111'}`;
    const { buf, contentType } = await fetchCachedBinary(url);
    res.setHeader('Content-Type', contentType.includes('svg') ? 'image/svg+xml' : contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buf);
  } catch (err: unknown) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Logo introuvable sur SimpleIcons.',
    });
  }
});

app.get('/api/web-asset/proxy', async (req, res) => {
  try {
    const rawUrl = String(req.query.url || '');
    const safeUrl = isAllowedPublicHttpsUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'URL HTTPS publique invalide.' });
      return;
    }

    const { buf, contentType } = await fetchCachedBinary(safeUrl.toString(), 14000);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buf);
  } catch (err: unknown) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Échec du chargement de la ressource web.',
    });
  }
});

app.get('/api/web-asset/screenshot', async (req, res) => {
  try {
    const rawTarget = String(req.query.url || '');
    const normalized = rawTarget.startsWith('http') ? rawTarget : `https://${rawTarget}`;
    const safeTarget = isAllowedPublicHttpsUrl(normalized);
    if (!safeTarget) {
      res.status(400).json({ error: 'URL de site invalide.' });
      return;
    }

    const microlinkApi = `https://api.microlink.io/?url=${encodeURIComponent(
      safeTarget.toString(),
    )}&screenshot=true&meta=false&viewport.width=1280&viewport.height=800`;

    const metaResp = await fetch(microlinkApi);
    if (!metaResp.ok) {
      throw new Error(`Microlink HTTP ${metaResp.status}`);
    }
    const metaJson = (await metaResp.json()) as {
      status?: string;
      data?: { screenshot?: { url?: string } };
    };
    const shotUrl = metaJson.data?.screenshot?.url;
    if (!shotUrl) {
      throw new Error('Capture écran indisponible pour ce site.');
    }

    const { buf, contentType } = await fetchCachedBinary(shotUrl, 15000);
    if (req.query.format === 'json') {
      res.json({
        targetUrl: safeTarget.toString(),
        proxyUrl: `/api/web-asset/proxy?url=${encodeURIComponent(shotUrl)}`,
      });
      return;
    }
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buf);
  } catch (err: unknown) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Erreur lors de la capture du site.',
    });
  }
});

app.get('/api/web-asset/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      res.status(400).json({ error: 'Requête de recherche vide.' });
      return;
    }

    const results: Array<{
      id: string;
      title: string;
      kind: 'logo' | 'photo' | 'screenshot';
      url: string;
      source: string;
    }> = [];

    // 1. Check matching brand logo slug on SimpleIcons
    const slugCandidate = q
      .toLowerCase()
      .split(/\s+/)[0]
      .replace(/[^a-z0-9]/g, '');
    if (slugCandidate.length >= 2) {
      try {
        const iconUrl = `https://cdn.simpleicons.org/${slugCandidate}/111111`;
        await fetchCachedBinary(iconUrl, 4000);
        results.push({
          id: `logo-${slugCandidate}`,
          title: `Logo ${slugCandidate}`,
          kind: 'logo',
          url: `/api/web-asset/logo?slug=${encodeURIComponent(slugCandidate)}&color=111111`,
          source: 'SimpleIcons',
        });
      } catch {
        // Ignore if slug doesn't exist
      }
    }

    // 2. Wikipedia / Wikimedia real product & subject thumbnails
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      q,
    )}&gsrlimit=6&prop=pageimages&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;
    const wikiResp = await fetch(wikiUrl);
    if (wikiResp.ok) {
      const wikiData = (await wikiResp.json()) as {
        query?: {
          pages?: Record<
            string,
            { pageid: number; title: string; thumbnail?: { source?: string } }
          >;
        };
      };
      const pages = Object.values(wikiData.query?.pages ?? {});
      for (const p of pages) {
        if (p.thumbnail?.source) {
          results.push({
            id: `wiki-${p.pageid}`,
            title: p.title,
            kind: 'photo',
            url: `/api/web-asset/proxy?url=${encodeURIComponent(p.thumbnail.source)}`,
            source: 'Wikimedia',
          });
        }
      }
    }

    res.json({ query: q, results });
  } catch (err: unknown) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Erreur de recherche web.',
    });
  }
});

async function fetchWikiThumb(title: string): Promise<string | null> {
  try {
    const r = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    );
    if (!r.ok) return null;
    const d = (await r.json()) as { thumbnail?: { source?: string } };
    return d.thumbnail?.source
      ? `/api/web-asset/proxy?url=${encodeURIComponent(d.thumbnail.source)}`
      : null;
  } catch {
    return null;
  }
}

async function fetchSiteShot(siteUrl: string): Promise<string | null> {
  try {
    const r = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(
        siteUrl,
      )}&screenshot=true&meta=false&viewport.width=1280&viewport.height=800`,
    );
    if (!r.ok) return null;
    const d = (await r.json()) as { data?: { screenshot?: { url?: string } } };
    return d.data?.screenshot?.url
      ? `/api/web-asset/proxy?url=${encodeURIComponent(d.data.screenshot.url)}`
      : null;
  } catch {
    return null;
  }
}

app.get('/api/web-asset/apple-samsung-pack', async (_req, res) => {
  const pack: Record<string, string> = {
    appleLogoDark: '/api/web-asset/logo?slug=apple&color=111111',
    appleLogoLight: '/api/web-asset/logo?slug=apple&color=FFFFFF',
    samsungLogoBlue: '/api/web-asset/logo?slug=samsung&color=1428A0',
    samsungLogoLight: '/api/web-asset/logo?slug=samsung&color=FFFFFF',
    androidLogo: '/api/web-asset/logo?slug=android&color=16A34A',
    instagramLogo: '/api/web-asset/logo?slug=instagram&color=FFFFFF',
  };

  const [iphonePhoto, galaxyPhoto, appleSiteShot, samsungSiteShot] = await Promise.all([
    fetchWikiThumb('IPhone_16_Pro'),
    fetchWikiThumb('Samsung_Galaxy_S24'),
    fetchSiteShot('https://www.apple.com'),
    fetchSiteShot('https://www.samsung.com'),
  ]);

  if (iphonePhoto) pack.iphonePhoto = iphonePhoto;
  if (galaxyPhoto) pack.galaxyPhoto = galaxyPhoto;
  if (appleSiteShot) pack.appleSiteShot = appleSiteShot;
  if (samsungSiteShot) pack.samsungSiteShot = samsungSiteShot;

  res.json({ assets: pack });
});

app.get('/api/web-asset/youtube-instagram-pack', async (_req, res) => {
  const pack: Record<string, string> = {
    youtubeLogoRed: '/api/web-asset/logo?slug=youtube&color=FF0000',
    youtubeLogoLight: '/api/web-asset/logo?slug=youtube&color=FFFFFF',
    instagramLogoColor: '/api/web-asset/logo?slug=instagram&color=E1306C',
    instagramLogo: '/api/web-asset/logo?slug=instagram&color=FFFFFF',
    googleLogo: '/api/web-asset/logo?slug=google&color=4285F4',
  };

  const [youtubePhoto, instagramPhoto, youtubeSiteShot, instagramSiteShot] = await Promise.all([
    fetchWikiThumb('YouTube'),
    fetchWikiThumb('Instagram'),
    fetchSiteShot('https://www.youtube.com'),
    fetchSiteShot('https://www.instagram.com'),
  ]);

  if (youtubePhoto) pack.youtubePhoto = youtubePhoto;
  if (instagramPhoto) pack.instagramPhoto = instagramPhoto;
  if (youtubeSiteShot) pack.youtubeSiteShot = youtubeSiteShot;
  if (instagramSiteShot) pack.instagramSiteShot = instagramSiteShot;

  res.json({ assets: pack });
});

app.get('/api/web-asset/chatgpt-google-pack', async (_req, res) => {
  const openaiSvg = 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg';
  const pack: Record<string, string> = {
    openaiLogoDark: `/api/web-asset/proxy?url=${encodeURIComponent(openaiSvg)}`,
    googleLogo: '/api/web-asset/logo?slug=google&color=4285F4',
    geminiLogo: '/api/web-asset/logo?slug=googlegemini&color=2563EB',
    perplexityLogo: '/api/web-asset/logo?slug=perplexity&color=111111',
    stripeLogo: '/api/web-asset/logo?slug=stripe&color=635BFF',
  };

  const [openaiPhoto, googlePhoto, chatgptSiteShot, googleSiteShot] = await Promise.all([
    fetchWikiThumb('OpenAI'),
    fetchWikiThumb('Googleplex'),
    fetchSiteShot('https://openai.com/chatgpt'),
    fetchSiteShot('https://www.google.com'),
  ]);

  if (openaiPhoto) pack.openaiPhoto = openaiPhoto;
  if (googlePhoto) pack.googlePhoto = googlePhoto;
  if (chatgptSiteShot) pack.chatgptSiteShot = chatgptSiteShot;
  if (googleSiteShot) pack.googleSiteShot = googleSiteShot;

  res.json({ assets: pack });
});

/* ---------------- TTS & MP4 EXPORT ROUTES ---------------- */

app.post('/api/tts-scene', async (req, res) => {
  try {
    const { sceneId, text } = req.body as { sceneId?: string; text?: string };
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Texte manquant pour la synthèse vocale.' });
      return;
    }

    const cacheKey = `${sceneId ?? 'scene'}:${text.trim()}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    if (!audioAi) {
      res.status(503).json({
        error: 'Clé GEMINI_API_KEY non configurée dans les secrets du projet.',
      });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: text.trim(),
          annotations: [
            {
              type: 'speech_metadata',
              style:
                'Dynamic, crisp, articulate French short-form video narrator, upbeat modern tech explainer pace',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'fr-FR',
            voice: 'Puck',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Aucune donnée audio renvoyée par le modèle TTS.' });
      return;
    }

    ttsCache.set(cacheKey, audio.data);
    res.json({ audioBase64: audio.data, mimeType: 'audio/wav', cached: false });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Erreur lors de la génération audio.';
    console.error('TTS error:', message);
    res.status(500).json({ error: message });
  }
});

app.post(
  '/api/export-mp4',
  express.raw({ type: ['video/webm', 'application/octet-stream'], limit: '150mb' }),
  async (req, res) => {
    const id = crypto.randomUUID();
    const tmpDir = os.tmpdir();
    const inPath = path.join(tmpDir, `motionreel-${id}.webm`);
    const outPath = path.join(tmpDir, `motionreel-${id}.mp4`);

    try {
      const buf = req.body as Buffer;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        res.status(400).json({ error: 'Flux vidéo vide.' });
        return;
      }

      await fs.promises.writeFile(inPath, buf);

      await execFileAsync('ffmpeg', [
        '-y',
        '-i',
        inPath,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '60',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        outPath,
      ]);

      const mp4Buffer = await fs.promises.readFile(outPath);
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="apple-vs-samsung-reel.mp4"',
      );
      res.send(mp4Buffer);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Échec de conversion MP4 via FFmpeg.';
      console.error('Export MP4 error:', message);
      res.status(500).json({ error: message });
    } finally {
      await fs.promises.unlink(inPath).catch(() => {});
      await fs.promises.unlink(outPath).catch(() => {});
    }
  },
);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MotionReel Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
