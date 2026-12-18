# Dictionnaire des SFX — MotionReel

Le moteur audio (`references/source-code/video/sfx.ts`) génère **100 % des effets sonores de façon procédurale via Web Audio API** (aucun fichier SFX externe à télécharger, soft-clipping `Math.tanh` intégré, `masterGain = 0.88`, exportable en temps réel via `MediaStreamAudioDestinationNode`).

---

## Règle de mixage générale

- Chaque action visuelle **significative** reçoit son SFX calé **à la frame près** sur son instant d'apparition (`atSec` relatif à `scene.startSec`).
- Évite de superposer deux impacts graves (`subBoom` + `stamp`) à moins de `0.15 s` d'écart.
- Alterne les sons aigus/légers (`pop`, `uiClick`, `typingTick`) avec les impacts graves (`subBoom`, `stamp`, `whipWhoosh`) pour reproduire la signature punchy des vidéos de référence.
- Les alias (`whoosh`, `click`, `ding`, `typing`) pointent vers les mêmes buffers que leurs versions canoniques ; privilégie les noms canoniques dans les nouvelles scènes.

---

## Catalogue complet des SFX (`SfxType`)

| `SfxType` | Caractère sonore | Durée | Quand le déclencher exactement | Offset recommandé |
| :--- | :--- | :--- | :--- | :--- |
| **`subBoom`** | Sub-bass grave punchy (42–120 Hz) + mini transitoire | `0.42 s` | **Nouvelle image / carte majeure**, apparition d'un **mot-clé rouge** (`highlight: 'red'`), statistique choc (ex. `×10`, `482K`, `0 €`), flip vers thème sombre `studio`. | `0.00 s` (pile sur le pop visuel) |
| **`whooshPose`** | Coup d'air sec et court (190 → 304 Hz) | `0.22 s` | **Changement de posture du personnage 2D** (`poseSwitchRatio`) ou entrée dynamique du personnage sur scène. | `0.00 s` (au `switchFrame`) |
| **`whipWhoosh`** *(alias `whoosh`)* | Balayage d'air large + légère queue grave (64 Hz) | `0.30 s` | **Transition whip-pan** entre deux scènes (`transitionOut: 'whip'`), ouverture grand tiroir / panneau latéral. | `-0.08 s` avant la fin de scène ou `0.00 s` à l'entrée |
| **`pop`** | Bulle brillante courte (620 → 190 Hz) | `0.095 s` | Apparition unitaire d'une **badge/icône/carte secondaire**, puce de liste, bulle de notification ou emoji. | `0.00 s` sur le démarrage du ressort `spring` |
| **`popCascade`** | 3 pops montants rapides (520 / 680 / 860 Hz espacés de `60 ms`) | `0.24 s` | **Rafale d'éléments** : chute de billes dans un entonnoir, apparition en série de cartes/têtes/points, cascade de messages DM ou icônes multiples. | Au démarrage du 1er élément de la rafale |
| **`stamp`** | Impact lourd sur bureau + résonance bois (340 Hz) + snap | `0.26 s` | **Tampon `drawStamp`** qui frappe l'écran (ex. `BRUTAL`, `REFUSÉ`, `FAUX`, `WINNER`, `VÉRIFIÉ`), verdict final. | `0.00 s` (au début du scale `2.2 → 1.0`) |
| **`paperSlide`** | Froissement de papier / enveloppe qui glisse | `0.18 s` | **Enveloppe sponsor**, feuille de calendrier arrachée, carte papier / note éditoriale / ticket qui glisse. | `0.00 s` au début du slide |
| **`uiClick`** *(alias `click`)* | Clic mécanique sec style macOS / iOS (1720 Hz) | `0.05 s` | **Curseur `drawCursor` qui clique**, switch de toggle Réglages, clic sur bouton d'onglet, sélection d'un menu Finder. | `0.00 s` (début de l'anneau d'onde rouge du curseur) |
| **`typingTick`** *(alias `typing`)* | Frappe sèche de clavier / machine à écrire (2350 Hz) | `0.038 s` | **Texte tapé caractère par caractère** (barre Google, console Prompt IA, commentaire). Déclencher en rafale espacée de `0.06–0.10 s`. | Sur chaque salve de lettres |
| **`cashDing`** *(alias `ding`)* | Double carillon harmonique cristallin (C6 → G6/C7) | `0.38 s` | **Revenus / argent / paiement Stripe / pièce €**, validation d'une réussite, compteur qui atteint son objectif, vote gagnant. | À l'impact du chiffre ou de la bannière `+20$` |
| **`scanSweep`** | Balayage synthétique montant (420 → 1400 Hz) | `0.28 s` | **Loupe de recherche / scan IA / radar algo / laser Gemini / analyse de frame** ou tracé rapide de courbe montante. | Au départ de la ligne de scan |
| **`rejectBuzz`** | Craquement mécanique grave / buzzer flop (112 Hz + grind) | `0.28 s` | **Erreur / échec / chute / broyeur mécanique / mort en 48 h / croix rouge `✗`**, élément barré ou rejeté. | À l'instant du blocage / déchiquetage |
| **`shatter`** | Éclatement de verre cristallin aigu (3.4 + 4.9 kHz) | `0.32 s` | **Transition bris de verre** (`transitionOut: 'shatter'`), explosion d'une carte ou rupture dramatique d'un mythe. | Début des `18` frames de transition sortante |
| **`shutter`** | Double déclic d'appareil photo mécanique | `0.14 s` | **Capture d'écran, viseur caméra, zoom photo 100×, mode ProRes**, flash ou figé d'image. | À l'instant exact du flash / capture |

---

## Recettes de synchronisation (enchaînements éprouvés)

1. **Changement de scène rythmé (`whip`)** :
   - Fin scène A (`endSec - 0.10s`) : `whipWhoosh`
   - Début scène B (`0.05s`) : `subBoom` (si chiffre/mot rouge) ou `pop` (si entrée légère)
2. **Changement de pose personnage** :
   - À `localFrame = sceneFrames * poseSwitchRatio` (ex. `0.52`) : `whooshPose` exactement synchronisé avec le `spring` d'entrée de la seconde posture.
3. **Action UI / Curseur** :
   - Apparition barre de recherche → `typingTick` (3 à 5 coups espacés) → arrivée du curseur → `uiClick` → résultat qui s'affiche → `pop` ou `scanSweep`.
4. **Moment choc / révélation** :
   - Passage sur fond sombre `studio` → `subBoom` → tampon qui tombe (`stamp`) → personnage `shocked` (`whooshPose`).
5. **Séquence revenus / comparaison chiffrée** :
   - Perte / 0 € : `rejectBuzz`
   - Gain / Stripe / AdSense : `popCascade` + `cashDing` sur la valeur finale.
