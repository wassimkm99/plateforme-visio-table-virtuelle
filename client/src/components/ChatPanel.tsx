import { FormEvent, useEffect, useRef, useState } from 'react';
import { useChat } from '@livekit/components-react';

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  // Messages envoyés via les data channels de LiveKit (temps réel, sans serveur en plus)
  const { chatMessages, send, isSending } = useChat();
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [chatMessages.length]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await send(text.trim());
    setText('');
  }

  return (
    <aside className="side-panel">
      <header>
        <h3>Messages</h3>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </header>
      <div className="chat-messages">
        {chatMessages.length === 0 && <p className="muted">Aucun message pour l'instant.</p>}
        {chatMessages.map((m) => (
          <div key={m.id ?? m.timestamp} className="chat-msg">
            <div className="chat-meta">
              <strong>{m.from?.name || m.from?.identity || '?'}</strong>{' '}
              <span>{new Date(m.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div>{m.message}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={onSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Envoyer un message" />
        <button type="submit" disabled={isSending || !text.trim()}>➤</button>
      </form>
    </aside>
  );
}
