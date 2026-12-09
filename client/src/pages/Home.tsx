import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMeeting, extractCode } from '../api';

export default function Home() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onCreate() {
    setBusy(true);
    try {
      navigate(`/${await createMeeting()}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  function onJoin(e: FormEvent) {
    e.preventDefault();
    const code = extractCode(input);
    if (!code) return setError('Code ou lien invalide (format : abc-defg-hij)');
    navigate(`/${code}`);
  }

  return (
    <main className="home">
      <h1>Réunions vidéo de qualité, pour tous</h1>
      <p className="home-sub">Créez une réunion ou rejoignez-en une avec un code.</p>

      <div className="home-actions">
        <button className="btn-primary" onClick={onCreate} disabled={busy}>
          {busy ? 'Création…' : '＋ Nouvelle réunion'}
        </button>
        <form onSubmit={onJoin} className="join-form">
          <input
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(''); }}
            placeholder="Saisir un code ou un lien"
          />
          <button type="submit" className="btn-text" disabled={!input.trim()}>
            Participer
          </button>
        </form>
      </div>
      {error && <p className="error">{error}</p>}
    </main>
  );
}
