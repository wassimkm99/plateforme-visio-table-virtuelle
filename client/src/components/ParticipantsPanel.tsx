import { useParticipants } from '@livekit/components-react';

export default function ParticipantsPanel({ onClose }: { onClose: () => void }) {
  // useParticipants se met à jour aux arrivées/départs ET aux mute/unmute
  const participants = useParticipants();

  return (
    <aside className="side-panel">
      <header>
        <h3>Participants ({participants.length})</h3>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </header>
      <ul className="participant-list">
        {participants.map((p) => (
          <li key={p.identity} className={p.isSpeaking ? 'speaking' : ''}>
            <span className="avatar">{(p.name || p.identity).charAt(0).toUpperCase()}</span>
            <span className="pname">
              {p.name || p.identity}
              {p.isLocal && ' (vous)'}
            </span>
            <span title="Micro">{p.isMicrophoneEnabled ? '🎙️' : '🔇'}</span>
            <span title="Caméra">{p.isCameraEnabled ? '📷' : '🚫'}</span>
            {p.isScreenShareEnabled && <span title="Partage d'écran">🖥️</span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}
