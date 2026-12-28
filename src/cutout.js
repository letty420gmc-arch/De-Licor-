// Turns a product photo on a white background into a transparent cutout, so it sits on the coloured cards in its true colours.
// Only white that touches the edge of the photo goes; labels and highlights inside the product stay. Photos without a white background are left alone.
export function cutout(d, W, H) {
  const N = W * H, lo = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), white = i => d[i * 4 + 3] < 8 || lo(i) >= 243, edge = [];
  for (let x = 0; x < W; x++) edge.push(x, N - W + x); for (let y = 1; y < H - 1; y++) edge.push(y * W, y * W + W - 1);
  const seed = edge.filter(white); if (seed.length < edge.length * .7) return false;
  const bg = new Uint8Array(N), st = seed; for (const i of st) bg[i] = 1;
  while (st.length) { const i = st.pop(), x = i % W; for (const j of [x > 0 && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j !== false && j >= 0 && j < N && !bg[j] && white(j)) { bg[j] = 1; st.push(j); } }
  // soft edge: two pixels deep, take the white back out of the blend using the colour just inside
  const src = d.slice(), near = (i, r) => { const x = i % W, y = i / W | 0; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && bg[Y * W + X]) return true; } return false; };
  for (let i = 0; i < N; i++) {
    if (bg[i]) { d[i * 4 + 3] = 0; continue; } if (!near(i, 2)) continue;
    const x = i % W, y = i / W | 0; let f = -1, best = 99;
    for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const X = x + a, Y = y + b, q = a * a + b * b, j = Y * W + X; if (q < best && X >= 0 && Y >= 0 && X < W && Y < H && !bg[j] && !near(j, 2)) { best = q; f = j; } }
    if (f < 0) continue; let n = 0, k = 0; for (let c = 0; c < 3; c++) { const v = 255 - src[f * 4 + c]; n += (255 - src[i * 4 + c]) * v; k += v * v; }
    if (k < 900) continue; const A = Math.max(.05, Math.min(1, n / k)); for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.max(0, Math.min(255, (src[i * 4 + c] - (1 - A) * 255) / A)); d[i * 4 + 3] = Math.min(src[i * 4 + 3], A * 255);
  }
  return true;
}
