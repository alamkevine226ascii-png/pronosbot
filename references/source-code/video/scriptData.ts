import { FPS, ThemeVariant } from './motion';

export type ReelProjectId =
  | 'youtube-vs-instagram'
  | 'chatgpt-vs-google'
  | 'apple-vs-samsung';

export type AvatarPose =
  | 'wave'
  | 'bothUp'
  | 'pointUp'
  | 'pointLeft'
  | 'pointRight'
  | 'shocked'
  | 'thumbsUp'
  | 'count1'
  | 'count2'
  | 'wink';

export type SfxType =
  | 'subBoom'
  | 'whooshPose'
  | 'whipWhoosh'
  | 'pop'
  | 'popCascade'
  | 'stamp'
  | 'paperSlide'
  | 'uiClick'
  | 'typingTick'
  | 'cashDing'
  | 'scanSweep'
  | 'rejectBuzz'
  | 'shatter'
  | 'shutter'
  | 'whoosh'
  | 'click'
  | 'ding'
  | 'typing';

export interface ProjectAudioBlock {
  url: string;
  startSec: number;
  durationSec: number;
  label: string;
}

export const DEFAULT_PROJECT_AUDIO: Partial<Record<ReelProjectId, ProjectAudioBlock[]>> = {
  'youtube-vs-instagram': [
    {
      url: '/assets/aistudio/speechma_clone_cloned_voice_m_me_cr_ateur_m_me_cam_ra_m_at_2-27-07PM_on_December_18th_2026_1f63f096.mp3',
      startSec: 0,
      durationSec: 34.368,
      label: 'Bloc 1 · 0,0s – 34,4s',
    },
    {
      url: '/assets/aistudio/speechma_audio_VOLTRIX_at_2_33_11_PM_on_December_18th_2026_e28e3357.mp3',
      startSec: 34.368,
      durationSec: 28.968,
      label: 'Bloc 2 · 34,4s – 63,3s',
    },
  ],
  'chatgpt-vs-google': [
    {
      url: '/assets/aistudio/speechma_audio_VOLTRIX_at_2_37_06_PM_on_December_18th_2026_6068e0fc.mp3',
      startSec: 0,
      durationSec: 31.296,
      label: 'Bloc 1 · 0,0s – 31,3s',
    },
    {
      url: '/assets/aistudio/speechma_audio_VOLTRIX_at_2_38_34_PM_on_December_18th_2026_5378a1c4.mp3',
      startSec: 31.296,
      durationSec: 30.336,
      label: 'Bloc 2 · 31,3s – 61,6s',
    },
  ],
  'apple-vs-samsung': [
    {
      url: '/assets/aistudio/speechma_audio_VOLTRIX_at_9_12_45_PM_on_December_18th_2026_6f4fcb2c.mp3',
      startSec: 0,
      durationSec: 29.256,
      label: 'Bloc 1 · 0,0s – 29,3s',
    },
    {
      url: '/assets/aistudio/speechma_audio_VOLTRIX_at_9_16_15_PM_on_December_18th_2026_da32a55d.mp3',
      startSec: 29.256,
      durationSec: 32.928,
      label: 'Bloc 2 · 29,3s – 62,2s',
    },
  ],
};

export interface EditorialToken {
  text: string;
  italicRed?: boolean;
}

export interface TimedWord {
  word: string;
  atSec: number; // relative to scene.startSec
  italicRed?: boolean;
}

export interface CaptionPhrase {
  startSec: number; // relative to scene.startSec
  endSec: number;   // relative to scene.startSec
  words: TimedWord[];
}

export interface ImpactWord {
  word: string;
  atSec: number;
  highlight?: 'red' | 'yellow' | 'none';
}

export interface SfxCue {
  type: SfxType;
  atSec: number;
}

export interface SecondBeat {
  timeRange: string;
  visualAction: string;
  uniqueProps: string;
}

export interface ReelScene {
  id: string;
  indexLabel: string;
  rightMeta: string;
  title: string;
  startSec: number;
  endSec: number;
  narration: string;
  themeOverride?: ThemeVariant;
  editorialLine1: EditorialToken[];
  editorialLine2: EditorialToken[];
  captionPhrases?: CaptionPhrase[];
  impactWords: ImpactWord[];
  beatOffsetsSec: number[];
  sfxCues: SfxCue[];
  avatarPose: AvatarPose;
  avatarSecondaryPose?: AvatarPose;
  poseSwitchRatio?: number;
  transitionOut?: 'whip' | 'halftone' | 'shatter';
  beatSheet: SecondBeat[];
}

/**
 * Splits a spoken phrase proportionally by syllable/length across exact [startSec, endSec] audio bounds
 */
function buildPhrase(
  startSec: number,
  endSec: number,
  text: string,
  redWords: string[] = [],
): CaptionPhrase {
  const redSet = new Set(redWords.map((w) => w.toLowerCase()));
  const parts = text.trim().split(/\s+/);
  const weights = parts.map((p) => {
    const clean = p.replace(/[^a-zA-ZÀ-ÿ0-9]/g, '');
    return Math.max(1.6, clean.length * 0.72 + 1.1);
  });
  const totalW = weights.reduce((a, b) => a + b, 0);
  const dur = Math.max(0.25, endSec - startSec);
  let cursor = startSec;
  const words: TimedWord[] = parts.map((p, i) => {
    const at = cursor;
    cursor += (weights[i] / totalW) * dur;
    const norm = p.replace(/[^a-zA-ZÀ-ÿ0-9]/g, '').toLowerCase();
    return {
      word: p,
      atSec: Number(at.toFixed(3)),
      italicRed: redSet.has(norm),
    };
  });
  return { startSec, endSec, words };
}

/* =====================================================================
 * VIDEO 1 : YOUTUBE VS INSTAGRAM (63.336s) — REBUILT 100% FROM VOICEOVER
 * Every scene cut & word phrase locked to real ffmpeg RMS pause timings
 * ===================================================================== */
export const YOUTUBE_INSTAGRAM_SCENES: ReelScene[] = [
  {
    id: 'yt-same-camera',
    indexLabel: '01 · LE MÊME SETUP',
    rightMeta: '1 VIDÉO · 2 MONDES',
    title: 'Créateur, Caméra REC, Cut Timeline & Duel ≠',
    startSec: 0.0,
    endSec: 5.0,
    narration:
      'Même créateur, même caméra, même montage, mais entre YouTube et Instagram, rien ne fonctionne pareil.',
    editorialLine1: [
      { text: 'Même créateur, ' },
      { text: 'même caméra,', italicRed: true },
    ],
    editorialLine2: [{ text: 'rien ne fonctionne pareil.' }],
    captionPhrases: [
      buildPhrase(0.0, 2.52, 'Même créateur, même caméra, même montage,', ['caméra', 'montage']),
      buildPhrase(2.58, 4.92, 'mais entre YouTube et Instagram, rien ne fonctionne pareil.', ['youtube', 'instagram', 'rien']),
    ],
    impactWords: [
      { word: 'MÊME', atSec: 0.1, highlight: 'none' },
      { word: 'CAMÉRA', atSec: 1.05, highlight: 'yellow' },
      { word: 'MONTAGE', atSec: 1.85, highlight: 'none' },
      { word: 'RIEN PAREIL', atSec: 3.9, highlight: 'red' },
    ],
    beatOffsetsSec: [0.08, 0.9, 1.75, 2.7, 3.4, 4.2],
    sfxCues: [
      { type: 'pop', atSec: 0.06 },
      { type: 'shutter', atSec: 0.85 },
      { type: 'uiClick', atSec: 1.65 },
      { type: 'whipWhoosh', atSec: 2.6 },
      { type: 'subBoom', atSec: 3.2 },
      { type: 'rejectBuzz', atSec: 3.95 },
      { type: 'stamp', atSec: 4.3 },
    ],
    avatarPose: 'wave',
    avatarSecondaryPose: 'bothUp',
    poseSwitchRatio: 0.52,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '0.0s – 1.6s', visualAction: 'Badge créateur, caméra cinéma REC clignotante & claps studio', uniqueProps: 'Caméra REC + Clap' },
      { timeRange: '1.6s – 2.7s', visualAction: 'Timeline de montage avec lame de découpe animée', uniqueProps: 'Timeline Cut live' },
      { timeRange: '2.7s – 5.0s', visualAction: 'YouTube vs Instagram s’entrechoquent avec ≠ électrique et tampon RIEN PAREIL', uniqueProps: 'Split Duel + Tampon' },
    ],
  },
  {
    id: 'yt-18min-3sec',
    indexLabel: '02 · L’ENTRÉE',
    rightMeta: '18 MIN VS 3 SEC',
    title: 'Lecteur 16:9 (18 min) vs Chrono Reels 3…2…1… Pouce',
    startSec: 5.0,
    endSec: 12.48,
    narration:
      'Regarde la différence d’entrée : sur YouTube, on vient chercher 18 minutes de réponses. Sur Instagram, tu as exactement 3 secondes pour bloquer le pouce.',
    editorialLine1: [
      { text: 'YouTube : ' },
      { text: '18 minutes', italicRed: true },
    ],
    editorialLine2: [{ text: 'Instagram : 3 secondes.' }],
    captionPhrases: [
      buildPhrase(0.08, 1.44, 'Regarde la différence d’entrée :', ['différence']),
      buildPhrase(1.56, 3.95, 'sur YouTube, on vient chercher 18 minutes de réponses.', ['youtube', '18', 'minutes']),
      buildPhrase(4.18, 7.42, 'Sur Instagram, tu as exactement 3 secondes pour bloquer le pouce.', ['instagram', '3', 'secondes', 'pouce']),
    ],
    impactWords: [
      { word: 'YOUTUBE', atSec: 1.65, highlight: 'red' },
      { word: '18 MIN', atSec: 2.55, highlight: 'yellow' },
      { word: '3 SEC', atSec: 5.35, highlight: 'red' },
      { word: 'STOP POUCE', atSec: 6.45, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.2, 1.65, 2.55, 4.2, 5.1, 6.4],
    sfxCues: [
      { type: 'whipWhoosh', atSec: 0.04 },
      { type: 'subBoom', atSec: 1.62 },
      { type: 'uiClick', atSec: 2.2 },
      { type: 'uiClick', atSec: 2.5 },
      { type: 'uiClick', atSec: 2.8 },
      { type: 'cashDing', atSec: 3.3 },
      { type: 'whipWhoosh', atSec: 4.18 },
      { type: 'uiClick', atSec: 5.15 },
      { type: 'uiClick', atSec: 5.65 },
      { type: 'uiClick', atSec: 6.1 },
      { type: 'stamp', atSec: 6.55 },
    ],
    avatarPose: 'pointLeft',
    avatarSecondaryPose: 'shocked',
    poseSwitchRatio: 0.56,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '5.0s – 6.5s', visualAction: 'Flèches d’ouverture duel 16:9 / 9:16', uniqueProps: 'Cadres contrastés' },
      { timeRange: '6.5s – 9.2s', visualAction: 'Lecteur YouTube 16:9, Split-Flap 01→18 MIN et 3 bulles de réponses', uniqueProps: 'Split-Flap 18 MIN' },
      { timeRange: '9.2s – 12.5s', visualAction: 'Reels 9:16, compte à rebours rouge 3-2-1 et pouce bloqué par onde de choc', uniqueProps: 'Chrono + Pouce Stop' },
    ],
  },
  {
    id: 'yt-google-seo',
    indexLabel: '03 · DÉCOUVERTE YT',
    rightMeta: 'GOOGLE SEARCH #1',
    title: 'Barre Google tapée en direct & Vignette YouTube N°1',
    startSec: 12.48,
    endSec: 15.84,
    narration:
      'Sur YouTube, les gens tapent une question sur Google et viennent te trouver.',
    editorialLine1: [
      { text: 'On tape une ' },
      { text: 'question', italicRed: true },
    ],
    editorialLine2: [{ text: 'et on vient te trouver.' }],
    captionPhrases: [
      buildPhrase(0.06, 3.28, 'Sur YouTube, les gens tapent une question sur Google et viennent te trouver.', ['youtube', 'google', 'trouver']),
    ],
    impactWords: [
      { word: 'TAPENT', atSec: 0.85, highlight: 'none' },
      { word: 'GOOGLE', atSec: 1.75, highlight: 'yellow' },
      { word: 'N° 1', atSec: 2.35, highlight: 'red' },
      { word: 'TROUVÉ', atSec: 2.75, highlight: 'none' },
    ],
    beatOffsetsSec: [0.15, 0.9, 1.8, 2.55],
    sfxCues: [
      { type: 'pop', atSec: 0.08 },
      { type: 'typingTick', atSec: 0.72 },
      { type: 'typingTick', atSec: 0.95 },
      { type: 'typingTick', atSec: 1.18 },
      { type: 'typingTick', atSec: 1.42 },
      { type: 'scanSweep', atSec: 1.85 },
      { type: 'cashDing', atSec: 2.55 },
    ],
    avatarPose: 'count1',
    avatarSecondaryPose: 'pointUp',
    poseSwitchRatio: 0.55,
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '12.5s – 14.3s', visualAction: 'Clavier & barre Google tapant "quel micro choisir" lettre par lettre', uniqueProps: 'Search bar live' },
      { timeRange: '14.3s – 15.8s', visualAction: 'Loupe/scan puis vignette YouTube #1 qui bondit + clic curseur', uniqueProps: 'Résultat SEO #1' },
    ],
  },
  {
    id: 'yt-30-strangers',
    indexLabel: '04 · TEST INSTA',
    rightMeta: '30 INCONNUS · 1H',
    title: 'Radar Algo, 30 Inconnus illuminés & Chrono 59 min',
    startSec: 15.84,
    endSec: 20.0,
    themeOverride: 'studio',
    narration:
      'Sur Instagram, l’algorithme lance un test sur 30 inconnus en moins d’une heure.',
    editorialLine1: [
      { text: 'Un test sur ' },
      { text: '30 inconnus', italicRed: true },
    ],
    editorialLine2: [{ text: 'en moins d’une heure.' }],
    captionPhrases: [
      buildPhrase(0.08, 4.04, 'Sur Instagram, l’algorithme lance un test sur 30 inconnus en moins d’une heure.', ['instagram', 'test', '30', 'inconnus', 'heure']),
    ],
    impactWords: [
      { word: 'ALGO', atSec: 0.85, highlight: 'none' },
      { word: 'TEST LIVE', atSec: 1.55, highlight: 'red' },
      { word: '30 INCONNUS', atSec: 2.3, highlight: 'yellow' },
      { word: '< 1 HEURE', atSec: 3.25, highlight: 'red' },
    ],
    beatOffsetsSec: [0.18, 1.0, 1.75, 2.5, 3.3],
    sfxCues: [
      { type: 'subBoom', atSec: 0.08 },
      { type: 'scanSweep', atSec: 0.85 },
      { type: 'popCascade', atSec: 1.6 },
      { type: 'popCascade', atSec: 2.1 },
      { type: 'popCascade', atSec: 2.55 },
      { type: 'uiClick', atSec: 3.25 },
      { type: 'stamp', atSec: 3.55 },
    ],
    avatarPose: 'count2',
    avatarSecondaryPose: 'pointRight',
    poseSwitchRatio: 0.5,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '15.8s – 17.5s', visualAction: 'Radar algorithme sombre + 3 couches isométriques HOOK/RETENTION/DM', uniqueProps: 'Radar Algo + Iso 3D' },
      { timeRange: '17.5s – 20.0s', visualAction: '30 visages inconnus s’allument 1 à 1 (compteur 0→30) + horloge < 1h', uniqueProps: 'Essaim 30 + Chrono 1h' },
    ],
  },
  {
    id: 'yt-48h-death',
    indexLabel: '05 · VERDICT BRUTAL',
    rightMeta: 'EXPIRÉ À 48H',
    title: 'Tampon Brutal, Feuilles 48h arrachées & Flatline',
    startSec: 20.0,
    endSec: 23.26,
    narration: 'Le verdict est brutal. Un Reel s’éteint au bout de 48 heures.',
    editorialLine1: [
      { text: 'Le verdict est ' },
      { text: 'brutal :', italicRed: true },
    ],
    editorialLine2: [{ text: 'un Reel s’éteint en 48 h.' }],
    captionPhrases: [
      buildPhrase(0.06, 1.26, 'Le verdict est brutal.', ['brutal']),
      buildPhrase(1.36, 3.16, 'Un Reel s’éteint au bout de 48 heures.', ['éteint', '48', 'heures']),
    ],
    impactWords: [
      { word: 'BRUTAL', atSec: 0.6, highlight: 'red' },
      { word: 'REEL', atSec: 1.45, highlight: 'none' },
      { word: 'S’ÉTEINT', atSec: 1.9, highlight: 'none' },
      { word: '48 HEURES', atSec: 2.55, highlight: 'red' },
    ],
    beatOffsetsSec: [0.15, 0.72, 1.5, 2.35],
    sfxCues: [
      { type: 'stamp', atSec: 0.62 },
      { type: 'paperSlide', atSec: 1.45 },
      { type: 'paperSlide', atSec: 1.95 },
      { type: 'rejectBuzz', atSec: 2.48 },
      { type: 'subBoom', atSec: 2.75 },
    ],
    avatarPose: 'shocked',
    avatarSecondaryPose: 'pointLeft',
    poseSwitchRatio: 0.48,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '20.0s – 21.3s', visualAction: 'Tampon géant BRUTAL avec onde de choc et carte Reel 14K vues', uniqueProps: 'Tampon choc' },
      { timeRange: '21.3s – 23.3s', visualAction: 'Pages calendrier volent (H+1, H+12, H+24, 48H) + courbe ECG morte', uniqueProps: 'Calendrier arraché + ECG' },
    ],
  },
  {
    id: 'yt-3years-evergreen',
    indexLabel: '06 · LONG TERME',
    rightMeta: '2023 → 2026',
    title: 'Courbe Evergreen explosive & Compteur 482K vues',
    startSec: 23.26,
    endSec: 26.76,
    narration:
      'Une vidéo YouTube, elle continue d’exploser en vues 3 ans plus tard.',
    editorialLine1: [
      { text: 'YouTube ' },
      { text: 'explose encore', italicRed: true },
    ],
    editorialLine2: [{ text: 'trois ans plus tard.' }],
    captionPhrases: [
      buildPhrase(0.08, 3.36, 'Une vidéo YouTube, elle continue d’exploser en vues 3 ans plus tard.', ['youtube', 'exploser', '3', 'ans']),
    ],
    impactWords: [
      { word: 'YOUTUBE', atSec: 0.45, highlight: 'red' },
      { word: 'EXPLOSE', atSec: 1.45, highlight: 'yellow' },
      { word: '3 ANS', atSec: 2.45, highlight: 'red' },
      { word: 'EVERGREEN', atSec: 2.9, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.18, 1.0, 1.85, 2.55],
    sfxCues: [
      { type: 'pop', atSec: 0.1 },
      { type: 'scanSweep', atSec: 0.9 },
      { type: 'subBoom', atSec: 1.65 },
      { type: 'cashDing', atSec: 2.45 },
      { type: 'stamp', atSec: 2.9 },
    ],
    avatarPose: 'bothUp',
    avatarSecondaryPose: 'thumbsUp',
    poseSwitchRatio: 0.56,
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '23.3s – 24.9s', visualAction: 'Timeline 2023 → 2024 → 2025 → 2026 qui claque en haut', uniqueProps: 'Bandeau années' },
      { timeRange: '24.9s – 26.8s', visualAction: 'Courbe verte traverse le plafond, compteur roule à 482K + tampon EVERGREEN', uniqueProps: 'Odomètre 482K' },
    ],
  },
  {
    id: 'yt-format-packaging',
    indexLabel: '07 · FORMAT YOUTUBE',
    rightMeta: '3 PILIERS CLÉS',
    title: 'Trio Titre A/B, Miniature Glow & Courbe Rétention',
    startSec: 26.76,
    endSec: 30.58,
    narration:
      'Et côté format, YouTube récompense ton titre, ta miniature et la rétention.',
    editorialLine1: [
      { text: 'Titre, ' },
      { text: 'miniature', italicRed: true },
    ],
    editorialLine2: [{ text: 'et rétention maximale.' }],
    captionPhrases: [
      buildPhrase(0.1, 3.72, 'Et côté format, YouTube récompense ton titre, ta miniature et la rétention.', ['titre', 'miniature', 'rétention']),
    ],
    impactWords: [
      { word: 'TITRE', atSec: 1.55, highlight: 'yellow' },
      { word: 'MINIATURE', atSec: 2.15, highlight: 'red' },
      { word: 'RÉTENTION', atSec: 3.05, highlight: 'red' },
    ],
    beatOffsetsSec: [0.2, 1.45, 2.15, 2.95],
    sfxCues: [
      { type: 'paperSlide', atSec: 0.08 },
      { type: 'pop', atSec: 1.45 },
      { type: 'pop', atSec: 2.15 },
      { type: 'subBoom', atSec: 2.95 },
      { type: 'cashDing', atSec: 3.35 },
    ],
    avatarPose: 'pointUp',
    avatarSecondaryPose: 'count2',
    poseSwitchRatio: 0.52,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '26.8s – 28.4s', visualAction: 'Carte 01 TITRE A/B (+11,4% CTR) entre avec curseur surligneur', uniqueProps: 'Card Titre CTR' },
      { timeRange: '28.4s – 29.4s', visualAction: 'Carte 02 MINIATURE avec photo web réelle et cadre doré', uniqueProps: 'Miniature 16:9 live' },
      { timeRange: '29.4s – 30.6s', visualAction: 'Carte 03 RÉTENTION 68% + 3 coches vertes qui claquent', uniqueProps: 'Graphe rétention' },
    ],
  },
  {
    id: 'yt-mixer-punch',
    indexLabel: '08 · FORMAT INSTA',
    rightMeta: 'RYTHME NON-STOP',
    title: 'Console 5 Faders, VU-mètres & Cadence 0.3s',
    startSec: 30.58,
    endSec: 34.37,
    themeOverride: 'studio',
    narration:
      'Instagram exige une table de mixage où chaque seconde frappe fort.',
    editorialLine1: [
      { text: 'Une table de ' },
      { text: 'mixage', italicRed: true },
    ],
    editorialLine2: [{ text: 'où chaque seconde frappe.' }],
    captionPhrases: [
      buildPhrase(0.1, 3.62, 'Instagram exige une table de mixage où chaque seconde frappe fort.', ['instagram', 'mixage', 'frappe', 'fort']),
    ],
    impactWords: [
      { word: 'MIXAGE', atSec: 1.35, highlight: 'yellow' },
      { word: '0.3 SEC', atSec: 2.15, highlight: 'none' },
      { word: 'FRAPPE FORT', atSec: 2.9, highlight: 'red' },
    ],
    beatOffsetsSec: [0.15, 0.9, 1.65, 2.35, 3.05],
    sfxCues: [
      { type: 'whipWhoosh', atSec: 0.04 },
      { type: 'uiClick', atSec: 0.7 },
      { type: 'uiClick', atSec: 1.05 },
      { type: 'popCascade', atSec: 1.55 },
      { type: 'subBoom', atSec: 2.3 },
      { type: 'stamp', atSec: 2.95 },
    ],
    avatarPose: 'bothUp',
    avatarSecondaryPose: 'thumbsUp',
    poseSwitchRatio: 0.6,
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '30.6s – 32.4s', visualAction: '5 faders studio (HOOK, CUT, SFX, TEXTE, LOOP) bondissent + LED VU-mètres', uniqueProps: 'Console 5 faders' },
      { timeRange: '32.4s – 34.4s', visualAction: 'Onde audio explosive, flash 0.3s·0.6s·0.9s + tampon FRAPPE FORT', uniqueProps: 'VU-mètre + Tampon' },
    ],
  },
  {
    id: 'yt-adsense-passive',
    indexLabel: '09 · ARGENT YOUTUBE',
    rightMeta: 'ADSENSE PASSIF',
    title: 'Pluie de pièces €, Split-Flap 4 280 € & Barres mensuelles',
    startSec: 34.37,
    endSec: 38.22,
    narration:
      'Maintenant, parlons argent. YouTube te verse des revenus AdSense passifs tous les mois grâce à la pub.',
    editorialLine1: [
      { text: 'Parlons argent : ' },
      { text: 'AdSense passif', italicRed: true },
    ],
    editorialLine2: [{ text: 'tous les mois grâce à la pub.' }],
    captionPhrases: [
      buildPhrase(0.0, 1.48, 'Maintenant, parlons argent.', ['argent']),
      buildPhrase(1.56, 3.76, 'YouTube te verse des revenus AdSense passifs tous les mois grâce à la pub.', ['adsense', 'passifs', 'pub']),
    ],
    impactWords: [
      { word: 'ARGENT', atSec: 0.9, highlight: 'yellow' },
      { word: 'ADSENSE', atSec: 2.0, highlight: 'red' },
      { word: 'PASSIF', atSec: 2.55, highlight: 'yellow' },
      { word: 'PUB', atSec: 3.35, highlight: 'none' },
    ],
    beatOffsetsSec: [0.2, 0.95, 1.8, 2.6, 3.35],
    sfxCues: [
      { type: 'subBoom', atSec: 0.08 },
      { type: 'cashDing', atSec: 0.92 },
      { type: 'popCascade', atSec: 1.75 },
      { type: 'cashDing', atSec: 2.65 },
      { type: 'stamp', atSec: 3.25 },
    ],
    avatarPose: 'pointLeft',
    avatarSecondaryPose: 'bothUp',
    poseSwitchRatio: 0.52,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '34.4s – 35.8s', visualAction: 'Pluie de billets/pièces € + titre ARGENT qui claque', uniqueProps: 'Pluie €' },
      { timeRange: '35.8s – 38.2s', visualAction: 'Split-Flap AdSense 0 → 4 280 €, 6 barres mensuelles + virement PUB', uniqueProps: 'Dashboard AdSense' },
    ],
  },
  {
    id: 'yt-ig-deals-dm',
    indexLabel: '10 · ARGENT INSTA',
    rightMeta: 'CONTRATS & DM',
    title: '0 € sur les vues, Enveloppes Sponsor & Cascade Stripe DM',
    startSec: 38.22,
    endSec: 44.12,
    themeOverride: 'studio',
    narration:
      'Instagram ne paie pas tes vues, mais il finance tes contrats marques et ferme tes ventes directement en message privé.',
    editorialLine1: [
      { text: '0 € de vues, mais des ' },
      { text: 'contrats', italicRed: true },
    ],
    editorialLine2: [{ text: 'et ventes en message privé.' }],
    captionPhrases: [
      buildPhrase(0.08, 1.9, 'Instagram ne paie pas tes vues,', ['pas', 'vues']),
      buildPhrase(1.96, 5.8, 'mais il finance tes contrats marques et ferme tes ventes directement en message privé.', ['contrats', 'marques', 'ventes', 'privé']),
    ],
    impactWords: [
      { word: '0 € VUES', atSec: 0.85, highlight: 'red' },
      { word: 'CONTRATS', atSec: 2.6, highlight: 'yellow' },
      { word: 'VENTES', atSec: 3.9, highlight: 'none' },
      { word: 'EN DM', atSec: 5.05, highlight: 'red' },
    ],
    beatOffsetsSec: [0.15, 1.1, 2.2, 3.1, 4.1, 5.0],
    sfxCues: [
      { type: 'rejectBuzz', atSec: 0.9 },
      { type: 'paperSlide', atSec: 2.0 },
      { type: 'pop', atSec: 2.55 },
      { type: 'pop', atSec: 2.95 },
      { type: 'pop', atSec: 3.35 },
      { type: 'cashDing', atSec: 4.1 },
      { type: 'cashDing', atSec: 4.55 },
      { type: 'cashDing', atSec: 5.0 },
      { type: 'stamp', atSec: 5.25 },
    ],
    avatarPose: 'pointRight',
    avatarSecondaryPose: 'thumbsUp',
    poseSwitchRatio: 0.56,
    transitionOut: 'shatter',
    beatSheet: [
      { timeRange: '38.2s – 40.2s', visualAction: 'Compteur 1,2M vues barré → 0 € payés', uniqueProps: 'Barre 0 €' },
      { timeRange: '40.2s – 42.1s', visualAction: '3 enveloppes sponsors claquent (+1 500 €, +950 €, +2 400 €)', uniqueProps: 'Enveloppes marques' },
      { timeRange: '42.1s – 44.1s', visualAction: 'iPhone DM en direct + cascade de ventes Stripe +490 €', uniqueProps: 'iPhone DM + Stripe' },
    ],
  },
  {
    id: 'yt-shredder-error',
    indexLabel: '11 · L’ERREUR FATALE',
    rightMeta: 'BROYEUR ALGO',
    title: '3 Cartes Repost dévorées par le Broyeur mécanique',
    startSec: 44.12,
    endSec: 52.05,
    narration:
      'L’erreur fatale : recycler tes vidéos à l’arrache avec un vieux logo visible ou une intro molle de 12 secondes. L’algorithme broie ça immédiatement.',
    editorialLine1: [
      { text: 'L’erreur fatale : ' },
      { text: 'recycler brut.', italicRed: true },
    ],
    editorialLine2: [{ text: 'L’algorithme broie tout.' }],
    captionPhrases: [
      buildPhrase(0.06, 3.05, 'L’erreur fatale : recycler tes vidéos à l’arrache', ['erreur', 'fatale', 'recycler']),
      buildPhrase(3.08, 5.75, 'avec un vieux logo visible ou une intro molle de 12 secondes.', ['logo', 'intro', '12', 'secondes']),
      buildPhrase(5.9, 7.85, 'L’algorithme broie ça immédiatement.', ['broie', 'immédiatement']),
    ],
    impactWords: [
      { word: 'ERREUR', atSec: 0.45, highlight: 'red' },
      { word: 'VIEUX LOGO', atSec: 3.45, highlight: 'yellow' },
      { word: 'INTRO 12s', atSec: 4.9, highlight: 'none' },
      { word: 'BROYÉ !', atSec: 6.45, highlight: 'red' },
    ],
    beatOffsetsSec: [0.2, 1.4, 2.7, 3.9, 5.0, 6.2, 7.1],
    sfxCues: [
      { type: 'rejectBuzz', atSec: 0.2 },
      { type: 'paperSlide', atSec: 1.45 },
      { type: 'paperSlide', atSec: 3.25 },
      { type: 'paperSlide', atSec: 4.65 },
      { type: 'rejectBuzz', atSec: 6.15 },
      { type: 'shatter', atSec: 6.65 },
      { type: 'stamp', atSec: 7.05 },
    ],
    avatarPose: 'shocked',
    avatarSecondaryPose: 'pointLeft',
    poseSwitchRatio: 0.65,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '44.1s – 46.8s', visualAction: 'Gyrophare ERREUR FATALE + carte REPOST BRUT suspendue', uniqueProps: 'Alerte rouge' },
      { timeRange: '46.8s – 49.9s', visualAction: 'Cartes VIEUX LOGO & INTRO MOLLE 12S tombent vers les dents', uniqueProps: '3 cartes erreurs' },
      { timeRange: '49.9s – 52.1s', visualAction: 'Broyeur tourne plein régime + confettis déchirés + tampon BROYÉ', uniqueProps: 'Broyeur + lamelles' },
    ],
  },
  {
    id: 'yt-funnel-cta',
    indexLabel: '12 · ENTONNOIR & VOTE',
    rightMeta: 'SONDAGE 2026',
    title: 'Entonnoir à billes, Confiance 9.4/10 & Sondage Story live',
    startSec: 52.05,
    endSec: 63.34,
    narration:
      'La vraie machine, c’est l’entonnoir. Attire un maximum de monde avec la portée d’Instagram, puis renvoie tout ton public sur YouTube pour bâtir ta confiance. Alors, tu mises sur YouTube ou sur Instagram cette année ? Vote juste en commentaire.',
    editorialLine1: [
      { text: 'La machine : ' },
      { text: 'l’entonnoir', italicRed: true },
    ],
    editorialLine2: [{ text: 'YouTube ou Instagram ?' }],
    captionPhrases: [
      buildPhrase(0.06, 1.9, 'La vraie machine, c’est l’entonnoir.', ['machine', 'entonnoir']),
      buildPhrase(2.0, 4.95, 'Attire un maximum de monde avec la portée d’Instagram,', ['monde', 'instagram']),
      buildPhrase(4.95, 7.28, 'puis renvoie tout ton public sur YouTube pour bâtir ta confiance.', ['youtube', 'confiance']),
      buildPhrase(7.52, 9.95, 'Alors, tu mises sur YouTube ou sur Instagram cette année ?', ['youtube', 'instagram']),
      buildPhrase(10.1, 11.2, 'Vote juste en commentaire.', ['vote', 'commentaire']),
    ],
    impactWords: [
      { word: 'ENTONNOIR', atSec: 1.15, highlight: 'yellow' },
      { word: 'PORTÉE IG', atSec: 3.45, highlight: 'none' },
      { word: 'CONFIANCE YT', atSec: 6.1, highlight: 'red' },
      { word: 'VOTE !', atSec: 10.2, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.2, 1.3, 2.5, 3.8, 5.1, 6.2, 7.6, 8.8, 10.2],
    sfxCues: [
      { type: 'popCascade', atSec: 0.2 },
      { type: 'subBoom', atSec: 1.15 },
      { type: 'popCascade', atSec: 2.5 },
      { type: 'popCascade', atSec: 3.8 },
      { type: 'uiClick', atSec: 5.0 },
      { type: 'cashDing', atSec: 6.15 },
      { type: 'whipWhoosh', atSec: 7.45 },
      { type: 'uiClick', atSec: 8.6 },
      { type: 'popCascade', atSec: 9.4 },
      { type: 'cashDing', atSec: 10.25 },
    ],
    avatarPose: 'bothUp',
    avatarSecondaryPose: 'wink',
    poseSwitchRatio: 0.66,
    beatSheet: [
      { timeRange: '52.1s – 57.2s', visualAction: '30 billes IG coulent dans l’entonnoir vers la cuve YouTube fidèle', uniqueProps: 'Entonnoir particules' },
      { timeRange: '57.2s – 59.5s', visualAction: 'Jauge de confiance bondit de 3.4 à 9.4/10', uniqueProps: 'Score confiance' },
      { timeRange: '59.5s – 63.3s', visualAction: 'Sticker Sondage Story (62%/38%), clic curseur, pluie de cœurs & commentaire', uniqueProps: 'Story Poll + Cœurs' },
    ],
  },
];

/* =====================================================================
 * VIDEO 2 : CHATGPT VS GOOGLE (61.632s) — WORD-BY-WORD SYNCED
 * Locked directly to real RMS pauses measured on CG-G B1 & B2 MP3s
 * ===================================================================== */
export const CHATGPT_GOOGLE_SCENES: ReelScene[] = [
  {
    id: 'cg-hook',
    indexLabel: '01 · LE CHOC',
    rightMeta: 'N° 001 VS 10 LIENS',
    title: 'Distributeur Ticket N° 001 vs 10 Liens Bleus',
    startSec: 0.0,
    endSec: 9.0,
    narration:
      'Pendant 20 ans, quand tu posais une question, Google t’affichait 10 liens bleus remplis de pub. Aujourd’hui, l’intelligence artificielle te donne une seule réponse, en une seconde.',
    editorialLine1: [
      { text: 'Fini les ' },
      { text: 'dix liens bleus,', italicRed: true },
    ],
    editorialLine2: [{ text: 'place à une seule réponse.' }],
    captionPhrases: [
      buildPhrase(0.0, 2.25, 'Pendant 20 ans, quand tu posais une question,', ['20', 'ans']),
      buildPhrase(2.34, 4.92, 'Google t’affichait 10 liens bleus remplis de pub.', ['google', '10', 'liens', 'pub']),
      buildPhrase(5.1, 8.88, 'Aujourd’hui, l’intelligence artificielle te donne une seule réponse, en une seconde.', ['seule', 'réponse', 'seconde']),
    ],
    impactWords: [
      { word: '10 LIENS', atSec: 3.1, highlight: 'none' },
      { word: 'BARRÉS', atSec: 4.15, highlight: 'red' },
      { word: '1 RÉPONSE', atSec: 6.9, highlight: 'yellow' },
      { word: '1 SEC', atSec: 8.15, highlight: 'red' },
    ],
    beatOffsetsSec: [0.25, 2.35, 3.6, 5.2, 6.8, 8.1],
    sfxCues: [
      { type: 'whipWhoosh', atSec: 0.04 },
      { type: 'uiClick', atSec: 2.35 },
      { type: 'rejectBuzz', atSec: 4.1 },
      { type: 'subBoom', atSec: 5.15 },
      { type: 'stamp', atSec: 6.9 },
      { type: 'cashDing', atSec: 8.2 },
    ],
    avatarPose: 'pointUp',
    avatarSecondaryPose: 'shocked',
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '0.0s – 5.0s', visualAction: 'Google SERP 10 liens bleus barrés d’une croix rouge + ticket N°001', uniqueProps: 'Distributeur Ticket' },
      { timeRange: '5.0s – 9.0s', visualAction: 'Capture ChatGPT avec réponse directe instantanée', uniqueProps: 'ChatGPT Live' },
    ],
  },
  {
    id: 'cg-zeroclick',
    indexLabel: '02 · ZÉRO CLIC',
    rightMeta: '65% SANS VISITE',
    title: 'Amphithéâtre de sièges & Spotlights IA',
    startSec: 9.0,
    endSec: 14.58,
    themeOverride: 'studio',
    narration:
      'Résultat historique : plus de 65 % des recherches s’arrêtent maintenant sans un seul clic vers un site web.',
    editorialLine1: [
      { text: 'Plus de ' },
      { text: '65 % des gens', italicRed: true },
    ],
    editorialLine2: [{ text: 'ne cliquent plus nulle part.' }],
    captionPhrases: [
      buildPhrase(0.04, 0.96, 'Résultat historique :', ['historique']),
      buildPhrase(1.14, 5.42, 'plus de 65 % des recherches s’arrêtent maintenant sans un seul clic vers un site web.', ['65', 'sans', 'clic']),
    ],
    impactWords: [
      { word: '65%', atSec: 1.55, highlight: 'red' },
      { word: 'ZÉRO CLIC', atSec: 3.15, highlight: 'yellow' },
      { word: 'SITE WEB', atSec: 4.5, highlight: 'red' },
    ],
    beatOffsetsSec: [0.15, 1.3, 2.5, 3.6, 4.6],
    sfxCues: [
      { type: 'subBoom', atSec: 0.12 },
      { type: 'popCascade', atSec: 1.55 },
      { type: 'uiClick', atSec: 2.5 },
      { type: 'stamp', atSec: 4.1 },
      { type: 'shatter', atSec: 5.15 },
    ],
    avatarPose: 'shocked',
    avatarSecondaryPose: 'count1',
    transitionOut: 'shatter',
    beatSheet: [
      { timeRange: '9.0s – 11.8s', visualAction: '55 sièges d’amphithéâtre basculent en rouge (65% sans clic)', uniqueProps: 'Gradins 55 sièges' },
      { timeRange: '11.8s – 14.6s', visualAction: 'Spotlights ChatGPT / Perplexity / Gemini + tampon ZÉRO CLIC', uniqueProps: 'Spotlights IA' },
    ],
  },
  {
    id: 'cg-aioverview',
    indexLabel: '03 · LA RIPOSTE',
    rightMeta: 'AI OVERVIEW',
    title: 'Injection du bloc Gemini en haut de Google Mobile',
    startSec: 14.58,
    endSec: 22.68,
    narration:
      'Pour survivre à cette chute, Google a dû réagir. Il insère désormais son bloc Gemini tout en haut de ton téléphone, écrasant tous les résultats classiques vers le bas.',
    editorialLine1: [
      { text: 'Google place ' },
      { text: 'Gemini', italicRed: true },
    ],
    editorialLine2: [{ text: 'au-dessus de tous les sites.' }],
    captionPhrases: [
      buildPhrase(0.06, 2.6, 'Pour survivre à cette chute, Google a dû réagir.', ['google', 'réagir']),
      buildPhrase(2.7, 5.85, 'Il insère désormais son bloc Gemini tout en haut de ton téléphone,', ['gemini', 'haut']),
      buildPhrase(6.0, 7.98, 'écrasant tous les résultats classiques vers le bas.', ['écrasant', 'bas']),
    ],
    impactWords: [
      { word: 'RIPOSTE', atSec: 1.8, highlight: 'none' },
      { word: 'GEMINI', atSec: 3.9, highlight: 'red' },
      { word: 'ÉCRASÉS', atSec: 6.2, highlight: 'yellow' },
      { word: '-42% CLICS', atSec: 7.1, highlight: 'red' },
    ],
    beatOffsetsSec: [0.2, 1.9, 3.8, 5.6, 7.1],
    sfxCues: [
      { type: 'typingTick', atSec: 0.45 },
      { type: 'typingTick', atSec: 0.9 },
      { type: 'scanSweep', atSec: 2.9 },
      { type: 'subBoom', atSec: 3.9 },
      { type: 'paperSlide', atSec: 5.95 },
      { type: 'stamp', atSec: 7.1 },
    ],
    avatarPose: 'pointRight',
    avatarSecondaryPose: 'pointUp',
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '14.6s – 18.6s', visualAction: 'Bloc bleu Gemini AI Overview glisse par le haut du mobile Google', uniqueProps: 'Google Mobile' },
      { timeRange: '18.6s – 22.7s', visualAction: 'Liens classiques écrasés vers le bas + alerte -42%', uniqueProps: 'Jauge trafic' },
    ],
  },
  {
    id: 'cg-cost',
    indexLabel: '04 · LE COÛT',
    rightMeta: '0.3 WH VS 2.9 WH',
    title: 'Barres de comparaison énergétique ×10 & Cluster GPU',
    startSec: 22.68,
    endSec: 31.3,
    themeOverride: 'studio',
    narration:
      'Mais ce confort cache une facture énorme. Une seule réponse générée par ChatGPT consomme presque 10 fois plus d’énergie et de serveurs qu’une simple recherche Google.',
    editorialLine1: [
      { text: 'Une requête IA coûte ' },
      { text: 'dix fois', italicRed: true },
    ],
    editorialLine2: [{ text: 'plus cher en serveurs.' }],
    captionPhrases: [
      buildPhrase(0.08, 2.0, 'Mais ce confort cache une facture énorme.', ['facture', 'énorme']),
      buildPhrase(2.1, 6.95, 'Une seule réponse générée par ChatGPT consomme presque 10 fois plus d’énergie et de serveurs', ['chatgpt', '10', 'fois', 'énergie']),
      buildPhrase(7.14, 8.55, 'qu’une simple recherche Google.', ['google']),
    ],
    impactWords: [
      { word: 'FACTURE', atSec: 1.0, highlight: 'none' },
      { word: 'CHATGPT', atSec: 3.3, highlight: 'red' },
      { word: '×10 ÉNERGIE', atSec: 5.0, highlight: 'yellow' },
      { word: 'SERVEURS', atSec: 6.3, highlight: 'none' },
    ],
    beatOffsetsSec: [0.2, 2.2, 4.1, 5.1, 6.8],
    sfxCues: [
      { type: 'subBoom', atSec: 0.15 },
      { type: 'uiClick', atSec: 2.25 },
      { type: 'scanSweep', atSec: 4.15 },
      { type: 'subBoom', atSec: 5.05 },
      { type: 'popCascade', atSec: 6.45 },
      { type: 'stamp', atSec: 7.5 },
    ],
    avatarPose: 'count2',
    avatarSecondaryPose: 'shocked',
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '22.7s – 27.0s', visualAction: 'Google 0.3 Wh vs ChatGPT 2.9 Wh (×10) + éclair', uniqueProps: 'Barres énergie ×10' },
      { timeRange: '27.0s – 31.3s', visualAction: 'Rack GPU H100 LEDs actives + photo OpenAI HQ', uniqueProps: 'Baie GPU H100' },
    ],
  },
  {
    id: 'cg-geo',
    indexLabel: '05 · SEO VS GEO',
    rightMeta: '4 RÈGLES GEO',
    title: '4 Points d’interrogation 3D & Console Prompt',
    startSec: 31.3,
    endSec: 40.35,
    narration:
      'Oublie les vieux mots-clés du SEO. Désormais, le nouveau jeu s’appelle le GEO : prouver ton autorité avec de vraies données pour devenir la source fiable que l’IA cite en premier.',
    editorialLine1: [
      { text: 'Oublie les ' },
      { text: 'mots-clés,', italicRed: true },
    ],
    editorialLine2: [{ text: 'deviens la source citée.' }],
    captionPhrases: [
      buildPhrase(0.0, 2.08, 'Oublie les vieux mots-clés du SEO.', ['seo']),
      buildPhrase(2.14, 4.44, 'Désormais, le nouveau jeu s’appelle le GEO :', ['geo']),
      buildPhrase(4.52, 8.95, 'prouver ton autorité avec de vraies données pour devenir la source fiable que l’IA cite en premier.', ['autorité', 'données', 'source', 'premier']),
    ],
    impactWords: [
      { word: 'ADIEU SEO', atSec: 1.0, highlight: 'none' },
      { word: 'GEO', atSec: 3.4, highlight: 'red' },
      { word: 'DONNÉES', atSec: 5.5, highlight: 'none' },
      { word: 'CITÉ #1', atSec: 7.6, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.25, 2.2, 3.5, 5.5, 7.6],
    sfxCues: [
      { type: 'popCascade', atSec: 0.2 },
      { type: 'rejectBuzz', atSec: 1.15 },
      { type: 'subBoom', atSec: 3.4 },
      { type: 'typingTick', atSec: 5.0 },
      { type: 'typingTick', atSec: 5.4 },
      { type: 'scanSweep', atSec: 6.5 },
      { type: 'cashDing', atSec: 7.6 },
    ],
    avatarPose: 'bothUp',
    avatarSecondaryPose: 'pointUp',
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '31.3s – 35.8s', visualAction: '4 points d’interrogation 3D rouges rebondissants (Preuve, Avis, Données, Citation)', uniqueProps: '4 "?" 3D' },
      { timeRange: '35.8s – 40.4s', visualAction: 'Console Prompt affichant SOURCE CITÉE (GEO)', uniqueProps: 'Console Prompt' },
    ],
  },
  {
    id: 'cg-business',
    indexLabel: '06 · BUSINESS',
    rightMeta: 'PUBS VS 20 $/MOIS',
    title: 'Rack 4 Pédales Google Ads vs Pluie Stripe +20$',
    startSec: 40.35,
    endSec: 51.85,
    themeOverride: 'studio',
    narration:
      'Côté business aussi, le duel est total. Google encaisse des milliards grâce aux clics sponsorisés sur sa régie publicitaire. OpenAI, lui, construit une machine à abonnement direct à 20 dollars par mois.',
    editorialLine1: [
      { text: 'Google vend ' },
      { text: 'des clics,', italicRed: true },
    ],
    editorialLine2: [{ text: 'ChatGPT vend un abonnement.' }],
    captionPhrases: [
      buildPhrase(0.05, 2.18, 'Côté business aussi, le duel est total.', ['duel', 'total']),
      buildPhrase(2.29, 6.28, 'Google encaisse des milliards grâce aux clics sponsorisés sur sa régie publicitaire.', ['google', 'milliards', 'clics']),
      buildPhrase(6.47, 11.4, 'OpenAI, lui, construit une machine à abonnement direct à 20 dollars par mois.', ['openai', 'abonnement', '20', 'dollars']),
    ],
    impactWords: [
      { word: 'GOOGLE ADS', atSec: 2.8, highlight: 'red' },
      { word: 'MILLIARDS', atSec: 3.9, highlight: 'none' },
      { word: 'OPENAI', atSec: 6.7, highlight: 'none' },
      { word: '+20 $ / MOIS', atSec: 9.6, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.3, 2.3, 3.8, 6.5, 8.2, 9.6],
    sfxCues: [
      { type: 'uiClick', atSec: 0.8 },
      { type: 'uiClick', atSec: 2.2 },
      { type: 'subBoom', atSec: 3.6 },
      { type: 'whipWhoosh', atSec: 6.4 },
      { type: 'cashDing', atSec: 8.4 },
      { type: 'cashDing', atSec: 9.4 },
      { type: 'popCascade', atSec: 10.2 },
    ],
    avatarPose: 'pointLeft',
    avatarSecondaryPose: 'pointRight',
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '40.4s – 46.6s', visualAction: '4 pédales Google Ads câblées LED par LED', uniqueProps: 'Rack 4 pédales' },
      { timeRange: '46.6s – 51.9s', visualAction: 'iPhone recevant cascade de paiements Stripe +20,00 $', uniqueProps: 'Stripe Cascade' },
    ],
  },
  {
    id: 'cg-adoption',
    indexLabel: '07 · FUTUR',
    rightMeta: 'VOUS ÊTES ICI',
    title: 'Courbe Exponentielle + Pellicule Agents IA',
    startSec: 51.85,
    endSec: 57.88,
    narration:
      'Nous sommes exactement au point de bascule. Bientôt, tu ne chercheras plus un lien sur internet, tu délégueras toute la tâche à des agents autonomes.',
    editorialLine1: [
      { text: 'On passe de chercher ' },
      { text: 'un lien', italicRed: true },
    ],
    editorialLine2: [{ text: 'à déléguer toute la tâche.' }],
    captionPhrases: [
      buildPhrase(0.08, 1.15, 'Nous sommes exactement au point de bascule.', ['bascule']),
      buildPhrase(1.25, 3.58, 'Bientôt, tu ne chercheras plus un lien sur internet,', ['plus', 'lien']),
      buildPhrase(3.83, 5.95, 'tu délégueras toute la tâche à des agents autonomes.', ['agents', 'autonomes']),
    ],
    impactWords: [
      { word: 'BASCULE', atSec: 0.7, highlight: 'red' },
      { word: 'FINI LIENS', atSec: 2.3, highlight: 'none' },
      { word: 'AGENTS', atSec: 4.3, highlight: 'yellow' },
      { word: 'AUTONOMES', atSec: 5.0, highlight: 'none' },
    ],
    beatOffsetsSec: [0.2, 1.2, 2.7, 4.1, 5.1],
    sfxCues: [
      { type: 'whipWhoosh', atSec: 0.1 },
      { type: 'subBoom', atSec: 0.75 },
      { type: 'stamp', atSec: 2.4 },
      { type: 'scanSweep', atSec: 4.0 },
      { type: 'shatter', atSec: 5.55 },
    ],
    avatarPose: 'pointUp',
    avatarSecondaryPose: 'thumbsUp',
    transitionOut: 'shatter',
    beatSheet: [
      { timeRange: '51.9s – 55.4s', visualAction: 'Courbe exponentielle rouge + épingle GPS VOUS ÊTES ICI', uniqueProps: 'Épingle GPS' },
      { timeRange: '55.4s – 57.9s', visualAction: 'Pellicule 35mm des 4 agents autonomes', uniqueProps: 'Pellicule 35mm' },
    ],
  },
  {
    id: 'cg-cta',
    indexLabel: '08 · TON CHOIX',
    rightMeta: 'CHATGPT OU GOOGLE',
    title: 'Sélecteur 3 onglets interactifs & Votes live',
    startSec: 57.88,
    endSec: 61.64,
    narration:
      'Et toi, par réflexe aujourd’hui : tu ouvres ChatGPT ou encore Google ?',
    editorialLine1: [
      { text: 'Aujourd’hui, tu ouvres ' },
      { text: 'ChatGPT', italicRed: true },
    ],
    editorialLine2: [{ text: 'ou toujours Google ?' }],
    captionPhrases: [
      buildPhrase(0.04, 1.4, 'Et toi, par réflexe aujourd’hui :', ['réflexe']),
      buildPhrase(1.52, 3.7, 'tu ouvres ChatGPT ou encore Google ?', ['chatgpt', 'google']),
    ],
    impactWords: [
      { word: 'RÉFLEXE', atSec: 0.55, highlight: 'none' },
      { word: 'CHATGPT', atSec: 1.9, highlight: 'red' },
      { word: 'OU', atSec: 2.5, highlight: 'none' },
      { word: 'GOOGLE ?', atSec: 2.95, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.25, 1.5, 2.5, 3.1],
    sfxCues: [
      { type: 'uiClick', atSec: 0.35 },
      { type: 'uiClick', atSec: 1.65 },
      { type: 'popCascade', atSec: 2.5 },
      { type: 'cashDing', atSec: 3.1 },
    ],
    avatarPose: 'thumbsUp',
    avatarSecondaryPose: 'wink',
    beatSheet: [
      { timeRange: '57.9s – 59.7s', visualAction: 'Barre à 3 onglets (ChatGPT / Google AI / Perplexity) cliquée', uniqueProps: 'Onglets switcher' },
      { timeRange: '59.7s – 61.6s', visualAction: 'Votes en direct + confettis', uniqueProps: 'Votes live' },
    ],
  },
];

/* =====================================================================
 * VIDEO 3 : APPLE VS SAMSUNG (62.184s) — SYNCED TO UPLOADED VOICEOVER MP3S
 * ===================================================================== */
export const APPLE_SAMSUNG_SCENES: ReelScene[] = [
  {
    id: 'hook',
    indexLabel: '01 · LE HOOK',
    rightMeta: 'EXHIBIT A',
    title: 'Tableau d’enquête Apple vs Samsung',
    startSec: 0.0,
    endSec: 4.4,
    narration:
      "Tout le monde se bat entre Apple et Samsung, mais personne n'explique vraiment ce qui les sépare au quotidien.",
    editorialLine1: [
      { text: 'Tout le monde choisit ' },
      { text: 'son camp,', italicRed: true },
    ],
    editorialLine2: [{ text: 'mais voici la vraie différence.' }],
    captionPhrases: [
      buildPhrase(0.0, 2.15, 'Tout le monde se bat entre Apple et Samsung,', ['apple', 'samsung']),
      buildPhrase(2.22, 4.34, 'mais personne n’explique vraiment ce qui les sépare au quotidien.', ['sépare', 'quotidien']),
    ],
    impactWords: [
      { word: 'APPLE', atSec: 0.75, highlight: 'none' },
      { word: 'VS', atSec: 1.25, highlight: 'red' },
      { word: 'SAMSUNG', atSec: 1.65, highlight: 'none' },
      { word: 'LA VRAIE', atSec: 2.85, highlight: 'yellow' },
      { word: 'DIFFÉRENCE', atSec: 3.45, highlight: 'red' },
    ],
    beatOffsetsSec: [0.15, 0.9, 1.85, 3.1],
    sfxCues: [
      { type: 'whipWhoosh', atSec: 0.02 },
      { type: 'popCascade', atSec: 0.48 },
      { type: 'scanSweep', atSec: 1.6 },
      { type: 'subBoom', atSec: 2.75 },
      { type: 'stamp', atSec: 3.4 },
    ],
    avatarPose: 'pointUp',
    avatarSecondaryPose: 'bothUp',
    poseSwitchRatio: 0.54,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '0.0s – 1.8s', visualAction: 'Tableau en liège avec 5 polaroids punaisés reliés par fils rouges', uniqueProps: 'Liège + polaroids' },
      { timeRange: '1.8s – 4.4s', visualAction: 'Loupe dorée balayant EXHIBIT A + bannière LA VRAIE DIFFÉRENCE ?', uniqueProps: 'Loupe dorée' },
    ],
  },
  {
    id: 'roadmap',
    indexLabel: '02 · LE PLAN',
    rightMeta: '6 CRITÈRES',
    title: 'Enveloppe et parcours en 6 étapes',
    startSec: 4.4,
    endSec: 7.26,
    narration: 'En six critères concrets, voici exactement comment trancher.',
    editorialLine1: [
      { text: 'En ' },
      { text: 'six critères', italicRed: true },
      { text: ' concrets,' },
    ],
    editorialLine2: [{ text: 'tout devient évident.' }],
    captionPhrases: [
      buildPhrase(0.06, 2.78, 'En six critères concrets, voici exactement comment trancher.', ['six', 'critères', 'trancher']),
    ],
    impactWords: [
      { word: '6', atSec: 0.3, highlight: 'red' },
      { word: 'CRITÈRES', atSec: 0.65, highlight: 'none' },
      { word: 'POUR', atSec: 1.55, highlight: 'none' },
      { word: 'TRANCHER', atSec: 2.05, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.3, 1.3, 2.25],
    sfxCues: [
      { type: 'paperSlide', atSec: 0.05 },
      { type: 'popCascade', atSec: 0.7 },
      { type: 'uiClick', atSec: 1.55 },
      { type: 'subBoom', atSec: 2.2 },
    ],
    avatarPose: 'wave',
    avatarSecondaryPose: 'pointUp',
    poseSwitchRatio: 0.56,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '4.4s – 5.8s', visualAction: 'Enveloppe kraft cire rouge s’ouvre sur 6 étapes', uniqueProps: 'Enveloppe cire' },
      { timeRange: '5.8s – 7.3s', visualAction: 'Mini téléphone aperçu APPLE VS SAMSUNG', uniqueProps: 'Aperçu téléphone' },
    ],
  },
  {
    id: 'sites',
    indexLabel: '03 · ÉTAPE 1 · DESIGN',
    rightMeta: 'APPLE.COM · SAMSUNG',
    title: 'Captures web & MacBook Pro comparatif',
    startSec: 7.26,
    endSec: 12.24,
    narration: 'Sur le papier, c’est presque match nul : châssis en titane et écran OLED haut de gamme des deux côtés.',
    editorialLine1: [
      { text: 'Écrans ' },
      { text: 'OLED', italicRed: true },
      { text: ' et titane' },
    ],
    editorialLine2: [{ text: 'des deux côtés.' }],
    captionPhrases: [
      buildPhrase(0.06, 1.82, 'Sur le papier, c’est presque match nul :', ['match', 'nul']),
      buildPhrase(1.94, 4.92, 'châssis en titane et écran OLED haut de gamme des deux côtés.', ['titane', 'oled']),
    ],
    impactWords: [
      { word: 'MATCH NUL', atSec: 1.0, highlight: 'yellow' },
      { word: 'TITANE', atSec: 2.35, highlight: 'none' },
      { word: 'ÉCRAN OLED', atSec: 3.35, highlight: 'red' },
    ],
    beatOffsetsSec: [0.25, 1.85, 3.3],
    sfxCues: [
      { type: 'pop', atSec: 0.1 },
      { type: 'whipWhoosh', atSec: 1.85 },
      { type: 'subBoom', atSec: 3.1 },
      { type: 'cashDing', atSec: 4.1 },
    ],
    avatarPose: 'count1',
    avatarSecondaryPose: 'thumbsUp',
    poseSwitchRatio: 0.54,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '7.3s – 9.8s', visualAction: 'Fenêtre Safari live apple.com puis samsung.com', uniqueProps: 'Safari live' },
      { timeRange: '9.8s – 12.2s', visualAction: 'MacBook Pro écran divisé iPhone / Galaxy', uniqueProps: 'MacBook split' },
    ],
  },
  {
    id: 'finder',
    indexLabel: '04 · ÉTAPE 2 · DOSSIER',
    rightMeta: 'FINDER MACOS',
    title: 'Menu clic droit Finder & Éventail d’assets',
    startSec: 12.24,
    endSec: 15.68,
    narration: 'Mais quand on ouvre le dossier technique, quatre détails changent toute l’expérience.',
    editorialLine1: [
      { text: 'Mais dedans, ' },
      { text: 'quatre détails', italicRed: true },
    ],
    editorialLine2: [{ text: 'changent toute l’expérience.' }],
    captionPhrases: [
      buildPhrase(0.06, 1.52, 'Mais quand on ouvre le dossier technique,', ['dossier', 'technique']),
      buildPhrase(1.62, 3.34, 'quatre détails changent toute l’expérience.', ['quatre', 'détails']),
    ],
    impactWords: [
      { word: 'DOSSIER', atSec: 0.85, highlight: 'none' },
      { word: '4 DÉTAILS', atSec: 1.85, highlight: 'red' },
      { word: 'EXPÉRIENCE', atSec: 2.75, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.2, 1.55, 2.75],
    sfxCues: [
      { type: 'uiClick', atSec: 0.4 },
      { type: 'typingTick', atSec: 1.1 },
      { type: 'typingTick', atSec: 1.45 },
      { type: 'popCascade', atSec: 2.25 },
    ],
    avatarPose: 'count2',
    avatarSecondaryPose: 'pointUp',
    poseSwitchRatio: 0.52,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '12.2s – 14.0s', visualAction: 'Menu contextuel Finder créant un dossier', uniqueProps: 'Finder macOS' },
      { timeRange: '14.0s – 15.7s', visualAction: 'Éventail de 4 visuels produits', uniqueProps: 'Dossier éventail' },
    ],
  },
  {
    id: 'ecosystem',
    indexLabel: '05 · ÉTAPE 3 · ÉCOSYSTÈME',
    rightMeta: 'IOS RÉGLAGES',
    title: 'Interface iOS Réglages & Jardin Fermé',
    startSec: 15.68,
    endSec: 29.26,
    narration: 'D’abord, Apple gagne haut la main sur la magie de son écosystème. AirDrop instantané, presse-papier partagé, bascule automatique sur tes AirPods, tout fonctionne sans aucune friction. Le piège, tout reste enfermé dans le jardin fermé d’Apple, sans liberté en dehors de leurs règles.',
    editorialLine1: [
      { text: 'Apple mise tout sur ' },
      { text: 'l’écosystème,', italicRed: true },
    ],
    editorialLine2: [{ text: 'fluide mais fermé.' }],
    captionPhrases: [
      buildPhrase(0.08, 3.02, 'D’abord, Apple gagne haut la main sur la magie de son écosystème.', ['apple', 'écosystème']),
      buildPhrase(3.2, 6.72, 'AirDrop instantané, presse-papier partagé, bascule automatique sur tes AirPods,', ['airdrop', 'airpods']),
      buildPhrase(6.88, 8.66, 'tout fonctionne sans aucune friction.', ['aucune', 'friction']),
      buildPhrase(8.86, 13.45, 'Le piège, tout reste enfermé dans le jardin fermé d’Apple, sans liberté en dehors de leurs règles.', ['piège', 'fermé', 'liberté']),
    ],
    impactWords: [
      { word: 'ÉCOSYSTÈME', atSec: 2.1, highlight: 'yellow' },
      { word: 'AIRDROP', atSec: 3.45, highlight: 'none' },
      { word: 'AIRPODS', atSec: 5.95, highlight: 'none' },
      { word: 'JARDIN FERMÉ', atSec: 10.6, highlight: 'red' },
    ],
    beatOffsetsSec: [0.3, 3.3, 5.4, 7.2, 9.2, 11.4],
    sfxCues: [
      { type: 'pop', atSec: 0.15 },
      { type: 'uiClick', atSec: 3.35 },
      { type: 'uiClick', atSec: 4.55 },
      { type: 'uiClick', atSec: 5.85 },
      { type: 'cashDing', atSec: 7.4 },
      { type: 'rejectBuzz', atSec: 9.2 },
      { type: 'stamp', atSec: 10.75 },
    ],
    avatarPose: 'pointLeft',
    avatarSecondaryPose: 'shocked',
    poseSwitchRatio: 0.65,
    transitionOut: 'halftone',
    beatSheet: [
      { timeRange: '15.7s – 24.4s', visualAction: 'iOS Réglages activant AirDrop / Presse-papier / AirPods', uniqueProps: 'Réglages iOS' },
      { timeRange: '24.4s – 29.3s', visualAction: 'Tampon JARDIN FERMÉ', uniqueProps: 'Tampon rouge' },
    ],
  },
  {
    id: 'freedom',
    indexLabel: '06 · ÉTAPE 4 · LIBERTÉ',
    rightMeta: 'ONEUI & FOLD',
    title: 'Pipeline OneUI câblé & Galaxy Z Fold',
    startSec: 29.26,
    endSec: 37.7,
    narration: 'Face à ça, Samsung réplique avec la liberté totale. Interface personnalisable, stylet intégré, et des écrans pliables futuristes qui se transforment en tablette.',
    editorialLine1: [
      { text: 'Samsung donne ' },
      { text: 'la liberté', italicRed: true },
    ],
    editorialLine2: [{ text: 'et les écrans pliables.' }],
    captionPhrases: [
      buildPhrase(0.06, 2.95, 'Face à ça, Samsung réplique avec la liberté totale.', ['samsung', 'liberté', 'totale']),
      buildPhrase(3.1, 8.32, 'Interface personnalisable, stylet intégré, et des écrans pliables futuristes qui se transforment en tablette.', ['stylet', 'pliables', 'tablette']),
    ],
    impactWords: [
      { word: 'LIBERTÉ', atSec: 2.05, highlight: 'red' },
      { word: 'ONEUI', atSec: 3.45, highlight: 'none' },
      { word: 'S-PEN', atSec: 4.55, highlight: 'none' },
      { word: 'PLIABLES', atSec: 6.25, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.3, 2.05, 3.6, 5.1, 6.5],
    sfxCues: [
      { type: 'popCascade', atSec: 0.2 },
      { type: 'whipWhoosh', atSec: 2.95 },
      { type: 'uiClick', atSec: 4.5 },
      { type: 'subBoom', atSec: 6.2 },
      { type: 'stamp', atSec: 7.4 },
    ],
    avatarPose: 'pointRight',
    avatarSecondaryPose: 'thumbsUp',
    poseSwitchRatio: 0.56,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '29.3s – 34.0s', visualAction: 'Modules OneUI / Good Lock / S-Pen câblés', uniqueProps: 'Pipeline câblé' },
      { timeRange: '34.0s – 37.7s', visualAction: 'Galaxy Z Fold qui se déplie', uniqueProps: 'Écran pliable' },
    ],
  },
  {
    id: 'camera',
    indexLabel: '07 · ÉTAPE 5 · CAMÉRA',
    rightMeta: 'ZOOM 100× VS PRORES',
    title: 'Viseur Zoom 100× vs Checklist Apple ProRes',
    startSec: 37.7,
    endSec: 49.04,
    narration: 'Côté caméra, c’est un vrai duel de spécialistes. Pour zoomer à 100 fois sur un concert ou sur la lune, le Galaxy reste intouchable. Mais pour filmer en 4K cinéma avec une fluidité parfaite, l’iPhone garde la couronne.',
    editorialLine1: [
      { text: 'Zoom ' },
      { text: '100×', italicRed: true },
      { text: ' sur Galaxy,' },
    ],
    editorialLine2: [{ text: 'vidéo reine sur iPhone.' }],
    captionPhrases: [
      buildPhrase(0.08, 2.32, 'Côté caméra, c’est un vrai duel de spécialistes.', ['duel', 'spécialistes']),
      buildPhrase(2.48, 6.38, 'Pour zoomer à 100 fois sur un concert ou sur la lune, le Galaxy reste intouchable.', ['100', 'fois', 'galaxy']),
      buildPhrase(6.55, 11.2, 'Mais pour filmer en 4K cinéma avec une fluidité parfaite, l’iPhone garde la couronne.', ['4k', 'cinéma', 'iphone', 'couronne']),
    ],
    impactWords: [
      { word: 'DUEL', atSec: 1.25, highlight: 'none' },
      { word: 'ZOOM 100×', atSec: 3.15, highlight: 'yellow' },
      { word: '4K CINÉMA', atSec: 7.45, highlight: 'red' },
      { word: 'IPHONE', atSec: 9.8, highlight: 'yellow' },
    ],
    beatOffsetsSec: [0.3, 2.6, 4.9, 7.2, 9.6],
    sfxCues: [
      { type: 'shutter', atSec: 0.6 },
      { type: 'scanSweep', atSec: 3.2 },
      { type: 'popCascade', atSec: 5.5 },
      { type: 'cashDing', atSec: 7.5 },
      { type: 'stamp', atSec: 9.95 },
    ],
    avatarPose: 'bothUp',
    avatarSecondaryPose: 'pointLeft',
    poseSwitchRatio: 0.58,
    transitionOut: 'whip',
    beatSheet: [
      { timeRange: '37.7s – 44.1s', visualAction: 'Viseur Galaxy 1× → 100× vers la lune', uniqueProps: 'Viseur HUD' },
      { timeRange: '44.1s – 49.0s', visualAction: 'Checklist Apple ProRes 4K60', uniqueProps: 'Checklist ProRes' },
    ],
  },
  {
    id: 'resale',
    indexLabel: '08 · ÉTAPE 6 · REVENTE',
    rightMeta: 'VALEUR 24 MOIS',
    title: 'Décote sur 24 mois & Moniteur 60 fps',
    startSec: 49.04,
    endSec: 58.12,
    narration: 'Et le dernier argument fait mal au portefeuille. Après 24 mois, un iPhone conserve presque 70 % de sa valeur, presque deux fois plus rentable à la revente.',
    editorialLine1: [
      { text: 'À la revente, ' },
      { text: 'l’iPhone', italicRed: true },
    ],
    editorialLine2: [{ text: 'garde presque tout son prix.' }],
    captionPhrases: [
      buildPhrase(0.08, 2.28, 'Et le dernier argument fait mal au portefeuille.', ['portefeuille']),
      buildPhrase(2.42, 6.28, 'Après 24 mois, un iPhone conserve presque 70 % de sa valeur,', ['24', 'mois', '70']),
      buildPhrase(6.38, 8.95, 'presque deux fois plus rentable à la revente.', ['deux', 'fois', 'rentable']),
    ],
    impactWords: [
      { word: 'PORTEFEUILLE', atSec: 1.45, highlight: 'none' },
      { word: '70 %', atSec: 5.05, highlight: 'red' },
      { word: '2× PLUS', atSec: 6.95, highlight: 'yellow' },
      { word: 'RENTABLE', atSec: 7.95, highlight: 'none' },
    ],
    beatOffsetsSec: [0.3, 2.4, 5.0, 7.0, 8.2],
    sfxCues: [
      { type: 'subBoom', atSec: 0.2 },
      { type: 'scanSweep', atSec: 2.5 },
      { type: 'cashDing', atSec: 5.05 },
      { type: 'stamp', atSec: 7.4 },
      { type: 'shatter', atSec: 8.65 },
    ],
    avatarPose: 'shocked',
    avatarSecondaryPose: 'pointUp',
    poseSwitchRatio: 0.56,
    transitionOut: 'shatter',
    beatSheet: [
      { timeRange: '49.0s – 55.2s', visualAction: 'Courbe revente 24 mois Apple vs Samsung', uniqueProps: 'Graphe décote' },
      { timeRange: '55.2s – 58.1s', visualAction: 'Moniteur fluidité 5 ans + tampon VALIDÉ', uniqueProps: 'Moniteur ECG' },
    ],
  },
  {
    id: 'cta',
    indexLabel: '09 · VERDICT & AVIS',
    rightMeta: 'COMMENTE TEAM',
    title: 'Commentaires Instagram & Votes en direct',
    startSec: 58.12,
    endSec: 62.19,
    narration: 'Alors, confort Apple ou liberté Samsung ? Écris ton camp juste en commentaire !',
    editorialLine1: [
      { text: 'Team ' },
      { text: 'Apple', italicRed: true },
      { text: ' ou Team Samsung ?' },
    ],
    editorialLine2: [{ text: 'Dis-le en commentaire.' }],
    captionPhrases: [
      buildPhrase(0.06, 2.02, 'Alors, confort Apple ou liberté Samsung ?', ['apple', 'samsung']),
      buildPhrase(2.14, 3.98, 'Écris ton camp juste en commentaire !', ['camp', 'commentaire']),
    ],
    impactWords: [
      { word: 'APPLE', atSec: 0.85, highlight: 'red' },
      { word: 'OU', atSec: 1.25, highlight: 'none' },
      { word: 'SAMSUNG ?', atSec: 1.6, highlight: 'yellow' },
      { word: 'COMMENTE !', atSec: 2.85, highlight: 'red' },
    ],
    beatOffsetsSec: [0.35, 1.3, 2.4, 3.1],
    sfxCues: [
      { type: 'pop', atSec: 0.25 },
      { type: 'typingTick', atSec: 1.1 },
      { type: 'typingTick', atSec: 1.5 },
      { type: 'popCascade', atSec: 2.45 },
      { type: 'cashDing', atSec: 3.1 },
    ],
    avatarPose: 'thumbsUp',
    avatarSecondaryPose: 'wink',
    poseSwitchRatio: 0.52,
    beatSheet: [
      { timeRange: '58.1s – 60.2s', visualAction: 'Pilule saisie TEAM ? + logo Instagram', uniqueProps: 'Barre CTA' },
      { timeRange: '60.2s – 62.2s', visualAction: 'Commentaires live + confettis', uniqueProps: 'Tiroir commentaires' },
    ],
  },
];

export function getScenesForProject(project: ReelProjectId): ReelScene[] {
  switch (project) {
    case 'youtube-vs-instagram':
      return YOUTUBE_INSTAGRAM_SCENES;
    case 'chatgpt-vs-google':
      return CHATGPT_GOOGLE_SCENES;
    case 'apple-vs-samsung':
      return APPLE_SAMSUNG_SCENES;
  }
}

export function getTotalDurationSec(project: ReelProjectId): number {
  const scenes = getScenesForProject(project);
  return scenes[scenes.length - 1].endSec;
}

export function getTotalFrames(project: ReelProjectId): number {
  return Math.round(getTotalDurationSec(project) * FPS);
}

export function getSceneAtFrame(
  frame: number,
  project: ReelProjectId = 'youtube-vs-instagram',
): {
  scene: ReelScene;
  sceneIndex: number;
  localFrame: number;
  sceneFrames: number;
} {
  const scenes = getScenesForProject(project);
  const totalSec = getTotalDurationSec(project);
  const sec = Math.min(totalSec - 0.001, Math.max(0, frame / FPS));
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (sec >= s.startSec && sec < s.endSec) {
      const startF = Math.round(s.startSec * FPS);
      const endF = Math.round(s.endSec * FPS);
      return {
        scene: s,
        sceneIndex: i,
        localFrame: Math.max(0, frame - startF),
        sceneFrames: Math.max(1, endF - startF),
      };
    }
  }
  const last = scenes[scenes.length - 1];
  const startF = Math.round(last.startSec * FPS);
  const endF = Math.round(last.endSec * FPS);
  return {
    scene: last,
    sceneIndex: scenes.length - 1,
    localFrame: Math.max(0, frame - startF),
    sceneFrames: Math.max(1, endF - startF),
  };
}
