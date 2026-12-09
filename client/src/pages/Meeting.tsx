import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LiveKitRoom, PreJoin, RoomAudioRenderer, type LocalUserChoices } from '@livekit/components-react';
import { DisconnectReason, VideoPresets, type RoomOptions } from 'livekit-client';
import { CODE_RE, getToken } from '../api';
import MeetLayout from '../components/MeetLayout';

export default function Meeting() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const [choices, setChoices] = useState<LocalUserChoices | null>(null);
  const [conn, setConn] = useState<{ token: string; url: string } | null>(null);
  const [error, setError] = useState('');
  const [ended, setEnded] = useState<string | null>(null);

  if (!CODE_RE.test(code)) return <Navigate to="/" replace />;

  // Fin de réunion : on affiche la raison au lieu de revenir silencieusement à l'accueil
  if (ended !== null) {
    return (
      <main className="prejoin">
        <h2>Vous n'êtes plus dans la réunion</h2>
        {ended && <p className="error">{ended}</p>}
        <div className="home-actions">
          <button className="btn-primary" onClick={() => { setEnded(null); setConn(null); setChoices(null); }}>
            Rejoindre à nouveau
          </button>
          <button className="btn-text" onClick={() => navigate('/')}>Retour à l'accueil</button>
        </div>
      </main>
    );
  }

  async function onJoin(values: LocalUserChoices) {
    try {
      setConn(await getToken(code, values.username));
      setChoices(values);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // 1) Écran d'attente : aperçu caméra, choix des périphériques, nom
  if (!conn || !choices) {
    return (
      <main className="prejoin">
        <h2>Prêt à participer ?</h2>
        <p className="code-badge">{code}</p>
        <PreJoin
          onSubmit={onJoin}
          onError={(e) => setError(e.message)}
          joinLabel="Participer"
          userLabel="Votre nom"
          micLabel="Micro"
          camLabel="Caméra"
          persistUserChoices
        />
        {error && <p className="error">{error}</p>}
      </main>
    );
  }

  // Options importantes pour supporter beaucoup de participants (palier 19/20)
  const roomOptions: RoomOptions = {
    adaptiveStream: true, // ne reçoit que la résolution nécessaire à la taille de la tuile
    dynacast: true,       // n'envoie pas les couches que personne ne regarde
    videoCaptureDefaults: {
      deviceId: choices.videoDeviceId || undefined,
      resolution: VideoPresets.h720.resolution,
    },
    audioCaptureDefaults: { deviceId: choices.audioDeviceId || undefined },
    publishDefaults: {
      simulcast: true, // 3 qualités envoyées, le SFU choisit pour chaque récepteur
      videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
    },
  };

  // 2) La réunion
  return (
    <LiveKitRoom
      serverUrl={conn.url}
      token={conn.token}
      connect
      video={choices.videoEnabled}
      audio={choices.audioEnabled}
      options={roomOptions}
      onError={(e) => setEnded(`Erreur de connexion : ${e.message}`)}
      onDisconnected={(reason) => {
        if (reason === DisconnectReason.CLIENT_INITIATED) return navigate('/'); // bouton "Quitter"
        setEnded((prev) => prev ?? `Déconnecté (raison : ${reason !== undefined ? DisconnectReason[reason] : 'inconnue'})`);
      }}
      data-lk-theme="default"
      className="room"
    >
      <MeetLayout code={code} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
