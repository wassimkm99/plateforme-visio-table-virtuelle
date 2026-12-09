import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { AccessToken } from 'livekit-server-sdk';

const {
  LIVEKIT_API_KEY = 'devkey',
  LIVEKIT_API_SECRET = 'secret',
  LIVEKIT_URL = 'ws://localhost:7880',
  PORT = 3001,
} = process.env;

const app = express();
app.use(cors());
app.use(express.json());

// Codes de réunion au format Google Meet : abc-defg-hij
const CODE_RE = /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
const letters = 'abcdefghijklmnopqrstuvwxyz';
const randomLetters = (n) =>
  Array.from({ length: n }, () => letters[crypto.randomInt(letters.length)]).join('');
const newMeetingCode = () => `${randomLetters(3)}-${randomLetters(4)}-${randomLetters(3)}`;

// Créer une réunion : on renvoie juste un code.
// LiveKit crée la salle automatiquement au premier participant.
app.post('/api/meetings', (_req, res) => {
  res.json({ code: newMeetingCode() });
});

// Obtenir un jeton d'accès pour rejoindre une réunion
app.get('/api/token', async (req, res) => {
  const room = String(req.query.room || '').toLowerCase();
  const name = String(req.query.name || '').trim().slice(0, 40);

  if (!CODE_RE.test(room)) return res.status(400).json({ error: 'Code de réunion invalide' });
  if (!name) return res.status(400).json({ error: 'Nom requis' });

  // identity doit être unique dans la salle (deux "Alex" peuvent coexister)
  const identity = `${name}#${crypto.randomUUID().slice(0, 8)}`;

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity,
    name,
    ttl: '4h',
  });
  at.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true, // chat + plus tard synchro des graphiques
  });

  res.json({ token: await at.toJwt(), url: LIVEKIT_URL });
});

app.listen(PORT, () => {
  console.log(`API prête sur http://localhost:${PORT}  (LiveKit : ${LIVEKIT_URL})`);
});
