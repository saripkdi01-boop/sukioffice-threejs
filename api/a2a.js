// Proxy server-side jalur task A2A dari panel agen SukiOffice 3D.
// Hub hanya dari env server A2A_HUB_URL (mis. https://hub.example) dan
// template path A2A_HUB_PATH_TEMPLATE (default /a2a/{agent}).
// Kunci X-A2A-Key diteruskan dari input lokal browser pemilik, tidak
// disimpan, tidak di-log, dan tidak pernah di-commit ke repo.
const ALLOWED_METHODS = new Set(['message/send', 'tasks/get', 'tasks/cancel']);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method tidak diizinkan' });
    return;
  }
  const hub = (process.env.A2A_HUB_URL || '').replace(/\/+$/, '');
  if (!hub) {
    res.status(501).json({ ok: false, error: 'hub A2A belum dikonfigurasi di env server A2A_HUB_URL' });
    return;
  }
  const key = req.headers['x-a2a-key'];
  if (!key || typeof key !== 'string') {
    res.status(401).json({ ok: false, error: 'X-A2A-Key wajib diisi dari input lokal browser' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const agentId = body && body.agentId;
  const method = body && body.method;
  if (!agentId || !/^[a-z0-9-]{1,64}$/.test(agentId)) {
    res.status(400).json({ ok: false, error: 'agentId tidak valid' });
    return;
  }
  if (!ALLOWED_METHODS.has(method)) {
    res.status(400).json({ ok: false, error: 'method A2A tidak diizinkan dari panel 3D' });
    return;
  }
  const template = process.env.A2A_HUB_PATH_TEMPLATE || '/a2a/{agent}';
  const path = template.replace('{agent}', encodeURIComponent(agentId));
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const upstream = await fetch(hub + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-a2a-key': key },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params: body.params || {} }),
      signal: ctl.signal,
    });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { ok: false, error: 'balasan hub bukan JSON' }; }
    res.setHeader('cache-control', 'no-store');
    res.status(upstream.ok ? 200 : upstream.status).json(data);
  } catch (e) {
    const reason = e && e.name === 'AbortError' ? 'hub A2A timeout' : 'hub A2A tidak terjangkau';
    res.status(502).json({ ok: false, error: reason });
  } finally {
    clearTimeout(timer);
  }
}
