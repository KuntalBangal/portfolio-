
const API_URL = import.meta.env.VITE_API_URL;

export async function getHero() {
  if (!API_URL) {
    throw new Error('VITE_API_URL is not configured.');
  }

  const res = await fetch(`${API_URL}/api/hero`);

  if (!res.ok) {
    throw new Error(`API request failed: ${res.status}`);
  }

  return res.json();
}
