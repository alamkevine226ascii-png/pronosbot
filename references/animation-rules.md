# Règles d'Animation, Style & Performance 60 fps

Ces règles garantissent que **toutes les vidéos partagent exactement le même ADN éditorial premium** tout en restant parfaitement fluides à **60 fps** et synchronisées à la milliseconde près.

---

## 1. Format & zones de sécurité (`1080 × 1920`)

- **Résolution logique Canvas** : `VIDEO_WIDTH = 1080`, `VIDEO_HEIGHT = 1920`, `FPS = 60`.
- **Micro-en-tête monospace** (`y = 78`, marges `80px`) :
  - Gauche : `scene.indexLabel` (ex. `01 / 12`)
  - Droite : `scene.rightMeta` (ex. `STRATÉGIE · YOUTUBE`)
- **Zone sous-titres éditoriaux mot-par-mot** : `x = 80`, largeur max `920px`, lignes à `y = 182` et `y = 254` (fenêtre glissante de 2 lignes max).
- **Zone mots d'impact cinétiques** : centrée autour de `y = 368` (badges rouges `#E63946`, jaunes `#FACC15` ou texte brut).
- **Zone scène visuelle principale (props & interfaces)** : `y = 440` → `y = 1480` (garde l'angle inférieur droit dégagé pour l'avatar quand la scène est chargée).
- **Zone personnage 2D (ancrage bas-droite)** : `centerX = 855`, `baseY = 1920`, clippé flush sur le bord inférieur.
  - Poses corps entier : `targetH = 825` (`bothUp = 865`), décalage `drawY = -targetH + 312`.
  - Poses buste (`shocked` / `wink`) : `targetH = 455`, décalage `drawY = -targetH + 26`.

---

## 2. Palette & thèmes alternés

Chaque vidéo alterne entre deux thèmes visuels via `scene.themeOverride` pour créer un contraste dramatique sur les pivots narratifs :

| Élément | Thème `paper` (par défaut) | Thème `studio` (scènes chocs / pivots) |
| :--- | :--- | :--- |
| Fond uni | `#F4F1EA` (papier crème chaud) | `#121316` (charbon studio) |
| Halos radiaux | Blanc doux `0.58` → sable `0.25` | Rouge éditorial `rgba(230,57,70,0.11)` |
| Grille de points | `28px` pas, `2.2px` carré, `rgba(25,23,20,0.088)` | `28px` pas, `2.2px` carré, `rgba(255,255,255,0.065)` |
| Texte principal | `#141414` | `#F8FAFC` |
| Accent principal | `#E63946` (rouge éditorial) | `#E63946` (rouge éditorial) |
| Accent surlignage | `#FACC15` (jaune fluo, texte `#111111`) | `#FACC15` (jaune fluo, texte `#111111`) |

---

## 3. Typographie (chargée via Google Fonts dans `index.html`)

- **Sous-titres éditoriaux** : `"Playfair Display", Georgia, serif`
  - Mot normal : `600 56px`
  - Mot accentué (`italicRed: true`) : `italic 700 58px` en `#E63946`
  - Mot pas encore prononcé : affiché en fantôme (`globalAlpha: 0.18` clair / `0.20` sombre), puis pop à `stiffness: 320, damping: 14` avec avance de `0.05s`.
- **Mots d'impact & tampons** : `"Barlow Condensed", sans-serif` (`800 54px`, majuscules).
- **Métadonnées & compteurs techniques** : `"IBM Plex Mono", monospace` (`600 23px`).
- **Interfaces web / apps / cartes** : `"Plus Jakarta Sans", sans-serif`.

---

## 4. Physique & rythme (au moins 3 animations / seconde)

1. **Ressort amorti signature (`spring`)** dans `motion.ts` :
   - Paramètres par défaut : `stiffness: 240`, `damping: 11.5`, `mass: 0.85` → léger overshoot crisp de **35–45 %**.
   - Toujours préférer un ancrage **en secondes réelles** (`sp(sec, atSec, cfg)`) pour rester verrouillé à la voix off.
2. **Micro-mouvements continus** :
   - Léger scroll vertical de la grille de points (`driftY = (frame * 0.15) % 28`).
   - `idleBob` + `idleTilt` + `speechLift` + `squash/stretch` sur le personnage 2D.
   - Clignotement de curseurs, VU-mètres, barres respirantes, rotation douce de badges.
3. **Zoom kick** : coup de zoom caméra `1.065×` (configurable `0.08×`) sur chaque `beatOffsetsSec` (enveloppe `18` frames).
4. **Transitions sortantes** (`transDur = 18` frames = `0.30s`) :
   - `whip` : balayage horizontal rapide (`whipPan` `1180px` sur `18` frames en entrée de la scène suivante).
   - `halftone` : trame de points diagonale qui couvre puis découvre (`15×26` cellules).
   - `shatter` : `18` éclats triangulaires rouge / blanc / ardoise qui explosent.
5. **Densité minimale** : une scène ne doit jamais rester statique plus de `0.35s`. Prévois **au moins 3 animations perceptibles par seconde** (un nouvel élément ou état, une transformation de prop, un micro-indicateur vivant).

---

## 5. Règle anti-duplication entre vidéos

Avant de concevoir une nouvelle vidéo :
- **Interdit** de reprendre les props, icônes vedettes, graphiques ou mini-interfaces déjà utilisés dans une vidéo précédente (voir la matrice dans `references/video-catalog.md`).
- Chaque métaphore visuelle doit être inventée spécifiquement pour le sujet traité (ex. un *broyeur mécanique* pour les reposts Instagram, un *distributeur de ticket* pour ChatGPT, un *rack de pédales* pour Google Ads, un *menu Finder clic droit* pour Apple).
- Ce qui reste constant entre vidéos : les **primitives** (`drawRoundedRect`, `drawStamp`, `drawHandCircle`, `drawCursor`, `drawPaperBackground`, `drawHalftoneTransition`, `drawGlassShatterTransition`, `spring`, `whipPan`, `zoomKick`, sous-titres + impactWords + avatar + SFX).

---

## 6. Invariants obligatoires de performance 60 fps (zéro saccade)

Un bug fréquent en Canvas 2D haute résolution (`1080×1920`) est de chuter à ~15 fps. Ces **6 optimisations sont obligatoires** :

1. **Zéro `shadowBlur` dans la boucle de rendu par frame** : les flous gaussiens Canvas coûtent très cher sur CPU/GPU. Utilise `drawFastCardShadow()` (rectangle arrondi décalé couleur `rgba(15, 23, 42, 0.14)`).
2. **Cache offscreen de l'arrière-plan** (`getOrBuildBackgroundCache` dans `motion.ts`) : la grille de `~2 600` points + halo radial est pré-dessinée **une seule fois** par thème sur un canvas offscreen de hauteur `VIDEO_HEIGHT + 28`, puis blité en un seul `drawImage()`.
3. **Cache offscreen des sprites avatar avec ombre pré-cuite** (`spriteCache` dans `avatar.ts`) : chaque sprite redimensionné avec son `shadowBlur = 20` est généré **une seule fois** à sa taille cible et réutilisé à chaque frame.
4. **Cache `WeakMap` des mesures de texte** (`phraseLayoutCache` et `impactWidthCache` dans `renderer.ts`) : ne jamais appeler `ctx.measureText()` sur tous les mots d'un sous-titre à chaque frame.
5. **Boucle `rAF` découplée de React** (`App.tsx`) : dessine directement sur `<canvas>` dans `requestAnimationFrame` et mets à jour la barre de lecture et le chrono via DOM refs ; ne déclenche des `setState` React qu'à basse fréquence (~4 Hz) pour les métadonnées de scène.
6. **Horloge unique `AudioContext.currentTime`** : l'audio et la vidéo avancent sur la même horloge matérielle Web Audio pendant la lecture **et** pendant l'export vidéo, empêchant toute dérive même sur de longs MP3.
