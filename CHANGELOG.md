# Changelog SukiOffice 3D

## v6 — 16 Des 2026
- Data live papan MCP Kantor lewat proxy server-side `api/feed.js`
  (token hanya di env server `MCP_FEED_TOKEN`, tidak di-commit).
- HUD jujur: LIVE + waktu data, atau OFFLINE + alasan + waktu data
  terakhir. Polling 30 detik dengan backoff sampai 120 detik,
  refresh saat tab kembali terlihat / jaringan pulih.
- Panel/feed dipisah dari import Three.js (dynamic import): CDN gagal
  tidak lagi membunuh halaman, mode 2D + data live tetap jalan.
- Roster 20 agen resmi (tambah Widia Komisaris, Iqraa, Waskita, Ren,
  Mario, Gibran, Oyen), status dari check-in + tugas proses papan,
  agen offline redup, panel detail berisi departemen, pemilik, tugas
  saat ini, aktivitas terakhir.
- Pencarian agen (ketik nama/peran/departemen, Enter = fokus kamera),
  klik ruangan = kamera terbang + ringkasan isi ruangan.
- Panel kirim task A2A dari detail agen lewat proxy `api/a2a.js`
  (JSON-RPC `message/send`, pantau `tasks/get`, artifact tampil di
  panel). Hub dari env `A2A_HUB_URL`; kunci hanya input lokal browser.
- Optimasi HP kelas Oppo A5s: pixelRatio maks 1,5, shadow 512.
- Label versi jujur v6 (v5 GLB/tur/papan/ticker sudah merge 24 Nov).

## v5 — 24 Nov 2026
- Jalur impor GLB per agen, tur kamera 9 ruangan, tombol Foto,
  papan pengumuman lobby, ticker aktivitas.

## v4
- Kantor 3D prosedural 9 ruangan, panel Crew/Kanban/Activity,
  mode 2D cadangan, feed MCP awal.
