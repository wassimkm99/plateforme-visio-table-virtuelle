# Meet Virtuel

Plateforme de visioconférence web inspirée de Google Meet : créer et rejoindre une réunion, audio et vidéo, micro et caméra on/off, partage d'écran (écran, fenêtre ou onglet), liste des participants avec leur état, chat, lien d'invitation.

L'architecture repose sur un **SFU (LiveKit)** pour tenir à de nombreux participants.

```
meet-virtuel/
├── demarrer.bat         → lance tout en un double-clic (Windows)
├── docker-compose.yml   → (option) serveur LiveKit local via Docker
├── server/              → API Node/Express : codes de réunion + jetons d'accès
└── client/              → React + TypeScript + Vite : l'interface
```

## Prérequis

- [Node.js](https://nodejs.org) (version LTS)
- Un compte gratuit [LiveKit Cloud](https://cloud.livekit.io), qui fournit le serveur vidéo
- Pour inviter d'autres personnes : `cloudflared` (`winget install --id Cloudflare.cloudflared`)

## Configuration (une seule fois)

1. Sur cloud.livekit.io, crée un projet, puis une clé dans **Settings → API Keys**.
2. Copie `server/.env.example` en `server/.env` et remplis-le :
   ```
   LIVEKIT_URL=wss://ton-projet.livekit.cloud
   LIVEKIT_API_KEY=APIxxxxxxxx
   LIVEKIT_API_SECRET=xxxxxxxxxxxxxxxx
   PORT=3001
   ```
   ⚠️ `.env` contient ton secret : il est exclu de Git par `.gitignore`. Ne le partage jamais.

## Lancer (Windows)

Double-clique sur **`demarrer.bat`**. Il installe les dépendances la première fois, puis ouvre 3 fenêtres :

| Fenêtre | Rôle |
|---|---|
| 1 - API | jetons d'accès (port 3001) |
| 2 - SITE | l'interface (http://localhost:5173) |
| 3 - LIEN PUBLIC | tunnel HTTPS pour inviter d'autres personnes |

- **Sur ton PC :** http://localhost:5173
- **Pour inviter quelqu'un :** ouvre l'adresse `https://….trycloudflare.com` affichée dans la fenêtre 3, clique sur *Nouvelle réunion* et envoie l'adresse de la page. Cette adresse change à chaque lancement.

### Lancer à la main (Mac, Linux ou Windows)

```bash
# Terminal 1
cd server && npm install && npm start
# Terminal 2
cd client && npm install && npm run dev
# Terminal 3 (facultatif, pour inviter)
cloudflared tunnel --url http://localhost:5173
```

Sous PowerShell, si `npm` est bloqué : `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, ou utilise `npm.cmd`.

### Option : serveur LiveKit local (sans cloud)

`livekit-server --dev` (ou `docker compose up`), avec dans `server/.env` : `LIVEKIT_URL=ws://localhost:7880`, `LIVEKIT_API_KEY=devkey`, `LIVEKIT_API_SECRET=secret`. Cette option ne fonctionne que sur ta propre machine : les invités extérieurs ne pourront pas se connecter.

## Pourquoi ça tient à beaucoup de participants

Réglages dans `client/src/pages/Meeting.tsx` :
- `simulcast` : chaque participant envoie 3 qualités, et le SFU choisit pour chaque récepteur ;
- `adaptiveStream` : on ne reçoit que la résolution nécessaire à la taille de la tuile ;
- `dynacast` : les qualités que personne ne regarde ne sont pas envoyées ;
- `GridLayout` : pagination automatique quand il y a beaucoup de participants.

Test de charge avec la CLI LiveKit :
```bash
lk load-test --url wss://ton-projet.livekit.cloud --api-key ... --api-secret ... \
  --room abc-defg-hij --video-publishers 10 --subscribers 20
```

## Fichiers clés

- `server/index.js` : `POST /api/meetings` (nouveau code `abc-defg-hij`) et `GET /api/token?room=…&name=…` (jeton JWT LiveKit).
- `client/src/pages/Home.tsx` : accueil (nouvelle réunion / rejoindre avec un code ou un lien).
- `client/src/pages/Meeting.tsx` : écran d'attente (aperçu caméra, nom), connexion, affichage des erreurs de connexion.
- `client/src/components/MeetLayout.tsx` : grille, ou vue « présentation » pendant un partage d'écran.
- `client/src/components/ControlBar.tsx` : barre du bas (micro, caméra, partage, quitter, inviter, participants, chat).
- `client/src/components/ParticipantsPanel.tsx`, `ChatPanel.tsx` : panneaux latéraux.

## Feuille de route

| Étape | Où brancher | Piste |
|---|---|---|
| Table virtuelle (17/20) | `MeetLayout.tsx` | Mode `<ConferenceTable3D>` avec Three.js. Côté émetteur, fond remplacé par un vert uni (*track processor*). Côté récepteur, chroma key en shader. |
| Data viz partagée | panneau à côté du chat | ECharts, synchronisé via `publishData()` |
| Correction du regard (20/20) | même *track processor* | MediaPipe Face Landmarker + déformation de la zone des yeux |
