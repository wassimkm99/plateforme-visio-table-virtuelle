import { useState } from 'react';
import {
  CarouselLayout,
  FocusLayout,
  FocusLayoutContainer,
  GridLayout,
  ParticipantTile,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import ControlBar from './ControlBar';
import ParticipantsPanel from './ParticipantsPanel';
import ChatPanel from './ChatPanel';

export type Panel = 'participants' | 'chat' | null;

export default function MeetLayout({ code }: { code: string }) {
  const [panel, setPanel] = useState<Panel>(null);

  // Caméras de tout le monde (avec tuile "avatar" si caméra coupée) + partages d'écran
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  );

  const screenShare = tracks.find(
    (t) => t.source === Track.Source.ScreenShare && t.publication?.isSubscribed !== false,
  );
  const cameras = tracks.filter((t) => t.source === Track.Source.Camera);

  return (
    <div className="meet">
      <div className="meet-body">
        <div className="stage">
          {screenShare ? (
            // Quelqu'un partage son écran : grande vue + bande de participants
            <FocusLayoutContainer>
              <CarouselLayout tracks={cameras}>
                <ParticipantTile />
              </CarouselLayout>
              <FocusLayout trackRef={screenShare} />
            </FocusLayoutContainer>
          ) : (
            // Grille paginée automatiquement quand il y a beaucoup de monde
            <GridLayout tracks={cameras}>
              <ParticipantTile />
            </GridLayout>
          )}
          {/* Étape 2 : ici on ajoutera un 3e mode, <ConferenceTable3D tracks={cameras} /> */}
        </div>

        {panel === 'participants' && <ParticipantsPanel onClose={() => setPanel(null)} />}
        {panel === 'chat' && <ChatPanel onClose={() => setPanel(null)} />}
      </div>

      <ControlBar code={code} panel={panel} setPanel={setPanel} />
    </div>
  );
}
