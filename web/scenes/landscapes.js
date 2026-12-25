function lakeScene(ctx, w, h, f) {
  const lights = stars(ctx, w, h, 0.36, Math.floor(w * 0.12)),
    waves = rings(ctx, w, h, f, 0.69, [0.73, 0.825, 0.858]),
    motes = fireflies(ctx, w, h, 18);
  return (t) => {
    lights(t);
    waves(t);
    motes(t);
    glow(
      ctx,
      f.x(0.833),
      f.y(0.557),
      f.rh * 0.116,
      '#ffb74c',
      0.145 + 0.035 * sin(t * 2.7) + 0.018 * sin(t * 7)
    );
    glow(ctx, f.x(0.728), f.y(0.6), 25, '#ffa944', 0.31 + 0.095 * sin(t * 2.4));
  };
}
function rainScene(ctx, w, h, f) {
  const rain = particles(w * 0.34, () => [
    random(-30, w + 40),
    random(-15, h),
    random(0.3, 1),
    random(0.5, 1.3),
  ]);
  const drops = particles(w * 0.056, () => [
    random(0, w),
    random(0, h),
    random(0.6, 2.7),
    random(0, 40),
  ]);
  return (t) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-5, 0, w + 10, f.y(0.76));
    ctx.clip();
    for (const [x, y, z, s] of rain) {
      const py = mod(y + t * (150 + 375 * z) * s, h + 55) - 20,
        px = x - (26 * py) / h;
      ctx.strokeStyle = 'rgba(186,221,255,' + (0.055 + 0.16 * z) + ')';
      ctx.lineWidth = z;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + z * 0.87, py - 16 * z);
      ctx.stroke();
    }
    for (const [x, y, z, p] of drops) {
      const u = t + p,
        py = mod(y + 8 * z * (u + sin(u)), h);
      ctx.strokeStyle = '#c8eaff3d';
      ctx.lineWidth = z * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, py - z * (3 + 3 * cos(u)));
      ctx.lineTo(x, py);
      ctx.stroke();
      circle(ctx, x, py, z * 0.63, '#e2fbff61');
    }
    ctx.restore();
    glow(ctx, f.x(0.882), f.y(0.448), f.rh * 0.2, '#ffb352', 0.12 + 0.015 * sin(t * 1.3));
  };
}
function northernScene(ctx, w, h, f) {
  const twinkle = stars(ctx, w, h, 0.38, 120),
    flakes = snowfall(ctx, w, h, 45);
  return (t) => {
    twinkle(t);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 2; i++) {
      const count = min(510, w / 2),
        step = w / count;
      for (let j = 0; j < count; j++) {
        const p = j / count,
          phase = p * 8 + t * 0.27 + i;
        const y =
          h *
          (0.166 +
            0.056 * sin(phase) +
            0.087 * sin(p * 3.6 - t * 0.15) +
            0.025 * sin(phase * 2.7) +
            0.032 * i);
        const length = h * (0.16 + 0.1 * sin(p * 14 + t * 0.29) + 0.046 * sin(phase));
        const grad = ctx.createLinearGradient(0, y - length, 0, y + 20);
        grad.addColorStop(0, '#2bfdd500');
        grad.addColorStop(0.82, i ? '#57aaff' : '#40fdb6');
        grad.addColorStop(1, '#64ffcb00');
        ctx.fillStyle = grad;
        ctx.globalAlpha =
          (0.16 + 0.08 * sin(phase + 0.3 * cos(t * 1.3 + 67 * p))) *
          (0.69 + 0.26 * cos(p * 87 + sin(t * 0.72)));
        ctx.fillRect(j * step, y - length, step + 1, length + 20);
      }
    }
    ctx.restore();
    flakes(t);
    glow(ctx, f.x(0.22), f.y(0.803), f.rh * 0.19, '#1cfabb', 0.06 + 0.05 * sin(0.59 * t));
  };
}
function sakuraScene(ctx, w, h, f) {
  const petals = particles(76, () => [random(0, w), random(0, h), random(1.7, 5.3), random(0, TAU)]);
  const waves = rings(ctx, w, h, f, 0.58, [0.26, 0.646, 0.865]);
  return (t) => {
    waves(t);
    for (const [x, y, r, p] of petals) {
      const a = t * 0.95 + p,
        px = mod(x + t * (16 + r * 1.5) + 22 * cos(a), w + 20) - 10,
        py = mod(y + t * (15 + r * 4) + 13 * sin(a), h + 20) - 10;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p + sin(a) * 1.6);
      ctx.scale(1, 0.27 + 0.61 * abs(sin(t * 1.37 + p)));
      ctx.globalAlpha = 0.55 + 0.35 * sin(a * 0.8) ** 2;
      ctx.fillStyle = p > 4 ? '#ffbad5' : '#ffddeb';
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.bezierCurveTo(-0.15 * r, -r, 1.6 * r, -r, 0.9 * r, 0);
      ctx.bezierCurveTo(1.15 * r, r, -r * 0.31, r, -r, 0);
      ctx.fill();
      ctx.restore();
    }
  };
}
function forestScene(ctx, w, h, f) {
  const flies = fireflies(ctx, w, h, 85);
  return (t) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let j = 0; j < 7; j++) {
      const x = f.x(0.175) + 35 * j + 22 * cos(0.24 * t + 1.4 * j);
      const grad = ctx.createLinearGradient(x, 0, x + w * 0.4, h * 0.8);
      grad.addColorStop(0, '#ffedaa');
      grad.addColorStop(1, '#f9ffc200');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.038 + 0.026 * sin(t * 0.4 + j);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 18, 0);
      ctx.lineTo(x + w * 0.47, h);
      ctx.lineTo(x + w * 0.37, h);
      ctx.fill();
    }
    ctx.restore();
    flies(t);
  };
}
function coastScene(ctx, w, h, f) {
  const water = particles(430, () => [
    random(0.008, 0.94),
    random(0.382, 0.858),
    random(0, TAU),
    random(0.6, 1.53),
  ]);
  return (t) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, phase, s] of water) {
      if (x > 0.6 + (y - 0.4) * 0.68 || y > 0.78 + x * 0.25 || (x < 0.11 && y > 0.7)) continue;
      const k = sin(t * s + phase),
        sun = abs(x - 0.145) < 0.082 + (y - 0.38) * 0.17;
      ctx.globalAlpha = (sun ? 0.48 : 0.23) * ((1 + k) * 0.5) ** 3;
      ctx.fillStyle = sun ? '#ffd19d' : '#94e7ff';
      ctx.beginPath();
      ctx.ellipse(
        f.x(x + 0.002 * cos(t * s + phase)),
        f.y(y + 0.003 * k),
        s * (y - 0.3) * 26,
        0.23 + y * 0.65,
        -0.04,
        0,
        TAU
      );
      ctx.fill();
    }
    glow(ctx, f.x(0.934), f.y(0.232), 38, '#ffefa8', 0.15 + 0.81 * pow(0.5 + 0.5 * cos(t * 1.15), 9));
    ctx.restore();
    for (let j = 0; j < 5; j++) {
      const x = mod(w * 0.14 + t * 13 - j * 29, w + 200) - 68,
        y = f.y(0.257) + 8 * sin(0.6 * t - j) + j * 4;
      const a = 3 * sin(t * 3 + j * 0.9) - 1;
      ctx.beginPath();
      ctx.strokeStyle = '#261c378c';
      ctx.lineWidth = 1.2;
      ctx.moveTo(x - 6, y + a);
      ctx.quadraticCurveTo(x - 2, y - 2, x, y + 1);
      ctx.quadraticCurveTo(x + 2, y - 2, x + 6, y + a);
      ctx.stroke();
    }
  };
}
function libraryScene(ctx, w, h, f) {
  const dust = fireflies(ctx, w, h, 17),
    snow = snowfall(ctx, w, h, 130);
  const cinders = particles(36, () => [random(0, 6), random(0, 1), random(-0.039, 0.039)]);
  return (t) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(f.x(0.28), f.y(0), f.rw * 0.44, f.rh * 0.538);
    ctx.clip();
    ctx.globalAlpha = 0.5;
    snow(t);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const flicker = 0.14 + 0.05 * sin(6 * t) + 0.042 * sin(16 * t) + 0.022 * cos(27 * t);
    for (const [x, y] of [
      [0.078, 0.49],
      [0.099, 0.516],
      [0.169, 0.723],
      [0.855, 0.2],
      [0.839, 0.26],
    ])
      glow(ctx, f.x(x), f.y(y), f.rh * 0.061, '#ffb454', 0.2 + flicker);
    glow(ctx, f.x(0.925), f.y(0.629), f.rh * 0.25, '#ff7512', flicker + 0.11);
    for (const [p, s, x] of cinders) {
      const k = mod(t * (0.4 + s * 0.53) + p, 1);
      const px = f.x(0.932 + x + k * 0.009 * sin(3 * t + p)),
        py = f.y(0.677 - 0.166 * k);
      ctx.globalAlpha = (1 - k) * 0.9;
      circle(ctx, px, py, (1.53 - k) * s + 0.45, '#ffb354');
    }
    ctx.restore();
    dust(t);
  };
}
