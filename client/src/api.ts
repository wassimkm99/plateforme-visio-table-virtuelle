export const CODE_RE = /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/;

export async function createMeeting(): Promise<string> {
  const res = await fetch('/api/meetings', { method: 'POST' });
  if (!res.ok) throw new Error('Impossible de créer la réunion');
  return (await res.json()).code;
}

export async function getToken(room: string, name: string): Promise<{ token: string; url: string }> {
  const params = new URLSearchParams({ room, name });
  const res = await fetch(`/api/token?${params}`);
  if (!res.ok) throw new Error((await res.json()).error ?? 'Erreur serveur');
  return res.json();
}

/** Accepte un code brut ("abc-defg-hij") ou un lien complet. */
export function extractCode(input: string): string | null {
  const m = input.trim().toLowerCase().match(/[a-z]{3}-[a-z]{4}-[a-z]{3}/);
  return m ? m[0] : null;
}
