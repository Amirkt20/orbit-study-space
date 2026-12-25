/* Kepler ellipses with compressed radii and time so every orbit fits on a study screen. */
function solarScene(ctx, w, h) {
  const portrait = w < h * 0.95,
    unit = min(w, h * 1.25),
    sunX = portrait ? w * 0.41 : w * 0.255,
    sunY = portrait ? h * 0.206 : h * 0.388;
  const xa = portrait ? w * 0.56 : w * 0.728,
    ya = portrait ? h * 0.49 : h * 0.51,
    tilt = portrait ? -0.34 : 0.255;
  const backdrop = document.createElement('canvas');
  backdrop.width = w;
  backdrop.height = h;
  const bg = backdrop.getContext('2d');
  bg.fillStyle = '#07091e';
  bg.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    const x = random(-0.2, 1.2) * w,
      y = h * (0.25 + (0.55 * x) / w + random(-0.12, 0.12));
    glow(bg, x, y, random(0.04, 0.31) * unit, i % 3 ? '#4746c2' : '#902968', random(0.014, 0.081));
  }
  for (let i = 0; i < (w * h) / 385; i++) {
    const x = random(0, w),
      y = random(0, h),
      r = 0.21 + pow(Math.random(), 6) * 1.13;
    bg.globalAlpha = random(0.15, 0.83);
    circle(bg, x, y, r, i % 6 ? '#dce4ff' : '#ffce99');
    if (r > 1) glow(bg, x, y, 5 * r, '#a8b8ff', 0.37);
  }
  bg.globalAlpha = 1;
  const star = stars(ctx, w, h, 1, 135);
  function project(radius, angle, e = 0) {
    const x = xa * radius * (cos(angle) - e),
      y = ya * radius * sin(angle) * sqrt(1 - e * e);
    return [sunX + x * cos(tilt) - y * sin(tilt), sunY + x * sin(tilt) + y * cos(tilt)];
  }
  const specs = [
    [0.147, 0.006, '#d7c6ae', 2.92, 0.17],
    [0.212, 0.01, '#ffd899', 4.49, 0.055],
    [0.278, 0.012, '#489bf5', 0.34, 0.033],
    [0.357, 0.009, '#e1835c', 2.13, 0.052],
    [0.556, 0.042, '#d5a77d', 0.54, 0.02],
    [0.719, 0.034, '#dcb277', 5.65, 0.022],
    [0.866, 0.019, '#8be0ed', 1.78, 0.036],
    [1, 0.018, '#596fe7', 5.78, 0.039],
  ];
  const belt = particles(portrait ? 420 : 1020, () => [
    random(0.407, 0.471),
    random(0, TAU),
    random(0.35, 1.61),
    random(-0.008, 0.008),
    random(0.24, 0.79),
  ]);
  bg.save();
  bg.translate(sunX, sunY);
  bg.rotate(tilt);
  for (const [a, , , , e] of specs) {
    bg.beginPath();
    bg.ellipse(-e * a * xa, 0, xa * a, ya * a * sqrt(1 - e * e), 0, 0, TAU);
    bg.lineWidth = 0.85;
    bg.strokeStyle = '#bec9ff31';
    bg.stroke();
  }
  bg.restore();
  function texture(index, base) {
    const tex = document.createElement('canvas');
    tex.width = tex.height = 220;
    const c = tex.getContext('2d');
    c.fillStyle = base;
    c.fillRect(0, 0, 220, 220);
    if (index === 4 || index === 5 || index === 1 || index === 7) {
      for (let j = 0; j < 310; j++) {
        const py = random(0, 220);
        c.strokeStyle = j % 3 ? '#693522' : '#ffecce';
        c.globalAlpha = random(0.018, 0.19);
        c.lineWidth = random(0.44, index === 4 ? 8 : 4);
        c.beginPath();
        c.moveTo(0, py);
        c.quadraticCurveTo(110, py + 17 + sin(py) * 3, 220, py);
        c.stroke();
      }
      if (index === 4) {
        c.globalAlpha = 0.7;
        c.fillStyle = '#a65337';
        c.beginPath();
        c.ellipse(82, 141, 23, 9, 0, 0, TAU);
        c.fill();
        c.strokeStyle = '#ffe0a6';
        c.lineWidth = 3;
        c.stroke();
      }
    }
    for (let i = 0; i < 2800; i++) {
      const x = random(0, 220),
        y = random(0, 220);
      c.globalAlpha = random(0.025, 0.16);
      const n = sin(x * 0.14 + sin(y * 0.17)) + cos(0.11 * y) + sin(0.075 * x + 0.05 * y);
      if (index === 2 && n > 0.8) {
        c.globalAlpha = 0.75;
        circle(c, x, y, random(3, 10), '#8daa77');
      } else circle(c, x, y, random(0.4, index === 8 ? 4 : 2.1), i % 2 ? '#ffffff' : '#532313');
    }
    return tex;
  }
  const tex = specs.map((s, i) => texture(i, s[2]));
  tex.push(texture(8, '#ffb641'));
  function planet(i, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    function ring(front) {
      ctx.save();
      ctx.rotate(-0.38);
      for (let j = 0; j < 24; j++) {
        ctx.strokeStyle = j % 5 ? '#e7c89b99' : '#89736177';
        ctx.lineWidth = r * 0.04;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          r * (1.28 + j * 0.037),
          r * (0.345 + j * 0.009),
          0,
          front ? 0 : Math.PI,
          front ? Math.PI : TAU
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    if (i === 5) ring(false);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.clip();
    ctx.rotate(-0.16);
    ctx.drawImage(tex[i], -r, -r, r * 2, r * 2);
    ctx.rotate(0.16);
    const angle = Math.atan2(sunY - y, sunX - x);
    const g = ctx.createRadialGradient(
      cos(angle) * r * 0.62,
      sin(angle) * r * 0.62,
      0,
      cos(angle) * r * 0.62,
      sin(angle) * r * 0.62,
      r * 1.4
    );
    g.addColorStop(0, '#fff0c52b');
    g.addColorStop(0.38, '#1c173003');
    g.addColorStop(0.8, '#0b0921bd');
    g.addColorStop(1, '#030519fa');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
    if (i === 5) ring(true);
    ctx.restore();
  }
  return (time) => {
    const t = time + 1;
    ctx.drawImage(backdrop, 0, 0);
    star(t);
    const sr = unit * 0.054;
    glow(ctx, sunX, sunY, sr * 5.4, '#ff501b', 0.26 + 0.02 * sin(t));
    glow(ctx, sunX, sunY, sr * 2.35, '#ff912e', 0.67);
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(0.018 * t);
    ctx.shadowBlur = sr * 0.53;
    ctx.shadowColor = '#ff913a';
    circle(ctx, 0, 0, sr, '#fff9b4');
    ctx.clip();
    ctx.drawImage(tex[8], -sr, -sr, sr * 2, sr * 2);
    ctx.globalCompositeOperation = 'screen';
    glow(ctx, 0, 0, sr * 1.43, '#fff5b0', 0.98);
    ctx.restore();
    ctx.beginPath();
    ctx.strokeStyle = '#fff4a8';
    ctx.lineWidth = 1.6;
    ctx.arc(sunX, sunY, sr, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#e7d5bb';
    for (const [a, p, r, shift, opacity] of belt) {
      const angle = p + (t * 0.014) / pow(a, 1.5);
      const [x, y] = project(a, angle, 0.035);
      ctx.globalAlpha = opacity;
      ctx.fillRect(x, y + shift * h, r * 1.54, r);
    }
    ctx.globalAlpha = 1;
    specs.forEach(([a, size, color, p, e], i) => {
      const m = p + (t * 0.014) / pow(a, 1.5);
      let E = m;
      for (let k = 0; k < 3; k++) E = m + e * sin(E);
      const [x, y] = project(a, E, e);
      const r = max(3, unit * size * (1 + 0.11 * sin(E)));
      if (i === 2) {
        glow(ctx, x, y, r * 1.5, '#649dff', 0.65);
        circle(ctx, x + cos(t * 0.81) * r * 1.72, y + sin(t * 0.81) * r * 1.5, r * 0.22, '#ccc8d6');
      }
      planet(i, x, y, r);
    });
  };
}
