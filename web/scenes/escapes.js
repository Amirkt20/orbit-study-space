/* An effect is allocated once per resize and draws in its own coordinate space. */
function layers(ctx, ...effects) {
  return (seconds) => {
    for (const paint of effects) {
      ctx.save();
      paint(seconds);
      ctx.restore();
    }
  };
}
function lightPool(ctx, f, x, y, r, color = '#ffb54b', alpha = 0.29, tempo = 1.6) {
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    glow(
      ctx,
      f.x(x),
      f.y(y),
      f.rh * r,
      color,
      alpha * (0.8 + 0.16 * sin(t * tempo + 5 * x) + 0.07 * sin(2.31 * t * tempo))
    );
  };
}
function vapor(ctx, f, x, y, rise = 0.16) {
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 22; i++) {
      const u = mod(t * 0.235 + i / 22, 1),
        p = u * 8 - t * 1.35;
      glow(
        ctx,
        f.x(x + u * (0.011 * sin(p) + 0.003 * cos(2 * p))),
        f.y(y - u * rise),
        f.rh * (0.008 + 0.024 * u),
        '#ffefe1',
        0.105 * (1 - u) * min(1, u * 7)
      );
    }
  };
}
function windblown(ctx, w, h, colors, count = 36, speed = 1, shape = 0.44) {
  const leaves = particles(count, (i) => [
    Math.random(),
    Math.random(),
    random(0.45, 1.3),
    random(0, TAU),
    colors[i % colors.length],
  ]);
  return (seconds) => {
    const t = seconds * speed;
    for (const [x, y, z, p, color] of leaves) {
      const u = mod(y + t * (0.034 + 0.043 * z), 1),
        wave = p + t * 1.36;
      const px = mod(w * x + t * (21 * z) + h * 0.05 * sin(wave * 0.8), w + 30) - 15;
      const py = (h + 50) * u + z * 13 * cos(wave) - 25;
      const r = z * min(8, h * 0.009);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.72 * sin(wave) + p + t * 0.35);
      ctx.scale(r, r * shape * (0.25 + 0.75 * abs(cos(p + 2.6 * t))));
      ctx.globalAlpha = 0.38 + 0.31 * z;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-1, 0);
      ctx.bezierCurveTo(-0.5, -1.15, 0.42, -1.64, 1, 0.04);
      ctx.bezierCurveTo(0.26, 0.64, -0.42, 1.67, -1, 0);
      ctx.fill();
      ctx.restore();
    }
  };
}
function shallowRings(ctx, w, h, y0 = 0.05, y1 = 0.95, amount = 13, tint = '#b6eeff') {
  const drops = particles(amount, () => [
    random(0, w),
    random(y0, y1) * h,
    Math.random(),
    random(0.28, 0.61),
  ]);
  return (t) => {
    ctx.strokeStyle = tint;
    for (const [x, y, p, v] of drops) {
      const u = mod(t * v + p, 1);
      for (let j = 0; j < 3; j++) {
        const d = u - 0.15 * j;
        if (d <= 0) continue;
        ctx.globalAlpha = 0.26 * (1 - u);
        ctx.lineWidth = 0.9;
        const r = sqrt(d) * (22 + 39 * v);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (y0 > 0.5 ? 0.16 : 0.86), 0, 0, TAU);
        ctx.stroke();
      }
    }
  };
}
function overWater(ctx, frame, contour, ...effects) {
  const paint = layers(ctx, ...effects);
  return (t) => {
    ctx.beginPath();
    for (const [x, y] of contour) ctx.lineTo(frame.x(x), frame.y(y));
    ctx.closePath();
    ctx.clip();
    paint(t);
  };
}
function jazzRoomScene(ctx, w, h, f) {
  const drizzle = rainScene(ctx, w, h, f);
  return layers(
    ctx,
    (t) => {
      ctx.beginPath();
      ctx.rect(f.x(0.357), f.y(0), f.rw * 0.66, f.rh * 0.696);
      ctx.clip();
      drizzle(t);
      const x = f.x(0.34 + mod(0.023 * t, 0.75));
      glow(ctx, x, f.y(0.131), 8, '#ffb7bf', 0.4 + 0.3 * sin(6 * t));
      circle(ctx, x, f.y(0.131), 1.2, '#ffd7bc');
    },
    vapor(ctx, f, 0.835, 0.754),
    lightPool(ctx, f, 0.255, 0.18, 0.21),
    lightPool(ctx, f, 0.952, 0.85, 0.115, '#ffa33a', 0.51, 6)
  );
}
function concertScene(ctx, w, h, f) {
  const dust = particles(min(w * 0.23, 195), () => [
    Math.random(),
    Math.random(),
    random(0.4, 1.6),
    random(0, TAU),
  ]);
  return layers(
    ctx,
    (t) => {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const x = f.x(-0.03),
          y = f.y(0.06),
          end = f.x(0.5 + 0.08 * sin(0.24 * t + i * 0.33) + 0.025 * i);
        const shaft = ctx.createLinearGradient(x, y, end, f.y(0.95));
        shaft.addColorStop(0, '#ffbb6c21');
        shaft.addColorStop(1, '#ffb47b00');
        ctx.fillStyle = shaft;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(end, f.y(0.98));
        ctx.lineTo(end - f.rw * (0.14 + 0.024 * i), f.y(0.97));
        ctx.closePath();
        ctx.fill();
      }
      for (const [x, y, z, p] of dust) {
        const u = mod(y - 0.014 * z * t, 1);
        ctx.globalAlpha = (0.28 + 0.22 * cos(p + 1.3 * t)) * sin(Math.PI * u);
        circle(ctx, mod(x * w + 16 * cos(p + t * 0.71) + t * z * 4, w), u * h, z, '#ffd08f');
      }
    },
    lightPool(ctx, f, 0.42, 0.865, 0.39, '#ffb266', 0.24, 0.79),
    lightPool(ctx, f, 0.837, 0.38, 0.09)
  );
}
function amsterdamScene(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.492, 0.596],
        [0.61, 0.6],
        [1, 0.763],
        [1, 1],
        [0.3, 1],
        [0.327, 0.784],
      ],
      rings(ctx, w, h, f, 0.62, [0.34, 0.413, 0.48, 0.75, 0.812, 0.938]),
      shallowRings(ctx, w, h, 0.64, 1, 16, '#ffe9bd')
    ),
    windblown(ctx, w, h, ['#c97518', '#ffce6a', '#b35322'], 28, 0.72),
    lightPool(ctx, f, 0.076, 0.256, 0.1),
    lightPool(ctx, f, 0.81, 0.47, 0.12)
  );
}

/* Articulated koi. All markings, fins and tails follow the same swimming spine. */
function pondScene(ctx, w, h, f) {
  const fish = particles(w < 600 ? 6 : 9, (i) => [
    i * 2.39,
    0.108 + 0.034 * i,
    (i % 2 ? -1 : 1) * (0.069 + i * 0.006),
    min(h, w) * (0.044 + 0.012 * (i % 4)),
    i % 3,
  ]);
  const waves = shallowRings(ctx, w, h, 0.065, 0.933, 10, '#a4e0ca');
  function carp(t, p, size, kind) {
    const stroke = t * 3.21 + p;
    // The muscle wave grows from the head towards the caudal fin.
    const spine = (u) => u * u * 0.22 * sin(stroke - 4.1 * u);
    const fin = (x, y, len, breadth, angle, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, len, breadth, angle, 0, TAU);
      ctx.fill();
    };
    ctx.scale(size, size);
    ctx.translate(0.42, 0);
    for (const side of [-1, 1]) {
      fin(
        -0.315,
        side * 0.132 + spine(0.31),
        0.125,
        0.059,
        -side * (0.57 + 0.17 * sin(stroke)),
        '#eedfc78f'
      );
      fin(-0.635, side * 0.067 + spine(0.64), 0.077, 0.026, -side * 0.47, '#ffa857bd');
      fin(
        -1.04,
        spine(1) + side * 0.044,
        0.155,
        0.05,
        -side * 0.42 - 0.54 * cos(stroke - 4.1),
        '#f7d097ac'
      );
    }
    const body = ctx.createLinearGradient(-1, 0, 0.03, 0);
    body.addColorStop(0, '#e1aa6c9c');
    body.addColorStop(0.7, kind === 1 ? '#e78221' : '#f3e7d2');
    body.addColorStop(1, kind === 1 ? '#ffe89a' : '#eed6b1');
    ctx.fillStyle = body;
    ctx.beginPath();
    for (const side of [-1, 1])
      for (let i = 0; i <= 26; i++) {
        const u = (side === 1 ? 26 - i : i) / 26;
        const radius = 0.145 * sqrt(sin(Math.PI * pow(u, 0.63))) * (1 - 0.66 * u) + 0.014 * u;
        ctx.lineTo(-u, spine(u) + side * radius);
      }
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    for (let j = 0; j < 5; j++) {
      const u = 0.1 + j * 0.152;
      fin(
        -u,
        spine(u) + 0.049 * cos(j * 4 + p),
        j % 2 ? 0.13 : 0.078,
        0.072,
        0.44 * sin(p + j),
        kind === 2 && j % 2 ? '#312d2f' : kind === 1 ? '#ffbf3b' : '#df4716'
      );
    }
    for (const side of [-1, 1]) circle(ctx, -0.124, side * 0.09, 0.016, '#182326');
    fin(-0.27, -0.031, 0.16, 0.012, 0.06, '#fff7cc81');
  }
  return layers(
    ctx,
    (t) => {
      for (const [p, rad, v, size, kind] of fish) {
        const a = p + t * v,
          b = a * 1.56 + p;
        const x = w * (0.5 + rad * cos(a)),
          y = h * (0.5 + 0.81 * rad * sin(b));
        const angle = Math.atan2(h * 1.264 * v * cos(b), -w * v * sin(a));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.globalAlpha = 0.9;
        carp(t, p, size, kind);
        ctx.restore();
      }
    },
    waves
  );
}
function bambooScene(ctx, w, h, f) {
  return layers(
    ctx,
    windblown(ctx, w, h, ['#758f44', '#508065', '#86a860'], 26, 0.68, 0.19),
    fireflies(ctx, w, h, 34),
    lightPool(ctx, f, 0.847, 0.509, 0.2, '#ffb35a', 0.43, 3.8)
  );
}
function lagoonScene(ctx, w, h, f) {
  const sparks = particles(390, () => [Math.random(), random(0, 1), random(0.4, 2), random(0, TAU)]);
  return layers(ctx, stars(ctx, w, h, 0.44, 92), rings(ctx, w, h, f, 0.57, [0.097, 0.183]), (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (const [x, p, r, a] of sparks) {
      const u = mod(t * 0.17 + p, 1),
        v = x + 0.01 * u;
      const y = 1 - 0.33 * v + 0.014 * sin(19 * v + t) + 0.008 * cos(46 * v - t * 1.6) + 0.13 * (u - 1);
      const l = pow(sin(Math.PI * u), 1.6) * (0.62 + 0.37 * cos(a + t * 3));
      const px = f.x(v),
        py = f.y(y);
      if (r > 1.5) glow(ctx, px, py, 6 * r, '#00f5ff', 0.3 * l);
      ctx.globalAlpha = l;
      circle(ctx, px, py, r, '#60fff5');
    }
  });
}
function swallows(ctx, w, h, count, altitude, size = 1) {
  const flock = particles(count, (i) => [
    i * 1.6,
    random(0.5, 1.3),
    random(-0.09, 0.09),
    random(0.8, 1.2),
  ]);
  return (t) => {
    for (const [p, z, offset, v] of flock) {
      const x = mod(w * (0.067 * t - 0.013 * p), 1.4 * w) - 0.16 * w;
      const y = h * (altitude + offset + 0.042 * sin(0.74 * t + p) + 0.053 * cos(0.57 * t));
      ctx.save();
      ctx.translate(x, y);
      const scale = (3.1 + h * 0.005) * size * z;
      ctx.scale(scale, scale);
      ctx.rotate(0.18 * cos(0.74 * t + p));
      const wing = 0.72 * sin(t * 9 * v + p) * (0.6 + 0.4 * sin(t * 1.4 + p));
      ctx.fillStyle = '#16122ede';
      ctx.beginPath();
      ctx.moveTo(-1, -wing);
      ctx.quadraticCurveTo(-0.52, -wing - 0.36, 0, -0.045);
      ctx.quadraticCurveTo(0.56, -wing - 0.38, 1, -wing);
      ctx.quadraticCurveTo(0.63, -wing - 0.14, 0, 0.2);
      ctx.quadraticCurveTo(-0.56, -wing - 0.14, -1, -wing);
      ctx.fill();
      ctx.restore();
    }
  };
}
function yazdScene(ctx, w, h, f) {
  return layers(
    ctx,
    swallows(ctx, w, h, 14, 0.224),
    lightPool(ctx, f, 0.176, 0.864, 0.08),
    lightPool(ctx, f, 0.518, 0.823, 0.096),
    lightPool(ctx, f, 0.83, 0.914, 0.085)
  );
}
function embers(ctx, f, x, y, rise, amount, spread) {
  const flecks = particles(amount, () => [
    Math.random(),
    random(0.39, 1),
    random(-1, 1),
    random(0.29, 0.64),
  ]);
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (const [p, z, dx, v] of flecks) {
      const u = mod(t * v + p, 1),
        alpha = sin(u * Math.PI);
      const sx = f.x(x + spread * (dx * (0.4 + u) + 0.14 * sin(t * 3 + 12 * p) + u * 0.48)),
        sy = f.y(y - rise * z * (1 - pow(1 - u, 1.7)));
      glow(ctx, sx, sy, 7 * z, '#ff6921', 0.47 * alpha);
      ctx.globalAlpha = 0.88 * alpha;
      circle(ctx, sx, sy, 1.57 * z, '#ffca57');
    }
  };
}
function pinesScene(ctx, w, h, f) {
  return layers(
    ctx,
    stars(ctx, w, h, 0.35, 102),
    embers(ctx, f, 0.232, 0.717, 0.223, 34, 0.04),
    lightPool(ctx, f, 0.233, 0.691, 0.19, '#ff6c24', 0.49, 8),
    lightPool(ctx, f, 0.854, 0.614, 0.143, '#ffb645', 0.46, 3.1)
  );
}
function lunaScene(ctx, w, h, f) {
  const moons = [
    [0.91, 0.083, 0.045],
    [2.52, 0.115, 0.016],
    [4.92, 0.057, 0.024],
  ];
  return layers(
    ctx,
    stars(ctx, w, h, 0.6, 176),
    (t) => {
      for (const [p, v, size] of moons) {
        const a = p + v * t,
          x = f.x(0.862 - 0.68 * cos(a)),
          y = f.y(0.24 + 0.44 * cos(a) + 0.082 * sin(a)),
          r = size * f.rh * (1 + 0.29 * sin(a));
        if (x - r > w || x + r < 0 || (cos(a) < 0.16 && sin(a) < 0)) continue;
        const g = ctx.createRadialGradient(
          x - 0.86 * r,
          y + 0.44 * r,
          0,
          x - 0.86 * r,
          y + 0.44 * r,
          1.87 * r
        );
        ['#f9d5a4', '#817469', '#292934', '#0d0e19', '#060913'].forEach((c, i) =>
          g.addColorStop(i / 4, c)
        );
        circle(ctx, x, y, r, g);
      }
    },
    lightPool(ctx, f, 0.012, 0.669, 0.29, '#ffe2c4', 0.24, 0.49)
  );
}
function alpineScene(ctx, w, h, f) {
  const snow = snowfall(ctx, w, h, min(255, w * 0.22));
  return layers(
    ctx,
    (t) => {
      const support = (x) => f.y(0.246 + 0.177 * x + 0.04 * sin(Math.PI * x));
      ctx.strokeStyle = '#18273ec4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 101; i++) ctx.lineTo(f.x(i / 100), support(i / 100));
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const u = mod(i * 0.28 + t * 0.018, 1.12) - 0.06;
        const scale = f.rh * 0.0013 * (1.12 - 0.43 * u);
        ctx.save();
        ctx.translate(f.x(u), support(u));
        ctx.scale(scale, scale);
        ctx.rotate(0.044 * sin(t * 1.4 + i));
        ctx.strokeStyle = '#15233b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, -0.4);
        ctx.lineTo(3, 0.5);
        ctx.lineTo(0, 12);
        ctx.stroke();
        ctx.fillStyle = '#16233a';
        ctx.beginPath();
        ctx.roundRect(-13, 10, 26, 20, 5);
        ctx.fill();
        ctx.fillStyle = '#a44631';
        ctx.fillRect(-12, 23, 24, 4);
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = j === 2 ? '#f9bb7b' : '#9d8890';
          ctx.fillRect(j * 7 - 10, 13, 6, 8);
        }
        ctx.restore();
      }
    },
    snow,
    lightPool(ctx, f, 0.864, 0.672, 0.15),
    vapor(ctx, f, 0.973, 0.412, 0.18)
  );
}
function glassDrops(ctx, w, h, f, bounds) {
  const drops = particles(min(w * 0.23, 290), () => [
    random(0, w),
    random(0, h),
    random(0.43, 1.43),
    random(0, TAU),
  ]);
  return overWater(ctx, f, bounds, (t) => {
    ctx.lineCap = 'round';
    for (const [x, y, z, p] of drops) {
      const v = 1.6 * z * z * (0.86 + 0.84 * sin(t * 1.3 + p));
      const py = mod(y + z * z * (t * 31 - 22 * cos(t * 1.3 + p)), h),
        px = x + 1.52 * sin(py * 0.035 + p);
      ctx.strokeStyle = '#d2eaff44';
      ctx.lineWidth = z;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 0.34, py - 2 - 4 * v);
      ctx.stroke();
      circle(ctx, px, py, z, '#dceaff85');
    }
  });
}
function dinerScene(ctx, w, h, f) {
  return layers(
    ctx,
    glassDrops(ctx, w, h, f, [
      [0.42, 0.25],
      [0.64, 0],
      [1, 0],
      [1, 0.64],
      [0.42, 0.442],
    ]),
    (t) => {
      for (const direction of [1, -1]) {
        const u = mod(t * 0.162 + (direction > 0 ? 0 : 0.32), 1);
        const d = direction > 0 ? u : 1 - u;
        const x = f.x(0.56 + 0.48 * d * d),
          y = f.y(0.39 + 0.079 * d);
        const c = direction === 1 ? '#ffdab6' : '#ff1633';
        for (const side of [-1, 1]) {
          const cx = x + side * (1 + d * 7);
          glow(ctx, cx, y, 4 + 20 * d, c, 0.74 * sin(u * Math.PI));
          glow(ctx, cx, y + f.rh * 0.073, 7 + d * 18, c, 0.28 * sin(u * Math.PI));
        }
      }
    },
    vapor(ctx, f, 0.79, 0.702, 0.183),
    lightPool(ctx, f, 0.329, 0.247, 0.102, '#fe2351', 0.32, 4)
  );
}
function volcanoScene(ctx, w, h, f) {
  const path = [
    [0.15, 0.22],
    [0.243, 0.308],
    [0.33, 0.364],
    [0.218, 0.398],
    [0.32, 0.456],
    [0.29, 0.49],
    [0.119, 0.56],
    [0.124, 0.594],
    [0.045, 0.64],
    [0.021, 0.705],
    [0.053, 0.77],
    [0.19, 0.84],
    [0.284, 0.891],
    [0.267, 0.994],
  ];
  const flecks = particles(95, () => [Math.random(), random(-0.006, 0.006), random(0, TAU)]);
  return layers(
    ctx,
    (t) => {
      ctx.globalCompositeOperation = 'screen';
      for (const [p, j, a] of flecks) {
        const u = mod(0.035 * t + p, 1) * (path.length - 1),
          k = Math.floor(u),
          s = u - k;
        const [x, y] = path[k],
          [xx, yy] = path[k + 1];
        glow(
          ctx,
          f.x(x + s * (xx - x) + j),
          f.y(y + s * (yy - y) + j),
          f.rh * (0.004 + 0.0009 * u),
          '#ff6516',
          0.37 + 0.24 * sin(a + t * 2)
        );
      }
    },
    embers(ctx, f, 0.147, 0.226, 0.223, 73, 0.082),
    lightPool(ctx, f, 0.157, 0.176, 0.23, '#ff470c', 0.48, 3.8)
  );
}
function orchardScene(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.16, 0.41],
        [0.76, 0.42],
        [0.79, 0.65],
        [0.54, 0.766],
        [0.26, 0.66],
      ],
      rings(ctx, w, h, f, 0.417, [0.698, 0.714, 0.777])
    ),
    windblown(ctx, w, h, ['#9e9947', '#607132', '#b8a83d'], 18, 0.64),
    lightPool(ctx, f, 0.128, 0.288, 0.139),
    lightPool(ctx, f, 0.701, 0.155, 0.133, '#ffecbf', 0.22, 0.58)
  );
}
function templeScene(ctx, w, h, f) {
  const clouds = particles(21, () => [
    random(0.35, 0.8),
    random(0.32, 0.85),
    random(0.07, 0.22),
    Math.random(),
  ]);
  return layers(
    ctx,
    (t) => {
      for (const [x, y, z, p] of clouds) {
        ctx.save();
        ctx.translate(f.x(x + 0.056 * sin(t * 0.17 + p * 6)), f.y(y + 0.013 * sin(t * 0.35 + p * 6)));
        ctx.scale(1, 0.17);
        glow(ctx, 0, 0, f.rw * z, '#b0def3', 0.095 + 0.05 * sin(t * 0.3 + p * 6));
        ctx.restore();
      }
    },
    windblown(ctx, w, h, ['#e93d1c', '#fd7f33', '#c0221b', '#952025'], 45, 0.91, 0.75),
    lightPool(ctx, f, 0.118, 0.389, 0.15),
    lightPool(ctx, f, 0.192, 0.421, 0.1)
  );
}
function reefScene(ctx, w, h, f) {
  const shoal = particles(29, () => [
    random(0, 0.29),
    random(-0.09, 0.09),
    random(0.55, 1.3),
    random(0, TAU),
  ]);
  const bubbles = particles(55, () => [
    Math.random(),
    Math.random(),
    random(0.42, 1.45),
    random(0, TAU),
  ]);
  return layers(ctx, (t) => {
    for (let i = 0; i < 6; i++) {
      const x = f.x(0.85 + i * 0.016),
        y = f.y(0),
        d = 0.046 * sin(t * 0.42 + i) + i * 0.065;
      const light = ctx.createLinearGradient(x, y, x - 0.25 * f.rw, f.y(0.91));
      light.addColorStop(0, '#a5fff981');
      light.addColorStop(1, '#52ddeb00');
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(f.x(0.26 + d), f.y(0.93));
      ctx.lineTo(f.x(0.4 + d), f.y(0.93));
      ctx.closePath();
      ctx.fill();
    }
    for (const [dx, dy, z, p] of shoal) {
      const u = mod(t * 0.053, 1.48) - dx;
      const x = w * u,
        y = h * (0.376 + 0.108 * sin(6.6 * u) + dy + 0.015 * cos(t * 1.6 + p));
      const size = (5 + h * 0.006) * z;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(0.31 * cos(u * 6.6));
      ctx.globalAlpha = 0.41 + 0.28 * z;
      ctx.fillStyle = '#061d31';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.79, 0.34, 0, 0, TAU);
      ctx.fill();
      const tail = -0.91 - 0.29 * cos(7 * t + p);
      ctx.beginPath();
      ctx.moveTo(-0.36, 0);
      ctx.lineTo(tail, -0.36);
      ctx.lineTo(tail + 0.09, 0);
      ctx.lineTo(tail, 0.38);
      ctx.fill();
      ctx.fillStyle = '#97cad580';
      ctx.fillRect(-0.14, -0.24, 0.19, 0.4);
      ctx.restore();
    }
    for (const [x, y, z, p] of bubbles) {
      const u = mod(y - 0.072 * t * z, 1),
        px = w * x + 10 * sin(t * 1.7 + p),
        r = (1.61 - u) * z * 2.35;
      ctx.globalAlpha = 0.53 * sin(Math.PI * u);
      ctx.strokeStyle = '#d2f6ff';
      ctx.lineWidth = 0.62;
      ctx.beginPath();
      ctx.arc(px, h * u, r, 0, TAU);
      ctx.stroke();
      circle(ctx, px - r * 0.4, h * u - r * 0.39, r * 0.27, '#edffff');
    }
  });
}
function savannaScene(ctx, w, h, f) {
  const field = particles(min(w * 0.63, 750), () => [
    random(-8, w),
    random(0.79, 1.04),
    Math.random(),
    random(0, TAU),
  ]);
  return layers(
    ctx,
    swallows(ctx, w, h, 17, 0.424, 0.72),
    lightPool(ctx, f, 0.118, 0.621, 0.27, '#ff7b32', 0.39, 0.51),
    (t) => {
      for (const [x, y, z, p] of field) {
        const len = h * (0.018 + z * 0.074),
          tip = len * (0.26 + 0.26 * sin(t * 2.4 - x * 0.016) + 0.12 * sin(p + t * 3));
        ctx.strokeStyle = z > 0.65 ? '#4a2818a8' : '#170e12ac';
        ctx.lineWidth = 1 + z * 0.58;
        ctx.beginPath();
        ctx.moveTo(x, y * h);
        ctx.quadraticCurveTo(x, y * h - len * 0.41, x + tip, h * y - len);
        ctx.stroke();
      }
    }
  );
}
function atriumScene(ctx, w, h, f) {
  return layers(
    ctx,
    glassDrops(ctx, w, h, f, [
      [0.221, 0],
      [0.94, 0],
      [0.82, 0.38],
      [0.649, 0.7],
      [0.39, 0.67],
    ]),
    overWater(
      ctx,
      f,
      [
        [0.32, 0.803],
        [0.672, 0.8],
        [0.63, 1],
        [0.316, 1],
      ],
      shallowRings(ctx, w, h, 0.799, 1, 13)
    ),
    lightPool(ctx, f, 0.163, 0.157, 0.165),
    fireflies(ctx, w, h, 18)
  );
}
function lighthouseScene(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0, 0.665],
        [0.566, 0.67],
        [0.83, 0.77],
        [0.586, 1],
        [0, 1],
      ],
      rings(ctx, w, h, f, 0.668, [])
    ),
    (t) => {
      const a = t * 0.66,
        x = f.x(0.833),
        y = f.y(0.225),
        v = cos(a),
        end = x + f.rw * v,
        dy = f.rh * (0.062 + 0.144 * sin(a));
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createLinearGradient(x, y, end, y + dy);
      g.addColorStop(0, '#ffe9b0a9');
      g.addColorStop(1, '#eef5ff00');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.72 * abs(v);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(end, y + dy - abs(v) * h * 0.126);
      ctx.lineTo(end, y + dy + abs(v) * h * 0.126);
      ctx.fill();
      glow(ctx, x, y, h * (0.12 + 0.05 * sin(a)), '#ffda88', 0.55 + 0.28 * sin(a));
    }
  );
}
function crossingScene(ctx, w, h, f) {
  return layers(
    ctx,
    (t) => {
      for (const i of [0, 1]) {
        const light = 0.5 + 0.46 * sin(3.2 * t + Math.PI * i),
          x = f.x(0.188),
          y = f.y(0.313 + 0.125 * i);
        circle(ctx, x, y, f.rh * 0.022, '#641319');
        glow(ctx, x, y, 0.073 * f.rh, '#ff1810', light);
        ctx.globalAlpha = light;
        circle(ctx, x, y, 0.014 * f.rh, '#ffb75a');
        ctx.globalAlpha = 1;
      }
      const u = mod(t * 0.061, 1);
      glow(
        ctx,
        f.x(0.294 + 0.023 * u),
        f.y(0.637 + 0.021 * u),
        8 + 45 * u,
        '#ffe1a3',
        0.62 * sin(Math.PI * u)
      );
    },
    windblown(ctx, w, h, ['#ffbdcc', '#ffd6df', '#f59ab6', '#fff0e4'], 57, 0.86, 0.61)
  );
}
function clocktowerScene(ctx, w, h, f) {
  const dust = fireflies(ctx, w, h, 32);
  return layers(
    ctx,
    (t) => {
      ctx.translate(f.x(0.5), f.y(0.486));
      const r = f.rh * 0.497;
      for (let i = 0; i < 60; i++) {
        ctx.rotate(TAU / 60);
        ctx.fillStyle = i % 5 ? '#efb75480' : '#ffc86bcd';
        ctx.fillRect(-0.8, r * 0.942, 1.6, r * (i % 5 ? 0.033 : 0.058));
      }
      const now = new Date(),
        s = now.getSeconds() + now.getMilliseconds() / 1000,
        m = now.getMinutes() + s / 60,
        hr = now.getHours() + m / 60;
      // Keep the middle of the dial free for the study timer.
      for (const [angle, len, weight] of [
        [hr / 12, 0.23, 0.016],
        [m / 60, 0.167, 0.01],
        [s / 60, 0.119, 0.006],
      ]) {
        ctx.save();
        ctx.rotate(TAU * angle);
        ctx.fillStyle = '#fff2bf';
        ctx.shadowColor = '#ef9714';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.971);
        ctx.lineTo(r * weight, -r * 0.897);
        ctx.lineTo(0, -r * (0.97 - len));
        ctx.lineTo(-r * weight, -r * 0.897);
        ctx.fill();
        ctx.restore();
      }
    },
    dust
  );
}
