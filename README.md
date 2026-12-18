# MotionReel Video Skill

Dépôt skill réutilisable permettant à n'importe quelle IA de développement de générer de nouvelles vidéos verticales **9:16 · 60 fps** au style éditorial créateur (« MotionReel »), avec voix off synchronisée, sound design Web Audio, personnage 2D à sprites et animations uniques à chaque vidéo.

## Contenu du dépôt

```text
.
├── SKILL.md                          # Instructions complètes (workflow voix-first, règles strictes, checklist 60 fps)
├── README.md                         # Ce guide de démarrage
├── references/
│   ├── sfx-dictionary.md             # Dictionnaire complet des SFX et moments de déclenchement exacts
│   ├── animation-rules.md            # ADN visuel, palette, polices, physique ressort, transitions & perf 60 fps
│   ├── video-catalog.md              # Catalogue des 3 vidéos de référence (scènes, timings, props uniques)
│   └── source-code/                  # Code source complet des 3 vidéos et du moteur de rendu
│       ├── index.html
│       ├── package.json
│       ├── server.ts
│       ├── App.tsx
│       └── video/                    # Moteur Canvas + 3 vidéos + SFX + avatar + timelines
└── assets/
    ├── character/                    # 13 sprites PNG détourés du personnage actif (maillot bleu ciel)
    ├── character-sheets/             # Planches de référence (actif + archive)
    └── audio-examples/               # 6 blocs MP3 des voix off de référence (≈ 62s par vidéo)
```

## Les 3 vidéos de référence incluses

1. **YouTube vs Instagram** — 12 scènes · `63,34 s` · focus SEO evergreen, rétention, console mixeur, broyeur mécanique, entonnoir à billes.
2. **ChatGPT vs Google** — 8 scènes · `61,63 s` · focus distributeur de ticket, zéro-clic, AI Overview Gemini, coût ×10 GPU, rack de pédales Ads vs Stripe.
3. **Apple vs Samsung** — 9 scènes · `62,18 s` · focus tableau d'enquête, MacBook comparatif, menu Finder, iOS Réglages, pipeline OneUI, zoom 100× vs ProRes, décote 24 mois.

## Comment utiliser ce skill

Partage simplement le lien de ce dépôt (ou le contenu de `SKILL.md` + `references/`) à ton IA et demande-lui par exemple :

> « Utilise le skill `motionreel-video-skill` pour créer une nouvelle vidéo sur *[sujet]*. Commence par me donner le script voix off en blocs de 1 000 caractères max, sans balises `[pause]`. »

Une fois que tu lui envoies tes fichiers MP3 générés, l'IA créera automatiquement le plan seconde par seconde unique, les animations Canvas 60 fps synchronisées à l'audio, les poses du personnage 2D et les SFX correspondants.
