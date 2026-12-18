---
name: motionreel-video-skill
description: Crée des vidéos verticales 9:16 (1080×1920) à 60 fps au style éditorial créateur (« MotionReel ») avec voix off synchronisée au dixième de seconde, sous-titres animés mot-par-mot, mots d'impact cinétiques, personnage 2D à sprites interchangeables, sound design procédural Web Audio et zéro réutilisation de props entre deux vidéos. À utiliser chaque fois que l'utilisateur demande une nouvelle vidéo dans ce style.
---

# MotionReel Video Skill

Ce skill décrit exactement comment concevoir, écrire, synchroniser, animer et optimiser une vidéo verticale **9:16 · 1080×1920 · 60 fps** au style éditorial créateur. Il s'appuie sur **3 vidéos de référence complètes** dont le code source, les audios et les planches de personnage sont inclus dans ce dépôt.

> **Règle d'or** : même **ADN visuel** (typographie, thèmes `paper`/`studio`, rythme ultra-nerveux, personnage 2D, sound design), mais **0 asset / prop / métaphore visuelle réutilisée** d'une vidéo à l'autre.

---

## 1. Workflow obligatoire (ordre strict)

Ne code **jamais** les scènes avant d'avoir la voix off finale et le découpage seconde par seconde.

### Étape 1 — Écrire le script voix off (avant tout code)
1. Rédige un script dynamique, oral, direct, avec hook fort dès la 1ère seconde, tension narrative, exemples chiffrés et CTA final.
2. **Contraintes TTS obligatoires** :
   - Découpe le texte en **blocs de 1 000 caractères maximum chacun** (un script complet peut faire 2, 3 blocs ou plus — ex. 2× ~950 caractères ≈ 60–64 s de vidéo).
   - **Zéro balise scénique** : n'écris jamais `[pause]`, `[rire]`, `[ton grave]`, `[respiration]`, etc. Les moteurs TTS ne les interprètent pas.
   - Contrôle l'intonation et le rythme **uniquement avec la ponctuation** : points courts (`.`), virgules (`,`), points de suspension (`...`), guillemets (`« »`), retours à la ligne / paragraphes, points d'interrogation et d'exclamation.
3. Remets les blocs à l'utilisateur et **attends qu'il fournisse les fichiers MP3 générés**.

### Étape 2 — Analyser les fichiers audio MP3 réels
1. Mesure la durée exacte de chaque bloc MP3 (ex. `ffprobe -v error -show_entries format=duration`).
2. Détecte les vraies pauses/silences (RMS / `ffmpeg -af silencedetect`) et recale chaque phrase et chaque mot-clé sur les bornes réelles `[startSec, endSec]` du MP3.
3. **Interdiction absolue** d'inventer des timings théoriques : les animations, sous-titres `captionPhrases`, mots d'impact `impactWords` et `sfxCues` sont tous ancrés à la voix off réelle.

### Étape 3 — Concevoir le plan unique seconde par seconde (`beatSheet`)
Avant d'écrire une seule ligne de rendu Canvas, produis un plan détaillé pour chaque scène :
- Plage horaire exacte (`startSec` → `endSec`), thème (`paper` clair `#F4F1EA` ou `studio` sombre `#121316`) et transition sortante (`whip`, `halftone`, `shatter`).
- Action visuelle **seconde par seconde** avec **au moins 3 animations distinctes par seconde** (entrées à ressort, micro-mouvements continus, curseurs cliquants, barres qui montent, compteurs split-flap, tampons, cercles tracés à la main, lignes câblées…).
- Liste explicite des **`uniqueProps`** : vérifie dans `references/video-catalog.md` qu'aucun prop / mini-interface / métaphore n'a déjà été utilisé dans une vidéo précédente.

### Étape 4 — Implémenter les scènes en secondes réelles (`sp`)
- Crée un fichier dédié `src/video/<sujet>Scenes.ts` inspiré de `references/source-code/video/youtubeInstagramScenes.ts` et `chatgptGoogleScenes.ts`.
- Utilise des déclencheurs **en secondes réelles** (`const sp = (sec, atSec, cfg) => spring(sec * FPS, atSec * FPS, cfg)`), jamais des ratios flous si le timing audio compte.
- Respecte toutes les règles graphiques et typographiques décrites dans `references/animation-rules.md`.
- Remplis `captionPhrases` (mots révélés avec légère avance de `0.05s`) et `impactWords` (avance de `0.06s` pour verrouiller le pop visuel sur la syllabe parlée).

### Étape 5 — Ajouter le personnage 2D et le sound design (SFX)
- Utilise les 13 sprites PNG transparents détourés de `assets/character/` (référencés depuis `assets/character-sheets/active-poses.jpg` et `active-expressions.jpg`).
- Définis `avatarPose`, `avatarSecondaryPose` et `poseSwitchRatio` pour que le personnage change de posture sur l'articulation clé de chaque scène.
- Ajoute les `sfxCues` exactement selon les règles de déclenchement de `references/sfx-dictionary.md` (ex. `whooshPose` à chaque changement de pose, `subBoom` sur les nouvelles images / stats / mots rouges, `stamp` sur les tampons, `uiClick` sur les clics curseur, `typingTick` sur la frappe, `cashDing` sur les revenus/réussites, `rejectBuzz` sur les échecs…).

### Étape 6 — Vérifier la fluidité 60 fps et la synchro audio
Avant de livrer, vérifie impérativement les **6 invariants de performance** détaillés dans `references/animation-rules.md` :
1. Arrière-plan à grille de points mis en cache offscreen (`bgCache` dans `motion.ts`).
2. Sprites avatar avec ombre portée **pré-cuite une seule fois** (`spriteCache` dans `avatar.ts`).
3. Calculs de césure des sous-titres et largeurs des mots d'impact mis en cache via `WeakMap` (`renderer.ts`).
4. **Zéro `shadowBlur` par frame** dans les scènes et interfaces (remplacer par `drawFastCardShadow`, ombre papier découpé décalée).
5. Dessin du canvas directement dans `requestAnimationFrame` sans `setState` React à 60 Hz (mettre à jour le scrubber/horloge via DOM refs, throttle React à ~4 Hz).
6. Horloge de lecture et d'export verrouillée sur **`AudioContext.currentTime`** (aucune dérive audio/vidéo).

### Étape 7 — Compilation & contrôle final
- Vérifie que `tsc --noEmit` et `npm run build` passent sans erreur.
- Vérifie visuellement la synchro parole/animation/SFX sur toute la durée des MP3.

---

## 2. Architecture du dépôt

- `SKILL.md` — ce guide opérationnel complet.
- `README.md` — présentation rapide et mode d'emploi pour charger le skill.
- `references/sfx-dictionary.md` — dictionnaire complet des 14 sons procéduraux Web Audio (+ alias) et règles précises de déclenchement.
- `references/animation-rules.md` — ADN visuel, palette, typographies, zones de sécurité 1080×1920, ressorts, transitions, règles 60 fps et synchro audio.
- `references/video-catalog.md` — analyse détaillée des 3 vidéos de référence (durées, scènes, thèmes, transitions, props uniques).
- `references/source-code/` — code source complet du moteur et des 3 vidéos (`video/*.ts`, `App.tsx`, `server.ts`, `package.json`, `index.html`).
- `assets/character/` — les 13 sprites PNG transparents du personnage actif (maillot bleu ciel).
- `assets/character-sheets/` — les planches de référence JPG (personnage actif + ancien personnage archivé).
- `assets/audio-examples/` — les 6 blocs MP3 de voix off des 3 vidéos de référence (exemples de rythme et de découpage).

---

## 3. Remplacer le personnage 2D

Pour utiliser un nouveau personnage :
1. Fournis **2 planches sur fond uni blanc** (voir `assets/character-sheets/active-poses.jpg` et `active-expressions.jpg`) :
   - Planche **8 poses corps entier** : `wave` (Accueil), `pointUp`, `bothUp`, `pointLeft`, `pointRight`, `count1`, `count2`, `thumbsUp`.
   - Planche **5 expressions buste** : `neutral`, `smile`, `shocked`, `surprised`, `wink`.
2. Détoure chaque silhouette en PNG transparent et remplace les 13 fichiers dans `assets/character/` en gardant exactement les mêmes noms :
   `wave.png`, `pointUp.png`, `bothUp.png`, `pointLeft.png`, `pointRight.png`, `count1.png`, `count2.png`, `thumbsUp.png`, `neutral.png`, `smile.png`, `shocked.png`, `surprised.png`, `wink.png`.
3. `avatar.ts` gère automatiquement le lip-sync (`shocked` ↔ `surprised`), le clin d'œil (`wink` ↔ `smile`), le recentrage des poses larges (`pointRight`, `bothUp`, `pointLeft`) et le cache d'ombre offscreen.
