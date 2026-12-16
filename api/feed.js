// Proxy server-side data live papan MCP Kantor.
// Token (bila feed suatu saat membutuhkannya) hanya dari env server
// MCP_FEED_TOKEN dan tidak pernah dikirim ke browser / di-commit.
const FEED_URL = process.env.MCP_FEED_URL || 'https://mcp-kantor-suki.vercel.app/feed';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'method tidak diizinkan' });
    return;
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const headers = { accept: 'application/json' };
    if (process.env.MCP_FEED_TOKEN) {
      headers.authorization = `Bearer ${process.env.MCP_FEED_TOKEN}`;
    }
    const upstream = await fetch(FEED_URL, { headers, signal: ctl.signal, cache: 'no-store' });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = null; }
    if (!upstream.ok || !data || data.ok !== true) {
      res.status(502).json({ ok: false, error: `feed papan HTTP ${upstream.status}` });
      return;
    }
    res.setHeader('cache-control', 'no-store');
    res.status(200).json(data);
  } catch (e) {
    const reason = e && e.name === 'AbortError' ? 'feed papan timeout' : 'feed papan tidak terjangkau';
    res.status(502).json({ ok: false, error: reason });
  } finally {
    clearTimeout(timer);
  }
}
