// FORGED | Belgium and the Netherlands, drawn in code at official proportions and colours, waving slowly with real light on the folds.
const F = {
  be: { r: 13 / 15, dir: 'v', c: ['#000000', '#FDDA24', '#EF3340'] }, // Belgium: vertical black, yellow, red; 13:15
  nl: { r: 2 / 3, dir: 'h', c: ['#AE1C28', '#FFFFFF', '#21468B'] } // Netherlands: horizontal red, white, blue; 2:3
};
export function flag(canvas, k) {
  const f = F[k], g = canvas.getContext('2d'); let t = Math.random() * 10, raf = 0;
  const off = document.createElement('canvas');
  const paint = () => { const W = off.width, H = off.height, x = off.getContext('2d');
    f.c.forEach((col, i) => { x.fillStyle = col; if (f.dir === 'v') x.fillRect(Math.floor(i * W / 3), 0, Math.ceil(W / 3) + 1, H); else x.fillRect(0, Math.floor(i * H / 3), W, Math.ceil(H / 3) + 1); }); };
  const frame = () => {
    if (!document.contains(canvas)) return; if (!canvas.offsetParent) { raf = requestAnimationFrame(frame); return; }
    const dpr = Math.min(2, devicePixelRatio || 1), CW = canvas.clientWidth, CH = canvas.clientHeight;
    if (canvas.width !== Math.round(CW * dpr)) { canvas.width = Math.round(CW * dpr); canvas.height = Math.round(CH * dpr); const fw = Math.round(CW * dpr * 0.86); off.width = fw; off.height = Math.round(fw * f.r); paint(); }
    const W = canvas.width, H = canvas.height, fw = off.width, fh = off.height, ox = Math.round(W * 0.07), oy = Math.round((H - fh) / 2);
    g.clearRect(0, 0, W, H); t += 0.02; const gust = 0.75 + 0.25 * Math.sin(t * 0.37) + 0.1 * Math.sin(t * 1.3), amp = fh * 0.06 * gust, step = Math.max(2, Math.round(dpr * 2));
    // the pole, with a rounded top and its own light
    const pw = Math.round(7 * dpr), px = ox - pw - Math.round(2 * dpr), pg = g.createLinearGradient(px, 0, px + pw, 0); pg.addColorStop(0, '#6d737c'); pg.addColorStop(0.45, '#f2f4f7'); pg.addColorStop(1, '#4a4f57');
    g.fillStyle = pg; g.fillRect(px, oy - Math.round(18 * dpr), pw, fh + Math.round(90 * dpr)); g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(px + pw / 2, oy - Math.round(20 * dpr), Math.round(7 * dpr), 0, Math.PI * 2); g.fill();
    // the cloth: two waves travelling outwards, light on the crests, shade in the troughs, more movement towards the free edge
    for (let x = 0; x < fw; x += step) {
      const u = x / fw, ph = u * 6.0 - t * 2.4, ph2 = u * 11 - t * 3.7, a = amp * Math.pow(u, 0.85);
      const dy = Math.sin(ph) * a + Math.sin(ph2) * a * 0.25, slope = Math.cos(ph) + 0.4 * Math.cos(ph2), sq = 1 - 0.035 * u * Math.abs(Math.sin(ph));
      const hh = fh * sq, yy = oy + dy + (fh - hh) / 2;
      g.drawImage(off, x, 0, step, fh, ox + x, yy, step + 0.6, hh);
      const sh = slope * Math.min(1, u * 3);
      g.fillStyle = sh > 0 ? `rgba(255,255,255,${(sh * 0.2).toFixed(3)})` : `rgba(0,0,0,${(-sh * 0.38).toFixed(3)})`; g.fillRect(ox + x, yy, step + 0.6, hh);
    }
    // a soft shadow along the pole edge
    const se = g.createLinearGradient(ox, 0, ox + 24 * dpr, 0); se.addColorStop(0, 'rgba(0,0,0,.35)'); se.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = se; g.fillRect(ox, oy - amp * 0.2, 24 * dpr, fh);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
}
