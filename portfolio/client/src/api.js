export async function getHero() {
  const res = await fetch('/api/hero');
  if (!res.ok) throw new Error('Request failed.');
  return res.json();
}
