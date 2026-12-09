import { useEffect, useState } from 'react';
import { DisconnectButton, TrackToggle, useParticipants } from '@livekit/components-react';
import { Track } from 'livekit-client';
import type { Panel } from './MeetLayout';

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return <>{now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</>;
}

type Props = { code: string; panel: Panel; setPanel: (p: Panel) => void };

export default function ControlBar({ code, panel, setPanel }: Props) {
  const participants = useParticipants();
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(`${window.location.origin}/${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const toggle = (p: Exclude<Panel, null>) => setPanel(panel === p ? null : p);

  return (
    <footer className="control-bar">
      <div className="cb-left">
        <Clock /> <span className="sep">|</span> <span>{code}</span>
      </div>

      <div className="cb-center">
        <TrackToggle source={Track.Source.Microphone} showIcon className="round-btn" />
        <TrackToggle source={Track.Source.Camera} showIcon className="round-btn" />
        {/* Le navigateur propose : écran entier, fenêtre ou onglet */}
        <TrackToggle
          source={Track.Source.ScreenShare}
          captureOptions={{ audio: true, selfBrowserSurface: 'exclude' }}
          showIcon
          className="round-btn"
        />
        <DisconnectButton className="round-btn leave-btn">Quitter</DisconnectButton>
      </div>

      <div className="cb-right">
        <button className="icon-btn" onClick={copyLink} title="Copier le lien d'invitation">
          {copied ? '✓ Copié' : '🔗 Inviter'}
        </button>
        <button
          className={`icon-btn ${panel === 'participants' ? 'active' : ''}`}
          onClick={() => toggle('participants')}
          title="Participants"
        >
          👥 {participants.length}
        </button>
        <button
          className={`icon-btn ${panel === 'chat' ? 'active' : ''}`}
          onClick={() => toggle('chat')}
          title="Messages"
        >
          💬
        </button>
      </div>
    </footer>
  );
}
