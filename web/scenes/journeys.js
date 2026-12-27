/* Each renderer uses seconds from the shared clock. Anchor effects to the
   artwork with f.x/y, and use viewport coordinates for mobile foregrounds. */
function jellyScene(ctx, w, h, f) {
  const specks = particles(min(w * 0.23, 235), () => [
    random(0, w),
    random(0, h),
    random(0.35, 1.9),
    random(0, TAU),
  ]);
  const school = particles(w < 600 ? 6 : 10, (i) => [
    w * (0.08 + 0.84 * ((i * 0.618 + 0.07) % 1)),
    (i * 0.372) % 1,
    h * (0.008 + i * 0.0022),
    random(0, TAU),
    random(1.05, 1.75),
  ]);
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const px = f.x(0.05 + i * 0.039 + 0.012 * sin(0.29 * t + i)),
        py = f.y(0);
      const ray = ctx.createLinearGradient(px, py, px + h * 0.31, py + h * 0.72);
      ray.addColorStop(0, '#66efff1f');
      ray.addColorStop(1, '#43acff00');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + h * 0.009, py);
      ctx.lineTo(px + h * (0.38 + 0.03 * sin(t * 0.4 + i)), py + h * 0.72);
      ctx.lineTo(px + h * 0.22, py + h * 0.72);
      ctx.fill();
    }
    for (const [x, y, r, p] of specks) {
      ctx.globalAlpha = 0.23 + 0.17 * sin(p + t);
      circle(ctx, mod(x + 18 * sin(t * 0.23 + p), w), mod(y - r * 10 * t, h), r, '#98eeff');
    }
    for (const [x, y, r, p, v] of school) {
      const u = t * v + p,
        pulse = sin(u);
      const px = x + r * 1.25 * sin(0.19 * t + p),
        py = h * (1.07 - mod(y + t * (0.011 + 0.004 * v) + pulse * 0.005, 1.31));
      const size = r * (1 - 0.13 * pulse);
      glow(ctx, px, py, 3 * r, '#5ac3ff', 0.23);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.2 * cos(0.19 * t + p));
      ctx.lineWidth = max(0.5, r * 0.035);
      for (let j = -4; j <= 4; j++) {
        ctx.strokeStyle = j % 2 ? '#e1ceff77' : '#a2edff66';
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const d = k / 16;
          ctx.lineTo(
            j * size * 0.18 * (1 - 0.45 * d) +
              r * d * (0.42 * sin(u - 5 * d + j * 0.23) + 0.14 * sin(j + u - 11 * d)),
            d * r * (3.25 + cos(j * 2.7))
          );
        }
        ctx.stroke();
      }
      const top = r * (0.84 + 0.11 * pulse),
        bell = ctx.createLinearGradient(0, -top, 0, r * 0.26);
      bell.addColorStop(0, '#befbffbb');
      bell.addColorStop(0.64, '#988cff44');
      bell.addColorStop(1, '#ffa6ec9e');
      ctx.fillStyle = bell;
      ctx.strokeStyle = '#c2faffc4';
      ctx.beginPath();
      ctx.ellipse(0, 0, size, top, 0, Math.PI, TAU);
      ctx.quadraticCurveTo(0, r * 0.45, -size, 0);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, size, 0.16 * r, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  };
}

function duneScene(ctx, w, h, f) {
  const sky = stars(ctx, w, h, 0.58, 210);
  const dust = particles(min(w * 0.4, 340), () => [
    random(0, w),
    random(0, 1),
    random(0.35, 1.6),
    random(0, TAU),
  ]);
  return (t) => {
    sky(t);
    const fire = 0.65 + 0.12 * sin(10 * t) + 0.18 * sin(5 * t);
    glow(ctx, f.x(0.87), f.y(0.791), h * 0.056, '#ff912e', fire);
    glow(ctx, f.x(0.924), f.y(0.782), h * 0.04, '#ffac34', fire * 0.45);
    for (const [x, y, r, p] of dust) {
      const px = mod(x + (48 + 46 * r) * t + 20 * sin(t + p), w);
      const d = (px - f.x(0)) / f.rw,
        crest = 0.65 + 0.22 * d + 0.04 * sin(d * 4);
      const py = f.y(crest + y * 0.19 + 0.016 * sin(p + px * 0.009 - t));
      ctx.globalAlpha = (0.09 + 0.08 * sin(t * 0.85 + 5 * y)) * (0.6 + 0.4 * sin(p + 2 * t));
      ctx.fillStyle = '#ffcb96';
      ctx.fillRect(px, py, r * 3.5, r * 0.75);
    }
  };
}

function lanternScene(ctx, w, h, f) {
  const reflections = rings(ctx, w, h, f, 0.635, [0.245, 0.314, 0.44, 0.55, 0.72, 0.84, 0.93]);
  const lamps = particles(21, (i) => [
    (i * 0.618) % 1,
    random(-1, 1),
    random(0.011, 0.022),
    random(0, TAU),
  ]);
  return (t) => {
    reflections(t);
    ctx.globalCompositeOperation = 'screen';
    for (const [offset, bank, v, p] of lamps) {
      const u = mod(offset + v * t, 1),
        d = u * u;
      const x = f.x(0.505 + bank * (0.135 + 0.28 * d) + 0.014 * sin(t * 0.44 + p)),
        y = f.y(0.564 + 0.51 * d);
      const r = h * (0.0038 + 0.024 * d),
        light = (0.85 + 0.11 * sin(t * 3 + p)) * min(1, u * 7);
      glow(ctx, x, y - r, r * 3, '#ff7e23', 0.45 * light);
      ctx.globalAlpha = light;
      ctx.fillStyle = '#ff9634';
      ctx.fillRect(x - r, y - r * 1.65, r * 2, r * 1.65);
      circle(ctx, x, y - 0.85 * r, r * 0.63, '#ffef9f');
      for (let i = 1; i < 13; i++) {
        ctx.globalAlpha = light * (0.7 - i * 0.05);
        ctx.fillStyle = '#ff9f3b';
        ctx.fillRect(
          x + r * (0.61 * sin(p + 3 * t + i) - 0.68),
          y + i * r * 0.43,
          r * (1.27 + 0.54 * sin(t + i)),
          max(0.5, r * 0.13)
        );
      }
    }
    for (let i = 0; i < 9; i++) {
      const u = mod(0.12 * i + t * (0.012 + i * 0.00048), 1),
        r = h * (0.005 + i * 0.00078);
      const x = f.x(0.5 + 0.18 * sin(8 * i + t * 0.11)),
        y = f.y(0.51 - u * 0.61);
      glow(ctx, x, y, 4 * r, '#ff8432', 0.44);
      ctx.globalAlpha = min(1, 6 * u);
      ctx.fillStyle = '#ffac55';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 1.28, 0.12 * sin(t + i), 0, TAU);
      ctx.fill();
      circle(ctx, x, y + 0.55 * r, r * 0.49, '#fff3aa');
    }
  };
}

function summitScene(ctx, w, h, f) {
  const mist = particles(20, (i) => [i / 20, random(0, 0.17), random(0.075, 0.16)]);
  return (t) => {
    ctx.save();
    ctx.scale(1, 0.38);
    for (const [p, y, r] of mist) {
      const u = mod(p + t * r * 0.06, 1.3) - 0.15;
      glow(
        ctx,
        f.x(u),
        f.y(0.81 - 0.15 * u + y + 0.016 * sin(u * 8 + t * 0.25)) / 0.38,
        h * r,
        '#ffd7e1',
        0.16
      );
    }
    ctx.restore();
    // Birds glide between short bursts of wing beats.
    for (let i = 0; i < 8; i++) {
      const u = mod(t * 0.019 + 0.014 * i + 0.018 * sin(i * 7) + 0.09, 1.4) - 0.2,
        p = t * 0.49 + i;
      const x = w * u,
        y = h * (0.29 - 0.105 * u + 0.045 * cos(i * 3) + 0.025 * sin(p * 0.43)),
        r = h * (0.006 + 0.002 * (i % 4));
      const lift = 0.18 + 0.49 * sin(4 * p) * pow(0.5 + 0.5 * cos(p * 0.86), 2);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.17 * cos(p * 0.42));
      ctx.fillStyle = '#302642c9';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * side * 0.4, -r * 0.55, r * side, -r * lift);
        ctx.quadraticCurveTo(r * side * 0.42, -r * 0.33, 0, r * 0.18);
        ctx.fill();
      }
      ctx.restore();
    }
  };
}

function hearthScene(ctx, w, h, f) {
  const snow = snowfall(ctx, w, h, 330);
  return (t) => {
    ctx.save();
    ctx.beginPath();
    for (const [x, y, dx, dy] of [
      [0.875, 0.068, 0.11, 0.464],
      [0.795, 0.104, 0.062, 0.386],
      [0.875, 0.57, 0.11, 0.095],
    ]) {
      ctx.rect(f.x(x), f.y(y), f.rw * dx, f.rh * dy);
    }
    ctx.clip();
    snow(t);
    ctx.restore();
    ctx.globalCompositeOperation = 'screen';
    const flicker = 0.57 + 0.08 * sin(4 * t) + 0.12 * sin(9 * t) + 0.05 * sin(14 * t);
    for (const [x, y] of [
      [0.307, 0.309],
      [0.351, 0.55],
      [0.899, 0.734],
    ])
      glow(ctx, f.x(x), f.y(y), h * 0.061, '#ffb545', flicker * 0.69);
    glow(ctx, f.x(0.071), f.y(0.676), h * 0.31, '#ff560d', flicker * 0.5);
    for (let i = 0; i < 13; i++) {
      const p = 4.5 * t + 2 * i,
        x = f.x(0.037 + 0.006 * i),
        y = f.y(0.678 + 0.016 * cos(i)),
        r = f.rh * (0.048 + 0.036 * sin(p) * sin(2.5 * i)),
        s = f.rh * 0.016;
      const top = x + s * (0.7 * sin(p) + 0.42 * cos(0.36 * p));
      ctx.fillStyle = i % 2 ? '#ff8b165c' : '#ffb43382';
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.bezierCurveTo(x - 1.6 * s, y - r * 0.61, x + s, y - r * 0.53, top, y - r);
      ctx.bezierCurveTo(top + s * 0.2, y - r * 0.61, x + s * 1.47, y - r * 0.29, x + s, y);
      ctx.fill();
      const u = mod(0.36 * t + 0.618 * i, 1);
      ctx.globalAlpha = (1 - u) * 0.77;
      circle(ctx, x + s * sin(p * 0.6), y - u * h * 0.14, 1.1 * (1 - u), '#ffe08a');
      ctx.globalAlpha = 1;
    }
  };
}

// A sheet of water falls from the lip, then splashes out along ballistic arcs.
function cascadeScene(ctx, w, h, f) {
  const streams = particles(155, () => [
    Math.random(),
    random(-1, 1),
    random(0.69, 0.93),
    random(0.35, 2.1),
  ]);
  const pool = rings(ctx, w, h, f, 0.786, []);
  function point(u, d) {
    return [
      f.x(0.173 + 0.054 * (1 - Math.exp(-5 * u)) + d * (0.008 + 0.017 * u)),
      f.y(0.079 + 0.69 * u * u),
    ];
  }
  return (t) => {
    pool(t);
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = '#d5faff';
    for (const [p, d, v, r] of streams) {
      const u = mod(p + t * v, 1);
      ctx.globalAlpha = 0.19 * sin(Math.PI * u);
      ctx.lineWidth = r;
      ctx.beginPath();
      ctx.moveTo(...point(u, d));
      ctx.lineTo(...point(min(1, u + 0.048), d));
      ctx.stroke();
      const s = mod(p + 2 * t * v, 1);
      ctx.globalAlpha = 0.45 * (1 - s);
      circle(
        ctx,
        f.x(0.228 + d * (0.022 + 0.063 * s)),
        f.y(0.78 - (v - 0.62) * 0.39 * s * (1 - s)),
        r * 0.78,
        '#c7ffff'
      );
    }
    ctx.save();
    ctx.scale(1, 0.32);
    for (let i = 0; i < 8; i++) {
      const u = mod(0.15 * t + i * 0.137, 1);
      glow(
        ctx,
        f.x(0.227 + 0.14 * u),
        f.y(0.767 - 0.026 * u) / 0.32,
        h * 0.135,
        '#d7faff',
        0.17 * sin(u * Math.PI)
      );
    }
    ctx.restore();
    glow(ctx, f.x(0.864), f.y(0.11), h * 0.49, '#fff4ad', 0.13 + 0.06 * sin(0.84 * t));
  };
}

function railScene(ctx, w, h, f) {
  const rain = particles(94, () => [
    random(0.09, 0.91),
    random(0.04, 0.75),
    random(0.4, 1.3),
    random(0, TAU),
  ]);
  return (t) => {
    ctx.save();
    ctx.beginPath();
    // Window boundary excludes the reading lamp and the wooden frame.
    for (const [x, y] of [
      [0.135, 0.07],
      [0.86, 0.07],
      [0.9, 0.106],
      [0.9, 0.317],
      [0.867, 0.406],
      [0.9, 0.45],
      [0.9, 0.663],
      [0.87, 0.716],
      [0.13, 0.716],
      [0.102, 0.67],
      [0.102, 0.127],
    ])
      ctx.lineTo(f.x(x), f.y(y));
    ctx.closePath();
    ctx.clip();
    for (const [x, y, r, p] of rain) {
      const px = f.x(mod(x - 0.015 * r * t, 0.84) + 0.08),
        py = f.y(mod(y + 0.032 * t * r + 0.004 * sin(p + 2 * t), 0.69) + 0.05);
      ctx.strokeStyle = '#b8ceff42';
      ctx.lineWidth = r;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 9 * r, py - 10 * r);
      ctx.stroke();
      circle(ctx, px, py, r, '#c7e4ff80');
    }
    // Telegraph lines and successive banks of pines pass at different depths.
    for (let i = 0; i < 18; i++) {
      const x = f.x(mod(i * 0.057 - 0.049 * t, 1));
      const y = f.y(0.73 - 0.07 * (0.6 + 0.4 * sin(i * 3.8)) - 0.043 * sin(i * 1.35));
      ctx.fillStyle = '#061027cd';
      for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.moveTo(x, y + j * h * 0.021);
        ctx.lineTo(x - (j + 1) * h * 0.007, y + (j + 2) * h * 0.021);
        ctx.lineTo(x + (j + 1) * h * 0.007, y + (j + 2) * h * 0.021);
        ctx.fill();
      }
    }
    const pole = f.x(0.97 - mod(0.21 * t, 1));
    ctx.fillStyle = '#0a0c1dee';
    ctx.fillRect(pole, f.y(0.18), f.rw * 0.01, h);
    ctx.fillRect(pole - 0.025 * f.rw, f.y(0.205), 0.06 * f.rw, h * 0.012);
    ctx.strokeStyle = '#090c209c';
    ctx.lineWidth = 1.6;
    for (let j = -1; j < 1; j++) {
      const x = pole + j * f.rw;
      ctx.beginPath();
      ctx.moveTo(x, f.y(0.21));
      ctx.quadraticCurveTo(x + 0.5 * f.rw, f.y(0.31), x + f.rw, f.y(0.21));
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 12; i++) {
      const u = mod(t * 0.28 + i / 12, 1);
      glow(
        ctx,
        f.x(0.877 + 0.016 * u * sin(7 * u - t + i * 0.05)),
        f.y(0.787 - 0.17 * u),
        h * (0.013 + 0.025 * u),
        '#ffdfbb',
        0.13 * (1 - u)
      );
    }
  };
}

function earthScene(ctx, w, h, f) {
  const sky = stars(ctx, w, h, 0.41, 115);
  return (t) => {
    sky(t);
    ctx.globalCompositeOperation = 'screen';
    const sun = 0.62 + 0.24 * sin(t * 0.28);
    glow(ctx, f.x(0.012), f.y(0.58), 0.24 * h, '#ffa564', sun);
    // Airglow follows the curved horizon.
    for (let i = 0; i < 108; i++) {
      const u = i / 108,
        d = u - 0.5,
        x = f.x(u),
        y = f.y(0.48 + 0.48 * d * d),
        s = 0.5 + 0.5 * sin(u * 19 - 0.46 * t);
      if (x < -20 || x > w + 20) continue;
      glow(ctx, x, y, h * (0.018 + 0.016 * s), '#31a8ff', 0.1 + 0.17 * s);
    }
    for (let j = 0; j < 3; j++) {
      const u = mod(j * 0.38 + t * (0.016 + 0.002 * j), 1.2) - 0.1;
      const x = f.x(u),
        y = f.y(0.21 + 0.41 * (u - 0.5) ** 2 + 0.08 * sin(j * 4 + u * 3));
      const k = 0.48 + 0.51 * pow(0.5 + 0.5 * cos(t * 1.51 + j), 7);
      glow(ctx, x, y, 18, '#8bd3ff', k);
      circle(ctx, x, y, 1.65, '#fff');
    }
    for (const [x, y] of [
      [0.754, 0.879],
      [0.444, 0.713],
      [0.247, 0.74],
      [0.736, 0.677],
      [0.48, 0.682],
      [0.675, 0.603],
    ]) {
      glow(ctx, f.x(x), f.y(y), h * 0.052, '#ffb461', 0.18 + 0.13 * sin(t * 1.7 + x * 54));
    }
  };
}

function courtyardScene(ctx, w, h, f) {
  const pool = rings(
    ctx,
    w,
    h,
    f,
    0.669,
    [0.19, 0.25, 0.31, 0.425, 0.478, 0.54, 0.597, 0.63, 0.77, 0.85]
  );
  const petals = particles(41, (i) => [
    i % 2,
    Math.random(),
    random(0, TAU),
    random(0.045, 0.087),
    random(0.5, 1.5),
  ]);
  return (t) => {
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of [
      [0.39, 0.667],
      [0.605, 0.667],
      [1, 0.814],
      [1, 1],
      [0, 1],
      [0, 0.814],
    ])
      ctx.lineTo(f.x(x), f.y(y));
    ctx.clip();
    pool(t);
    for (let i = 0; i < 9; i++) {
      const u = mod(0.25 * t + i * 0.61, 1),
        x = f.x(0.5 + 0.287 * sin(i * 8.46)),
        y = f.y(0.753 + 0.224 * ((i * 0.272) % 1));
      ctx.strokeStyle = '#fde6c0';
      ctx.lineWidth = 1;
      for (let j = 0; j < 2; j++) {
        const s = u - j * 0.16;
        if (s < 0) continue;
        ctx.globalAlpha = 0.38 * (1 - u);
        ctx.beginPath();
        ctx.ellipse(x, y, h * 0.089 * s, h * 0.016 * s, 0, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
    for (const [x, y] of [
      [0.073, 0.374],
      [0.188, 0.455],
      [0.424, 0.55],
      [0.598, 0.55],
      [0.763, 0.48],
      [0.85, 0.442],
    ]) {
      glow(ctx, f.x(x), f.y(y), h * 0.076, '#ffa042', 0.27 + 0.11 * sin(t * 3 + x * 72));
    }
    for (const [side, p, a, v, r] of petals) {
      const u = mod(p + v * t, 1),
        x = w * (side + (side ? -1 : 1) * (0.35 * u + 0.09 * sin(a + t * 0.71) + 0.14 * sin(a)));
      ctx.globalAlpha = 0.7 * sin(u * Math.PI);
      ctx.fillStyle = side ? '#ff8eac' : '#f8aec3';
      ctx.beginPath();
      ctx.ellipse(x, h * (1.17 * u - 0.1), r * 3.6, r * (1.3 + cos(t * 3 + a)), a + 1.6 * t, 0, TAU);
      ctx.fill();
    }
  };
}

function lavenderScene(ctx, w, h, f) {
  const stems = particles(min(w * 0.13, 145), () => [
    random(0, w),
    random(0.052, 0.182) * h,
    random(0, TAU),
  ]);
  const butterflies = particles(15, () => [
    random(0, w),
    random(0.58, 0.93) * h,
    random(0.48, 1.2),
    random(0, TAU),
  ]);
  return (t) => {
    glow(ctx, f.x(0.075), f.y(0.48), 0.31 * h, '#ff8e37', 0.27 + 0.05 * sin(0.59 * t));
    for (const [x, l, p] of stems) {
      const dx = l * (0.27 * sin(p) + 0.13 * sin(1.7 * t - x * 0.007) + 0.068 * cos(t * 2.7 + p)),
        y = h - l;
      ctx.strokeStyle = '#283027a8';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.quadraticCurveTo(x + 0.32 * dx, h - 0.55 * l, x + dx, y);
      ctx.stroke();
      ctx.fillStyle = p > 4 ? '#966399cb' : '#543c75db';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.ellipse(
          x + dx * (1 + 0.054 * i) + ((i % 2) - 0.5) * 3,
          y - 0.041 * l * i,
          1.6,
          3,
          -0.48 + dx / l + (i % 2),
          0,
          TAU
        );
        ctx.fill();
      }
    }
    for (const [x, y, s, p] of butterflies) {
      const u = t * s + p,
        px = mod(x + 53 * sin(0.56 * u) + t * s * 12, w),
        py = y + 21 * sin(0.83 * u) + 7 * sin(2.84 * u);
      const r = h * 0.008 * s,
        beat = 0.24 + 0.76 * abs(cos(16 * u));
      ctx.fillStyle = p > 4 ? '#ffb45cde' : '#fff0d6df';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(
          px + side * 0.48 * r * beat,
          py,
          r * beat * 0.54,
          r * 0.85,
          0.35 * side * beat + 0.39 * sin(u),
          0,
          TAU
        );
        ctx.fill();
      }
      circle(ctx, px, py + 0.32 * r, r * 0.18, '#43283d');
    }
  };
}
