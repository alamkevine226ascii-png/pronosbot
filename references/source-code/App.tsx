import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Download,
  Film,
  Globe,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Search,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AssetSlotKey,
  VideoAssetStore,
} from './video/assetStore';
import {
  FPS,
  ThemeVariant,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './video/motion';
import { renderVideoFrame } from './video/renderer';
import {
  DEFAULT_PROJECT_AUDIO,
  getSceneAtFrame,
  getScenesForProject,
  getTotalDurationSec,
  getTotalFrames,
  ProjectAudioBlock,
  ReelProjectId,
} from './video/scriptData';
import { SfxEngine } from './video/sfx';

interface DecodedAudioBlock extends ProjectAudioBlock {
  buffer: AudioBuffer;
}

type DeckTab = 'storyboard' | 'webmedia' | 'rules';

interface WebSearchItem {
  id: string;
  title: string;
  kind: 'logo' | 'photo' | 'screenshot';
  url: string;
  source: string;
}

const SLOTS_BY_PROJECT: Record<ReelProjectId, Array<{ key: AssetSlotKey; label: string }>> = {
  'youtube-vs-instagram': [
    { key: 'youtubeSiteShot', label: 'Capture Navigateur 1 (YouTube)' },
    { key: 'instagramSiteShot', label: 'Capture Navigateur 2 (Instagram)' },
    { key: 'youtubePhoto', label: 'Visuel Gauche (YouTube)' },
    { key: 'instagramPhoto', label: 'Visuel Droite (Instagram)' },
    { key: 'youtubeLogoRed', label: 'Logo Marque 1 (YouTube)' },
    { key: 'instagramLogoColor', label: 'Logo Marque 2 (Instagram)' },
  ],
  'chatgpt-vs-google': [
    { key: 'chatgptSiteShot', label: 'Capture Navigateur 1 (ChatGPT)' },
    { key: 'googleSiteShot', label: 'Capture Navigateur 2 (Google)' },
    { key: 'openaiPhoto', label: 'Photo OpenAI' },
    { key: 'googlePhoto', label: 'Photo Googleplex' },
    { key: 'openaiLogoDark', label: 'Logo OpenAI / ChatGPT' },
    { key: 'googleLogo', label: 'Logo Google' },
  ],
  'apple-vs-samsung': [
    { key: 'appleSiteShot', label: 'Capture Navigateur 1 (Apple)' },
    { key: 'samsungSiteShot', label: 'Capture Navigateur 2 (Samsung)' },
    { key: 'iphonePhoto', label: 'Photo Produit Gauche (iPhone)' },
    { key: 'galaxyPhoto', label: 'Photo Produit Droite (Galaxy)' },
    { key: 'appleLogoDark', label: 'Logo Marque 1 (Apple)' },
    { key: 'samsungLogoBlue', label: 'Logo Marque 2 (Samsung)' },
  ],
};

const PROJECT_META: Record<
  ReelProjectId,
  {
    label: string;
    heading: string;
    subtitle: string;
    defaultQuery: string;
    defaultUrl: string;
    defaultSlot: AssetSlotKey;
    exportSlug: string;
    interfacesSummary: string;
  }
> = {
  'youtube-vs-instagram': {
    label: 'YouTube vs Instagram',
    heading: 'YouTube vs Instagram : Split-Flap, Mixeur & Entonnoir',
    subtitle: '1080 × 1920 px · 60 fps · 63,3 s · 12 scènes · 3+ anim/sec · Synchro mot à mot',
    defaultQuery: 'YouTube',
    defaultUrl: 'https://www.youtube.com',
    defaultSlot: 'youtubeSiteShot',
    exportSlug: 'youtube-vs-instagram-reel',
    interfacesSummary: 'Split-Flap · Google Search · Mixeur 5 Faders · Broyeur & Story Poll',
  },
  'chatgpt-vs-google': {
    label: 'ChatGPT vs Google',
    heading: 'ChatGPT vs Google : La guerre du Zéro-Clic',
    subtitle: '1080 × 1920 px · 60 fps · 61,6 s · 8 scènes · Animations dynamiques & synchro MP3',
    defaultQuery: 'OpenAI',
    defaultUrl: 'https://openai.com/chatgpt',
    defaultSlot: 'chatgptSiteShot',
    exportSlug: 'chatgpt-vs-google-reel',
    interfacesSummary: 'Browser 10 Liens · Grille 100 · Presse Gemini · Tours ×10 · Corbeille SEO & Kanban IA',
  },
  'apple-vs-samsung': {
    label: 'Apple vs Samsung',
    heading: 'Apple vs Samsung : Tableau d’enquête & Interfaces',
    subtitle: '1080 × 1920 px · 60 fps · 62,2 s · 9 scènes · Voix off MP3 & SFX synchronisés',
    defaultQuery: 'iPhone 16 Pro',
    defaultUrl: 'https://www.apple.com/iphone',
    defaultSlot: 'appleSiteShot',
    exportSlug: 'apple-vs-samsung-reel',
    interfacesSummary: 'Liège + Loupe · Safari · Finder macOS · Réglages iOS & OneUI',
  },
};

function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  const tenths = Math.floor((s % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}.${tenths}`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sfxRef = useRef<SfxEngine | null>(null);
  if (!sfxRef.current) {
    sfxRef.current = new SfxEngine();
  }
  const assetStoreRef = useRef<VideoAssetStore | null>(null);
  if (!assetStoreRef.current) {
    assetStoreRef.current = new VideoAssetStore();
  }

  const [projectId, setProjectId] = useState<ReelProjectId>('youtube-vs-instagram');
  const [frame, setFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [theme, setTheme] = useState<ThemeVariant>('paper');
  const [showAvatar, setShowAvatar] = useState(true);
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<DeckTab>('storyboard');
  const [fontsReady, setFontsReady] = useState(false);
  const [assetTick, setAssetTick] = useState(0);

  // Web search & live screenshot state
  const [searchQuery, setSearchQuery] = useState(PROJECT_META['youtube-vs-instagram'].defaultQuery);
  const [searchResults, setSearchResults] = useState<WebSearchItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [siteUrlInput, setSiteUrlInput] = useState(PROJECT_META['youtube-vs-instagram'].defaultUrl);
  const [shotLoading, setShotLoading] = useState(false);
  const [webError, setWebError] = useState<string | null>(null);
  const [targetSlot, setTargetSlot] = useState<AssetSlotKey>(
    PROJECT_META['youtube-vs-instagram'].defaultSlot,
  );

  // Voiceover buffers per scene ID (TTS fallback) + Multi-block MP3 voice tracks
  const [voiceBuffers, setVoiceBuffers] = useState<Record<string, AudioBuffer>>({});
  const [importedAudioReady, setImportedAudioReady] = useState<
    Partial<Record<ReelProjectId, boolean>>
  >({
    'youtube-vs-instagram': true,
    'chatgpt-vs-google': true,
    'apple-vs-samsung': true,
  });
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsProgress, setTtsProgress] = useState(0);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const activeVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeAudioSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const rawAudioCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const decodedBlocksRef = useRef<Partial<Record<ReelProjectId, DecodedAudioBlock[]>>>({});
  const voiceAnalyserRef = useRef<AnalyserNode | null>(null);
  const analyserDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const activeSpeechCountRef = useRef(0);
  const playAnchorAudioTimeRef = useRef(0);
  const playAnchorStartSecRef = useRef(0);
  const playAnchorPerfRef = useRef(0);
  const scrubberRef = useRef<HTMLInputElement | null>(null);
  const clockTextRef = useRef<HTMLSpanElement | null>(null);
  const sceneLabelRef = useRef<HTMLSpanElement | null>(null);

  const projectIdRef = useRef(projectId);
  projectIdRef.current = projectId;
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const showAvatarRef = useRef(showAvatar);
  showAvatarRef.current = showAvatar;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const isExportingRef = useRef(isExporting);
  isExportingRef.current = isExporting;
  const voiceBuffersRef = useRef(voiceBuffers);
  voiceBuffersRef.current = voiceBuffers;

  const scenes = useMemo(() => getScenesForProject(projectId), [projectId]);
  const totalDurationSec = useMemo(() => getTotalDurationSec(projectId), [projectId]);
  const totalFrames = useMemo(() => getTotalFrames(projectId), [projectId]);
  const assignableSlots = SLOTS_BY_PROJECT[projectId];
  const activeMeta = PROJECT_META[projectId];

  const { scene: currentScene, sceneIndex } = useMemo(
    () => getSceneAtFrame(frame, projectId),
    [frame, projectId],
  );

  const motionProfile = useMemo(() => {
    const buckets: number[] = [];
    const totalBuckets = Math.ceil(totalDurationSec * 2);
    for (let b = 0; b < totalBuckets; b++) {
      const tSec = b * 0.5;
      const { scene } = getSceneAtFrame(Math.round(tSec * FPS), projectId);
      const localSec = tSec - scene.startSec;
      let score = 0.45;
      for (const iw of scene.impactWords) {
        if (Math.abs(localSec - iw.atSec) < 0.45) score += 0.25;
      }
      for (const bf of scene.beatOffsetsSec) {
        if (Math.abs(localSec - bf) < 0.4) score += 0.25;
      }
      if (scene.endSec - tSec < 0.5) score += 0.2;
      buckets.push(Math.min(1, score));
    }
    return buckets;
  }, [projectId, totalDurationSec]);

  // Load fonts + live Web Asset Packs + prefetch MP3 voiceovers
  useEffect(() => {
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) setFontsReady(true);
    });

    const store = assetStoreRef.current!;
    const unsub = store.subscribe(() => {
      if (mounted) setAssetTick((t) => t + 1);
    });
    void store.loadYoutubeInstagramWebPack();
    void store.loadChatgptGoogleWebPack();
    void store.loadAppleSamsungWebPack();

    // Prefetch raw MP3 bytes so playback & MP4 export start with zero delay
    for (const blocks of Object.values(DEFAULT_PROJECT_AUDIO)) {
      if (!blocks) continue;
      for (const blk of blocks) {
        if (!rawAudioCacheRef.current.has(blk.url)) {
          void fetch(blk.url)
            .then((res) => (res.ok ? res.arrayBuffer() : null))
            .then((buf) => {
              if (mounted && buf) {
                rawAudioCacheRef.current.set(blk.url, buf);
              }
            })
            .catch(() => undefined);
        }
      }
    }

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const ensureVoiceAnalyser = useCallback((sfx: SfxEngine): AnalyserNode | null => {
    const ctx = sfx.ensureContext();
    const master = sfx.getMasterNode();
    if (!master) return null;
    if (!voiceAnalyserRef.current || voiceAnalyserRef.current.context !== ctx) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      analyser.connect(master);
      voiceAnalyserRef.current = analyser;
      analyserDataRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    }
    return voiceAnalyserRef.current;
  }, []);

  const computeLiveSpeechLevel = useCallback((): number => {
    if (!isPlayingRef.current && !isExportingRef.current) {
      return 0;
    }
    const analyser = voiceAnalyserRef.current;
    const buf = analyserDataRef.current;
    if (!analyser || !buf || activeSpeechCountRef.current <= 0) {
      return 0.08;
    }
    analyser.getByteTimeDomainData(buf);
    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) {
      const sample = (buf[i] - 128) / 128;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / buf.length);
    return Math.min(1, Math.max(0, rms * 4.4));
  }, []);

  const drawCurrent = useCallback(
    (f: number) => {
      const canvas = canvasRef.current;
      const assets = assetStoreRef.current;
      if (!canvas || !assets) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderVideoFrame(ctx, f, {
        projectId: projectIdRef.current,
        theme: themeRef.current,
        showAvatar: showAvatarRef.current,
        assets,
        speechLevel: computeLiveSpeechLevel(),
      });
    },
    [computeLiveSpeechLevel],
  );

  useEffect(() => {
    drawCurrent(frame);
  }, [frame, projectId, theme, showAvatar, fontsReady, assetTick, drawCurrent]);

  const stopActiveVoice = useCallback(() => {
    if (activeVoiceSourceRef.current) {
      try {
        activeVoiceSourceRef.current.stop();
      } catch {
        // ignore if already ended
      }
      activeVoiceSourceRef.current = null;
    }
    for (const src of activeAudioSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // ignore if already ended
      }
    }
    activeAudioSourcesRef.current = [];
    activeSpeechCountRef.current = 0;
  }, []);

  const ensureProjectAudioDecoded = useCallback(
    async (pid: ReelProjectId, sfx: SfxEngine): Promise<DecodedAudioBlock[]> => {
      const existing = decodedBlocksRef.current[pid];
      if (existing && existing.length > 0) return existing;

      const specs = DEFAULT_PROJECT_AUDIO[pid];
      if (!specs || specs.length === 0) return [];

      const ctx = sfx.ensureContext();
      const decoded: DecodedAudioBlock[] = [];
      for (const spec of specs) {
        let raw = rawAudioCacheRef.current.get(spec.url);
        if (!raw) {
          const resp = await fetch(spec.url);
          if (!resp.ok) {
            throw new Error(`Impossible de charger l'audio : ${spec.label}`);
          }
          raw = await resp.arrayBuffer();
          rawAudioCacheRef.current.set(spec.url, raw);
        }
        const buffer = await ctx.decodeAudioData(raw.slice(0));
        decoded.push({ ...spec, buffer });
      }
      decodedBlocksRef.current[pid] = decoded;
      setImportedAudioReady((prev) => ({ ...prev, [pid]: true }));
      return decoded;
    },
    [],
  );

  const scheduleProjectBlocksFrom = useCallback(
    (pid: ReelProjectId, startSec: number, sfx: SfxEngine): number => {
      const ctx = sfx.ensureContext();
      const blocks = decodedBlocksRef.current[pid];
      const now = ctx.currentTime;
      if (!blocks || blocks.length === 0) return now;
      const analyser = ensureVoiceAnalyser(sfx);
      const dest: AudioNode | null = analyser ?? sfx.getMasterNode();
      if (!dest) return now;

      for (const blk of blocks) {
        const blkEnd = blk.startSec + blk.buffer.duration;
        if (blkEnd <= startSec) continue;

        const src = ctx.createBufferSource();
        src.buffer = blk.buffer;
        src.connect(dest);

        if (startSec <= blk.startSec) {
          const delay = blk.startSec - startSec;
          src.start(now + delay, 0);
        } else {
          const offset = startSec - blk.startSec;
          src.start(now, offset);
        }

        activeSpeechCountRef.current += 1;
        src.onended = () => {
          activeSpeechCountRef.current = Math.max(0, activeSpeechCountRef.current - 1);
          activeAudioSourcesRef.current = activeAudioSourcesRef.current.filter((s) => s !== src);
        };
        activeAudioSourcesRef.current.push(src);
      }
      return now;
    },
    [ensureVoiceAnalyser],
  );

  const handleSelectProject = (nextProject: ReelProjectId) => {
    if (nextProject === projectId || isExporting) return;
    stopActiveVoice();
    setIsPlaying(false);
    setFrame(0);
    frameRef.current = 0;
    projectIdRef.current = nextProject;
    setProjectId(nextProject);
    const meta = PROJECT_META[nextProject];
    setSearchQuery(meta.defaultQuery);
    setSiteUrlInput(meta.defaultUrl);
    setTargetSlot(meta.defaultSlot);
    setSearchResults([]);
    setWebError(null);
    setTtsError(null);
    if (nextProject === 'youtube-vs-instagram') {
      void assetStoreRef.current?.loadYoutubeInstagramWebPack();
    } else if (nextProject === 'chatgpt-vs-google') {
      void assetStoreRef.current?.loadChatgptGoogleWebPack();
    } else {
      void assetStoreRef.current?.loadAppleSamsungWebPack();
    }
  };

  const triggerEventsBetween = useCallback(
    (prevFrame: number, nextFrame: number) => {
      const sfx = sfxRef.current;
      if (!sfx) return;

      const pid = projectIdRef.current;
      const hasBlockAudio = (decodedBlocksRef.current[pid]?.length ?? 0) > 0;
      const projectScenes = getScenesForProject(pid);

      for (let i = 0; i < projectScenes.length; i++) {
        const sc = projectScenes[i];
        const sceneStartFrame = Math.round(sc.startSec * FPS);
        const sceneEndFrame = Math.round(sc.endSec * FPS);
        const sceneFrames = Math.max(1, sceneEndFrame - sceneStartFrame);

        if (prevFrame < sceneStartFrame && nextFrame >= sceneStartFrame) {
          // Play pose-transition whoosh when avatar pose changes across a scene cut
          if (i > 0 && showAvatarRef.current) {
            const prevSc = projectScenes[i - 1];
            const prevOutPose = prevSc.avatarSecondaryPose ?? prevSc.avatarPose;
            if (sc.avatarPose !== prevOutPose) {
              sfx.play('whooshPose');
            }
          }

          if (!hasBlockAudio) {
            const buf = voiceBuffersRef.current[sc.id];
            if (buf) {
              if (activeVoiceSourceRef.current) {
                try {
                  activeVoiceSourceRef.current.stop();
                } catch {
                  // ignore
                }
                activeVoiceSourceRef.current = null;
                activeSpeechCountRef.current = Math.max(0, activeSpeechCountRef.current - 1);
              }
              const ctx = sfx.ensureContext();
              const analyser = ensureVoiceAnalyser(sfx);
              const dest: AudioNode | null = analyser ?? sfx.getMasterNode();
              if (dest) {
                const src = ctx.createBufferSource();
                src.buffer = buf;
                const sceneDur = sc.endSec - sc.startSec;
                if (buf.duration > sceneDur * 0.96) {
                  src.playbackRate.value = Math.min(1.32, buf.duration / (sceneDur * 0.92));
                }
                src.connect(dest);
                src.start();
                activeSpeechCountRef.current += 1;
                src.onended = () => {
                  activeSpeechCountRef.current = Math.max(0, activeSpeechCountRef.current - 1);
                  if (activeVoiceSourceRef.current === src) {
                    activeVoiceSourceRef.current = null;
                  }
                };
                activeVoiceSourceRef.current = src;
              }
            }
          }
        }

        // Play pose-transition whoosh on mid-scene secondary pose switch
        if (sc.avatarSecondaryPose && sc.avatarSecondaryPose !== sc.avatarPose && showAvatarRef.current) {
          const switchFrame = sceneStartFrame + Math.round(sceneFrames * (sc.poseSwitchRatio ?? 0.52)) + 1;
          if (prevFrame < switchFrame && nextFrame >= switchFrame) {
            sfx.play('whooshPose');
          }
        }

        for (const cue of sc.sfxCues) {
          const cueFrame = Math.round((sc.startSec + cue.atSec) * FPS);
          if (prevFrame < cueFrame && nextFrame >= cueFrame) {
            sfx.play(cue.type);
          }
        }
      }
    },
    [ensureVoiceAnalyser],
  );

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastCheckedFrame = frameRef.current - 1;
    let lastReactSyncMs = 0;
    let lastSceneIdx = -1;

    const tick = (perfNow: number) => {
      const ctx = sfxRef.current?.ensureContext();
      const elapsedSec =
        ctx && ctx.state === 'running'
          ? Math.max(0, ctx.currentTime - playAnchorAudioTimeRef.current)
          : Math.max(0, (performance.now() - playAnchorPerfRef.current) / 1000);
      const nextFrame = Math.floor((playAnchorStartSecRef.current + elapsedSec) * FPS);
      const pid = projectIdRef.current;
      const maxFrames = getTotalFrames(pid);

      if (nextFrame >= maxFrames) {
        stopActiveVoice();
        frameRef.current = 0;
        drawCurrent(0);
        setFrame(0);
        if (!isExporting) {
          setIsPlaying(false);
        }
        return;
      }

      if (nextFrame > lastCheckedFrame) {
        triggerEventsBetween(lastCheckedFrame, nextFrame);
        lastCheckedFrame = nextFrame;
      }

      if (nextFrame !== frameRef.current) {
        frameRef.current = nextFrame;
        // Draw directly to 2D canvas at full 60fps — ZERO React re-render overhead!
        drawCurrent(nextFrame);

        if (scrubberRef.current) {
          scrubberRef.current.value = String(nextFrame);
        }
        if (clockTextRef.current) {
          clockTextRef.current.textContent = `${formatClock(nextFrame / FPS)} / ${formatClock(getTotalDurationSec(pid))}`;
        }

        const { scene, sceneIndex: si } = getSceneAtFrame(nextFrame, pid);
        if (sceneLabelRef.current) {
          sceneLabelRef.current.textContent = scene.indexLabel;
        }
        // Only reconcile React tree on scene cut or every 250ms (4Hz instead of 60Hz)
        if (si !== lastSceneIdx || perfNow - lastReactSyncMs > 250) {
          lastSceneIdx = si;
          lastReactSyncMs = perfNow;
          setFrame(nextFrame);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [isPlaying, isExporting, drawCurrent, stopActiveVoice, triggerEventsBetween]);

  const handleTogglePlay = async () => {
    const sfx = sfxRef.current;
    if (!sfx) return;
    const ctx = sfx.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (isPlaying) {
      stopActiveVoice();
      setIsPlaying(false);
      return;
    }

    let startFrame = frameRef.current;
    if (startFrame >= totalFrames - 2) {
      startFrame = 0;
      setFrame(0);
      frameRef.current = 0;
    }

    const startSec = startFrame / FPS;
    const pid = projectIdRef.current;
    let audioStartTime = ctx.currentTime;
    try {
      await ensureProjectAudioDecoded(pid, sfx);
      stopActiveVoice();
      audioStartTime = scheduleProjectBlocksFrom(pid, startSec, sfx);
    } catch (err: unknown) {
      setTtsError(err instanceof Error ? err.message : 'Erreur de lecture audio.');
    }
    playAnchorStartSecRef.current = startSec;
    playAnchorAudioTimeRef.current = audioStartTime;
    playAnchorPerfRef.current = performance.now();
    setIsPlaying(true);
  };

  const handleRestart = async () => {
    const sfx = sfxRef.current;
    if (!sfx) return;
    const ctx = sfx.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    stopActiveVoice();
    setFrame(0);
    frameRef.current = 0;

    const pid = projectIdRef.current;
    let audioStartTime = ctx.currentTime;
    try {
      await ensureProjectAudioDecoded(pid, sfx);
      audioStartTime = scheduleProjectBlocksFrom(pid, 0, sfx);
    } catch (err: unknown) {
      setTtsError(err instanceof Error ? err.message : 'Erreur de lecture audio.');
    }
    playAnchorStartSecRef.current = 0;
    playAnchorAudioTimeRef.current = audioStartTime;
    playAnchorPerfRef.current = performance.now();
    setIsPlaying(true);
  };

  const handleScrub = (newFrame: number) => {
    stopActiveVoice();
    setIsPlaying(false);
    setFrame(newFrame);
    frameRef.current = newFrame;
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    sfxRef.current?.setMuted(next);
  };

  const handleGenerateVoiceover = async () => {
    if (ttsLoading) return;
    setTtsLoading(true);
    setTtsError(null);
    setTtsProgress(0);

    try {
      const audioCtx = sfxRef.current!.ensureContext();
      const loaded: Record<string, AudioBuffer> = { ...voiceBuffers };
      const projectScenes = getScenesForProject(projectIdRef.current);
      let completed = 0;

      for (const sc of projectScenes) {
        if (!loaded[sc.id]) {
          const res = await fetch('/api/tts-scene', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sceneId: sc.id, text: sc.narration }),
          });
          const data = (await res.json()) as {
            audioBase64?: string;
            error?: string;
          };
          if (!res.ok || !data.audioBase64) {
            throw new Error(data.error || `Erreur audio sur la scène ${sc.indexLabel}`);
          }
          const arrayBuf = decodeBase64ToArrayBuffer(data.audioBase64);
          loaded[sc.id] = await audioCtx.decodeAudioData(arrayBuf);
        }
        completed += 1;
        setTtsProgress(completed);
      }

      setVoiceBuffers(loaded);
    } catch (err: unknown) {
      setTtsError(
        err instanceof Error ? err.message : 'Impossible de générer la voix off.',
      );
    } finally {
      setTtsLoading(false);
    }
  };

  const handleWebSearch = async () => {
    if (!searchQuery.trim() || searchLoading) return;
    setSearchLoading(true);
    setWebError(null);
    try {
      const resp = await fetch(
        `/api/web-asset/search?q=${encodeURIComponent(searchQuery.trim())}`,
      );
      const data = (await resp.json()) as {
        results?: WebSearchItem[];
        error?: string;
      };
      if (!resp.ok) throw new Error(data.error || 'Recherche web impossible');
      setSearchResults(data.results ?? []);
    } catch (err: unknown) {
      setWebError(err instanceof Error ? err.message : 'Erreur recherche web');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleCaptureSite = async () => {
    if (!siteUrlInput.trim() || shotLoading) return;
    setShotLoading(true);
    setWebError(null);
    try {
      const resp = await fetch(
        `/api/web-asset/screenshot?format=json&url=${encodeURIComponent(
          siteUrlInput.trim(),
        )}`,
      );
      const data = (await resp.json()) as {
        proxyUrl?: string;
        targetUrl?: string;
        error?: string;
      };
      if (!resp.ok || !data.proxyUrl) {
        throw new Error(data.error || 'Capture impossible');
      }
      assetStoreRef.current?.loadImage(targetSlot, data.proxyUrl);
      setSearchResults((prev) => [
        {
          id: `shot-${Date.now()}`,
          title: `Capture ${data.targetUrl ?? siteUrlInput}`,
          kind: 'screenshot',
          url: data.proxyUrl!,
          source: 'Capture Live',
        },
        ...prev,
      ]);
    } catch (err: unknown) {
      setWebError(err instanceof Error ? err.message : 'Erreur capture web');
    } finally {
      setShotLoading(false);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    if (file.type.startsWith('video/')) {
      assetStoreRef.current?.loadVideo('customVideoClip', objUrl);
    } else if (file.type.startsWith('image/')) {
      assetStoreRef.current?.loadImage(targetSlot, objUrl);
    }
  };

  const handleCustomVoiceUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sfxRef.current) return;
    setTtsError(null);
    try {
      const ctx = sfxRef.current.ensureContext();
      const raw = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(raw);
      const pid = projectIdRef.current;
      decodedBlocksRef.current[pid] = [
        {
          url: URL.createObjectURL(file),
          startSec: 0,
          durationSec: decoded.duration,
          label: file.name,
          buffer: decoded,
        },
      ];
      setImportedAudioReady((prev) => ({ ...prev, [pid]: true }));
    } catch {
      setTtsError('Impossible de décoder ce fichier audio MP3/WAV.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportVideo = async () => {
    if (isExporting) return;
    const canvas = canvasRef.current;
    const sfx = sfxRef.current;
    if (!canvas || !sfx) return;

    stopActiveVoice();
    setIsPlaying(false);
    setIsExporting(true);
    isExportingRef.current = true;
    setExportStatus('Préparation audio...');

    try {
      const pid = projectIdRef.current;
      sfx.ensureContext();
      await ensureProjectAudioDecoded(pid, sfx);

      setExportStatus('Enregistrement 60 fps...');
      const canvasStream = canvas.captureStream(FPS);
      const audioStream = sfx.getStream();
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combinedStream = new MediaStream(tracks);

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 8_000_000,
      });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const recordingDone = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType }));
        };
      });

      const exportCtx = sfx.ensureContext();
      if (exportCtx.state === 'suspended') {
        await exportCtx.resume();
      }
      recorder.start(250);
      const audioStartTime = scheduleProjectBlocksFrom(pid, 0, sfx);
      const startPerf = performance.now();

      await new Promise<void>((resolve) => {
        const exportTotalFrames = getTotalFrames(projectIdRef.current);
        let lastEventFrame = -1;

        let lastPct = -1;

        const step = () => {
          const elapsedSec =
            exportCtx.state === 'running'
              ? Math.max(0, exportCtx.currentTime - audioStartTime)
              : Math.max(0, (performance.now() - startPerf) / 1000);
          const currentF = Math.floor(elapsedSec * FPS);

          if (currentF >= exportTotalFrames) {
            drawCurrent(exportTotalFrames - 1);
            setFrame(exportTotalFrames - 1);
            resolve();
            return;
          }

          if (currentF > lastEventFrame) {
            triggerEventsBetween(lastEventFrame, currentF);
            lastEventFrame = currentF;
          }

          drawCurrent(currentF);
          if (scrubberRef.current) {
            scrubberRef.current.value = String(currentF);
          }
          const pct = Math.round((currentF / exportTotalFrames) * 100);
          if (pct !== lastPct) {
            lastPct = pct;
            setExportStatus(`Rendu ${pct}%`);
          }
          requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
      });

      stopActiveVoice();
      recorder.stop();
      const webmBlob = await recordingDone;
      const exportSlug = PROJECT_META[projectIdRef.current].exportSlug;

      setExportStatus('Conversion MP4...');
      const mp4Res = await fetch('/api/export-mp4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: webmBlob,
      });

      if (mp4Res.ok) {
        const mp4Blob = await mp4Res.blob();
        const url = URL.createObjectURL(mp4Blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${exportSlug}.mp4`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const url = URL.createObjectURL(webmBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${exportSlug}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportStatus('');
    }
  };

  const hasImportedVoice = Boolean(importedAudioReady[projectId]);
  const voiceCount = scenes.filter((sc) => Boolean(voiceBuffers[sc.id])).length;
  const allVoicesReady = hasImportedVoice || voiceCount === scenes.length;
  const loadedAssetEntries = useMemo(() => {
    void assetTick;
    return assetStoreRef.current?.getAll() ?? [];
  }, [assetTick]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="font-display text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            MotionReel Studio
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('storyboard')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'storyboard'
                  ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-[#E63946]'
                  : 'hover:text-slate-900'
              }`}
            >
              Plan seconde par seconde
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('webmedia')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'webmedia'
                  ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-[#E63946]'
                  : 'hover:text-slate-900'
              }`}
            >
              Médiathèque Web
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rules')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'rules'
                  ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-[#E63946]'
                  : 'hover:text-slate-900'
              }`}
            >
              Règles & Rythme
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportVideo}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E63946] hover:bg-[#d12f3c] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{exportStatus || 'Export en cours'}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Exporter MP4</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Zone Sandbox Layout */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Zone: 9:16 Video Player Stage */}
        <section className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[380px] bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-[#F4F1EA] border border-slate-200">
              <canvas
                ref={canvasRef}
                width={VIDEO_WIDTH}
                height={VIDEO_HEIGHT}
                className="w-full h-full block"
              />
            </div>

            {/* Scrubber & Playback Deck */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-mono-tech tabular-nums">
                <span ref={sceneLabelRef}>{currentScene.indexLabel}</span>
                <span ref={clockTextRef}>
                  {formatClock(frame / FPS)} / {formatClock(totalDurationSec)}
                </span>
              </div>

              <input
                ref={scrubberRef}
                type="range"
                aria-label="Position dans la vidéo"
                min={0}
                max={totalFrames - 1}
                value={frame}
                onChange={(e) => handleScrub(Number(e.target.value))}
                disabled={isExporting}
                className="w-full accent-[#E63946] cursor-pointer"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    disabled={isExporting}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>Lire</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRestart}
                    disabled={isExporting}
                    aria-label="Recommencer la vidéo"
                    className="p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={muted ? 'Activer le son' : 'Couper le son'}
                    className="p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    {muted ? (
                      <VolumeX className="w-4 h-4 text-[#E63946]" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>MP3</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleCustomVoiceUpload}
                      disabled={isExporting}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleGenerateVoiceover}
                    disabled={ttsLoading || allVoicesReady || isExporting}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {ttsLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E63946]" />
                        <span>
                          Voix {ttsProgress}/{scenes.length}
                        </span>
                      </>
                    ) : hasImportedVoice ? (
                      <>
                        <Mic className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Voix MP3 prête</span>
                      </>
                    ) : allVoicesReady ? (
                      <>
                        <Mic className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Voix IA prête</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-[#E63946]" />
                        <span>Générer voix off</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {ttsError && (
                <p className="text-xs text-[#E63946] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {ttsError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Right Zone: Controls, Storyboard, Web Media Library & Motion Rules */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance">
                  {activeMeta.heading}
                </h1>
                <p className="mt-1 text-sm text-slate-500 tabular-nums">
                  {activeMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">Vidéo</span>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      'youtube-vs-instagram',
                      'chatgpt-vs-google',
                      'apple-vs-samsung',
                    ] as ReelProjectId[]
                  ).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => handleSelectProject(pid)}
                      disabled={isExporting}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        projectId === pid
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {PROJECT_META[pid].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">Thème visuel</span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setTheme('paper')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'paper'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Créateur Papier
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('studio')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === 'studio'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Studio Sombre
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">Avatar</span>
                <button
                  type="button"
                  onClick={() => setShowAvatar((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showAvatar
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{showAvatar ? 'Affiché' : 'Masqué'}</span>
                </button>
              </div>

              {/* Mobile tab switcher */}
              <div className="flex md:hidden items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('storyboard')}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    activeTab === 'storyboard' ? 'bg-white font-semibold' : 'text-slate-600'
                  }`}
                >
                  Séquences
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('webmedia')}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    activeTab === 'webmedia' ? 'bg-white font-semibold' : 'text-slate-600'
                  }`}
                >
                  Web
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('rules')}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    activeTab === 'rules' ? 'bg-white font-semibold' : 'text-slate-600'
                  }`}
                >
                  Rythme
                </button>
              </div>
            </div>
          </div>

          {activeTab === 'storyboard' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Plan détaillé à la seconde près ({scenes.length} scènes)
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  Scène active : {sceneIndex + 1} / {scenes.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {scenes.map((sc, idx) => {
                  const isActive = idx === sceneIndex;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleScrub(Math.round(sc.startSec * FPS))}
                      className={`w-full text-left py-4 px-3 rounded-xl transition-colors cursor-pointer flex flex-col gap-2.5 ${
                        isActive ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-full flex items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tech tabular-nums">
                            <span className={isActive ? 'text-[#E63946] font-semibold' : ''}>
                              {sc.indexLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{sc.title}</span>
                            {voiceBuffers[sc.id] && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700">Voix prête</span>
                              </>
                            )}
                          </div>
                          <p className="text-sm text-slate-800 leading-relaxed">
                            {sc.narration}
                          </p>
                        </div>

                        <span className="text-xs font-mono-tech text-slate-500 tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                          {sc.startSec.toFixed(1)}s – {sc.endSec.toFixed(1)}s
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 pl-1">
                        {sc.beatSheet.map((beat) => (
                          <div
                            key={beat.timeRange}
                            className="flex flex-wrap sm:flex-nowrap items-baseline gap-2 text-xs text-slate-600"
                          >
                            <span className="font-mono-tech text-[11px] font-semibold text-[#E63946] tabular-nums whitespace-nowrap shrink-0">
                              {beat.timeRange}
                            </span>
                            <span className="text-slate-700">{beat.visualAction}</span>
                            <span className="text-slate-400 hidden sm:inline">·</span>
                            <span className="text-[11px] text-slate-500 whitespace-nowrap">
                              {beat.uniqueProps}
                            </span>
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'webmedia' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Récupération Web en direct &amp; Médias personnalisés
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Recherche des logos ou photos produits sur le web, capture n&apos;importe quel site web en direct, ou importe un enregistrement vidéo pour l&apos;injecter dans la vidéo.
                </p>
              </div>

              {/* Target slot + Local video/image upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="slot-select"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Emplacement cible dans la vidéo
                  </label>
                  <select
                    id="slot-select"
                    value={targetSlot}
                    onChange={(e) => setTargetSlot(e.target.value as AssetSlotKey)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  >
                    {assignableSlots.map((slot) => (
                      <option key={slot.key} value={slot.key}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-600 mb-1.5">
                    Importer un enregistrement vidéo / capture
                  </span>
                  <label className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#E63946]" />
                    <span>Choisir vidéo MP4/WebM ou image</span>
                    <input
                      type="file"
                      accept="video/*,image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Search Web Logos & Product Images */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleWebSearch();
                      }}
                      placeholder="Rechercher un logo ou produit (ex: Apple, Galaxy S24, AirPods)..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleWebSearch}
                    disabled={searchLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {searchLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Globe className="w-3.5 h-3.5" />
                    )}
                    <span>Chercher sur le web</span>
                  </button>
                </div>

                {/* Live Website Screenshot capture */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Camera className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={siteUrlInput}
                      onChange={(e) => setSiteUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleCaptureSite();
                      }}
                      placeholder="https://www.apple.com"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCaptureSite}
                    disabled={shotLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {shotLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E63946]" />
                    ) : (
                      <Camera className="w-3.5 h-3.5 text-[#E63946]" />
                    )}
                    <span>Capturer le site</span>
                  </button>
                </div>

                {webError && (
                  <p className="text-xs text-[#E63946] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {webError}
                  </p>
                )}
              </div>

              {/* Search results grid */}
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Résultats trouvés — clique pour injecter dans « {assignableSlots.find((s) => s.key === targetSlot)?.label} »
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => assetStoreRef.current?.loadImage(targetSlot, item.url)}
                        className="group text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#E63946] bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="h-24 w-full rounded-lg bg-white border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                          <img
                            src={item.url}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="mt-2 text-xs font-medium text-slate-800 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.source} · {item.kind}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Currently loaded assets inside the video */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-700">
                  Éléments web actifs dans cette vidéo ({loadedAssetEntries.filter((e) => e.media.ready).length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {loadedAssetEntries.map(({ key, media }) => (
                    <div
                      key={key}
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
                    >
                      <div className="h-20 w-full rounded-lg bg-white border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                        {media.kind === 'video' ? (
                          <div className="flex flex-col items-center gap-1 text-slate-600">
                            <Film className="w-5 h-5 text-[#E63946]" />
                            <span className="text-[10px]">Clip vidéo actif</span>
                          </div>
                        ) : (
                          <img
                            src={media.url}
                            alt={key}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        )}
                      </div>
                      <div className="mt-1.5 text-[11px] font-mono-tech text-slate-700 truncate">
                        {key}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Courbe d&apos;activité visuelle (tranches de 0,5 s)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Chaque barre reflète la densité d&apos;animation : aucun passage statique supérieur à 1,2 s.
                </p>
                <div className="mt-4 h-28 flex items-end gap-1 pt-2 border-b border-slate-200">
                  {motionProfile.map((val, idx) => {
                    const barSec = idx * 0.5;
                    const active = Math.abs(frame / FPS - barSec) < 0.5;
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Aller à ${barSec.toFixed(1)} secondes`}
                        onClick={() => handleScrub(Math.round(barSec * FPS))}
                        style={{ height: `${Math.round(val * 100)}%` }}
                        className={`flex-1 rounded-t transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E63946]'
                            : val < 0.5
                              ? 'bg-slate-300 hover:bg-slate-400'
                              : 'bg-slate-800 hover:bg-slate-700'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500">Accroche liège + loupe</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    &le; 1,5 seconde
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Cartes punaisées avec vraies photos web, fils rouges et loupe mobile dès les premières frames.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500">Reproduction d&apos;interfaces</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900">
                    {activeMeta.interfacesSummary}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Menu clic droit Finder, fenêtre Safari avec capture site en direct, YouTube Studio, Stories et commentaires Instagram.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500">Physique &amp; transitions</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    Spring · Whip 0,43 s · Halftone
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Anticipation sous-titres -0,15 s, zoom kick ×1,08, onde halftone et bris de verre.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200">
                  <div className="text-xs text-slate-500">Sources web connectées</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900">
                    Logos · Photos · Captures · Vidéo
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Proxy serveur sans blocage CORS pour intégration directe dans l&apos;export MP4 60 fps.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
