/* Extra effects for the third collection. Positions are normalized against
   the source photograph so lamps, tracks and shorelines stay registered. */
function driftingFog(ctx, w, h, y, tint = '#b4cfe6', depth = 0.2) {
  const bank = particles(26, () => [
    random(0, w),
    random(-depth, depth),
    random(0, TAU),
    random(0.5, 1.3),
  ]);
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (const [x, dy, p, z] of bank) {
      const radius = h * 0.22 * z;
      ctx.save();
      ctx.translate(
        mod(x + t * 11 * z + radius, w + 2 * radius) - radius,
        y + dy * h + h * 0.018 * sin(p + t * 0.38)
      );
      ctx.scale(1, 0.125 + 0.056 * sin(p));
      glow(ctx, 0, 0, radius, tint, 0.082 + 0.05 * sin(0.54 * t + p));
      ctx.restore();
    }
  };
}
function traces(ctx, f, lines, tint = '#ffe0b0', period = 16) {
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (const [i, [start, end]] of lines.entries()) {
      const u = mod(t / period + i * 0.32, 1);
      const x = f.x(start[0] + (end[0] - start[0]) * u),
        y = f.y(start[1] + (end[1] - start[1]) * u);
      const strength = sin(Math.PI * u);
      glow(ctx, x, y, 10, tint, 0.63 * strength);
      ctx.globalAlpha = strength;
      circle(ctx, x, y, 1.38, tint);
      ctx.globalAlpha = 1;
    }
  };
}
function winterPort(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.06, 0.705],
        [0.49, 0.55],
        [1, 0.55],
        [1, 1],
        [0.12, 1],
      ],
      rings(ctx, w, h, f, 0.565, [0.115, 0.159, 0.219, 0.306])
    ),
    snowfall(ctx, w, h, min(w * 0.27, 240)),
    vapor(ctx, f, 0.09, 0.416, 0.14),
    lightPool(ctx, f, 0.12, 0.485, 0.114)
  );
}
function lanternAlley(ctx, w, h, f) {
  return layers(
    ctx,
    rainScene(ctx, w, h, f),
    lightPool(ctx, f, 0.111, 0.266, 0.21, '#ff401e', 0.51, 2),
    vapor(ctx, f, 0.19, 0.484),
    overWater(
      ctx,
      f,
      [
        [0.49, 0.54],
        [0.71, 0.54],
        [0.81, 1],
        [0.32, 1],
      ],
      shallowRings(ctx, w, h, 0.58, 1, 29, '#ffc4df'),
      rings(ctx, w, h, f, 0.608, [0.49, 0.66])
    ),
    windblown(ctx, w, h, ['#f6b6cd', '#ebb4c9', '#fbded6'], 21, 0.87, 0.61)
  );
}
function starDome(ctx, w, h, f) {
  const opening = [
    [0.345, 0],
    [0.737, 0],
    [0.814, 0.61],
    [0.304, 0.62],
  ];
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      opening,
      stars(ctx, w, h, 0.54, 188),
      traces(
        ctx,
        f,
        [
          [
            [0.31, 0.45],
            [0.8, 0.066],
          ],
          [
            [0.67, 0.02],
            [0.322, 0.32],
          ],
        ],
        '#a2cfff',
        32
      )
    ),
    lightPool(ctx, f, 0.181, 0.552, 0.126),
    vapor(ctx, f, 0.212, 0.625, 0.102),
    driftingFog(ctx, w, h, f.y(0.548), '#9db5d4', 0.061)
  );
}
function highlandMist(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0, 0.54],
        [0.411, 0.531],
        [1, 0.53],
        [1, 1],
        [0.537, 0.981],
        [0, 0.823],
      ],
      rings(ctx, w, h, f, 0.54, [0.164, 0.26]),
      shallowRings(ctx, w, h, 0.58, 1, 21)
    ),
    driftingFog(ctx, w, h, f.y(0.54), '#d0e3ff', 0.081),
    swallows(ctx, w, h, 7, 0.139, 0.81),
    lightPool(ctx, f, 0.169, 0.228, 0.076)
  );
}
function canalNight(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.425, 0.579],
        [0.84, 0.575],
        [0.86, 1],
        [0.04, 1],
      ],
      rings(ctx, w, h, f, 0.614, [0.164, 0.297, 0.366, 0.692, 0.764]),
      shallowRings(ctx, w, h, 0.72, 1, 14, '#ffd3ab')
    ),
    swallows(ctx, w, h, 8, 0.183, 0.64),
    lightPool(ctx, f, 0.132, 0.231, 0.154),
    lightPool(ctx, f, 0.221, 0.387, 0.125)
  );
}
function auroraLodge(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.166, 0],
        [0.811, 0],
        [0.985, 0.805],
        [0.053, 0.806],
      ],
      northernScene(ctx, w, h, f)
    ),
    lightPool(ctx, f, 0.907, 0.78, 0.139, '#ffbc68', 0.51, 4),
    vapor(ctx, f, 0.864, 0.813, 0.148)
  );
}
function teaValley(ctx, w, h, f) {
  return layers(
    ctx,
    driftingFog(ctx, w, h, f.y(0.375), '#b6dcca', 0.177),
    windblown(ctx, w, h, ['#6d9051', '#a8be5e', '#648547'], 23, 0.61, 0.29),
    fireflies(ctx, w, h, 43),
    lightPool(ctx, f, 0.94, 0.256, 0.139, '#ffa751', 0.33, 2)
  );
}
function vinylLoft(ctx, w, h, f) {
  return layers(
    ctx,
    lightPool(ctx, f, 0.261, 0.4, 0.11),
    lightPool(ctx, f, 0.866, 0.444, 0.087, '#de75ff', 0.37, 2.4),
    vapor(ctx, f, 0.775, 0.717, 0.172),
    traces(
      ctx,
      f,
      [
        [
          [0.34, 0.249],
          [0.836, 0.131],
        ],
      ],
      '#ffc7f4',
      24
    ),
    (t) => {
      for (let i = 0; i < 2; i++) {
        const x = f.x(0.551 + i * 0.052),
          y = f.y(0.594);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.75 * sin(3.21 * t + i * 0.25) + 0.19 * sin(t * 12));
        ctx.strokeStyle = '#49231c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -f.rh * 0.025);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 18; i++) {
        const x = f.x(0.337 + i * 0.0066),
          y = f.y(0.449);
        const n = 2 + Math.floor((0.53 + 0.36 * sin(t * 4 + i * 0.52) + 0.1 * cos(t * 7 + i)) * 6);
        for (let j = 0; j < n; j++) {
          ctx.fillStyle = j > 5 ? '#ff7370dc' : '#ffe094bc';
          ctx.fillRect(x, y - f.rh * 0.004 * j, f.rw * 0.004, f.rh * 0.0026);
        }
      }
    }
  );
}
function capitalNight(ctx, w, h, f) {
  return layers(
    ctx,
    lightPool(ctx, f, 0.788, 0.232, 0.052, '#fb4538', 0.72, 3.8),
    traces(
      ctx,
      f,
      [
        [
          [0.83, 0.58],
          [0.59, 0.628],
        ],
        [
          [0.332, 0.574],
          [0.593, 0.579],
        ],
        [
          [0.76, 0.618],
          [1, 0.625],
        ],
        [
          [0.92, 0.76],
          [0.719, 0.63],
        ],
      ],
      '#ffbb74',
      8
    ),
    vapor(ctx, f, 0.079, 0.702, 0.181),
    snowfall(ctx, w, h, min(w * 0.14, 175))
  );
}
function movingWater(ctx, w, h, f, tint, top = 0.63) {
  const surf = particles(min(w * 0.57, 580), () => [
    Math.random(),
    Math.random(),
    random(0, TAU),
    random(0.4, 1.53),
  ]);
  return (t) => {
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, a, z] of surf) {
      const v = mod(y + t * 0.052, 1);
      const depth = v * v;
      const px = mod(w * x + z * 28 * sin(0.52 * t + a), w);
      const py = f.y(top + (1 - top) * depth) + depth * 6 * sin(t * 2 + a);
      ctx.fillStyle = tint;
      ctx.globalAlpha = 0.52 * pow(sin(Math.PI * v), 0.82) * pow(0.5 + 0.5 * cos(t * 2 * z + a), 3);
      ctx.beginPath();
      ctx.ellipse(px, py, (1.9 + depth * 22) * z, 0.44 + depth * 1.04, 0.032 * sin(t + a), 0, TAU);
      ctx.fill();
    }
  };
}
function duskPassage(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.236, 0.62],
        [1, 0.62],
        [1, 1],
        [0.42, 1],
      ],
      movingWater(ctx, w, h, f, '#ffcda0')
    ),
    lightPool(ctx, f, 0.109, 0.397, 0.106, '#ffae46', 0.55, 3.7),
    swallows(ctx, w, h, 5, 0.336, 1.1),
    lightPool(ctx, f, 0.802, 0.594, 0.137, '#ffa869', 0.28, 0.6)
  );
}
function quartzCavern(ctx, w, h, f) {
  const crystals = [
    [0.091, 0.215],
    [0.089, 0.633],
    [0.237, 0.642],
    [0.348, 0.177],
    [0.873, 0.056],
    [0.945, 0.492],
    [0.803, 0.639],
  ];
  return layers(
    ctx,
    ...crystals.map(([x, y], i) =>
      lightPool(ctx, f, x, y, 0.164, i % 2 ? '#b18fff' : '#c96dff', 0.55, 0.65 + i * 0.23)
    ),
    overWater(
      ctx,
      f,
      [
        [0, 0.7],
        [0.55, 0.663],
        [1, 0.688],
        [1, 1],
        [0, 1],
      ],
      movingWater(ctx, w, h, f, '#c798ff', 0.68),
      shallowRings(ctx, w, h, 0.67, 1, 22, '#bbabfa')
    ),
    (t) => {
      for (let i = 0; i < 17; i++) {
        const k = mod(i * 1.752 + t * 0.29, 1),
          y = f.y(0.02 + 0.65 * k * k);
        ctx.globalAlpha = 0.43 * sin(Math.PI * k);
        ctx.fillStyle = '#bae4f6';
        ctx.fillRect(f.x(0.332 + 0.343 * mod(0.173 * i, 1)), y, 1, 1 + 7 * k);
      }
    }
  );
}
function desertSun(ctx, w, h, f) {
  const grains = particles(min(w * 0.53, 512), () => [
    Math.random(),
    random(0.69, 1),
    random(0.27, 1.51),
    random(0, TAU),
  ]);
  return layers(
    ctx,
    swallows(ctx, w, h, 9, 0.25, 0.58),
    driftingFog(ctx, w, h, f.y(0.723), '#ffc591', 0.083),
    (t) => {
      for (const [x, y, v, p] of grains) {
        ctx.globalAlpha = 0.31 * (0.5 + 0.5 * sin(p + 2.55 * t));
        const px = mod(x * w + t * v * 134, w),
          py = h * y - 23 * sin(p + px * 0.008 + t) * v;
        ctx.fillStyle = '#ffcb74';
        ctx.fillRect(px, py, v * 3.1, v);
      }
    }
  );
}
function bayouScene(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.16, 0.586],
        [0.897, 0.586],
        [0.856, 1],
        [0.083, 1],
      ],
      rings(ctx, w, h, f, 0.59, [0.17, 0.23]),
      shallowRings(ctx, w, h, 0.61, 0.97, 14, '#abffde')
    ),
    driftingFog(ctx, w, h, f.y(0.576), '#8edbd7', 0.057),
    fireflies(ctx, w, h, 88),
    lightPool(ctx, f, 0.874, 0.352, 0.117, '#7beeff', 0.28, 0.65)
  );
}
function riadScene(ctx, w, h, f) {
  const droplets = particles(64, () => [Math.random(), random(0, TAU), random(0.53, 1.19)]);
  return layers(
    ctx,
    lightPool(ctx, f, 0.114, 0.843, 0.129),
    lightPool(ctx, f, 0.594, 0.126, 0.159),
    lightPool(ctx, f, 0.733, 0.354, 0.112),
    fireflies(ctx, w, h, 18),
    (t) => {
      for (const [p, a, z] of droplets) {
        const u = mod(p + t * 1.25, 1);
        ctx.globalAlpha = 0.53 * sin(Math.PI * u);
        circle(
          ctx,
          f.x(0.58 + 0.046 * z * u * cos(a)),
          f.y(0.688 - 0.279 * u * (1 - u) * z + 0.043 * sin(a) * u + 0.036 * u),
          1.25 * z,
          '#ffebc1'
        );
      }
      for (let i = 0; i < 15; i++) {
        const a = (i * TAU) / 15,
          dx = cos(a),
          dy = sin(a);
        if (dy < -0.15) continue;
        const u = mod(0.94 * t + 0.51 * i, 1);
        ctx.globalAlpha = 0.39 * (1 - u);
        ctx.strokeStyle = '#f6d8ae';
        ctx.beginPath();
        ctx.ellipse(f.x(0.58 + 0.125 * dx), f.y(0.829 + 0.048 * dy), 1 + 16 * u, 1 + 3 * u, 0, 0, TAU);
        ctx.stroke();
      }
    }
  );
}
function canyonScene(ctx, w, h, f) {
  return layers(
    ctx,
    stars(ctx, w, h, 0.296, 144),
    driftingFog(ctx, w, h, f.y(0.64), '#bd868b', 0.048),
    (t) => {
      for (let i = 0; i < 3; i++) {
        const u = mod(0.069 * t + i / 3, 1),
          v = u * u * u;
        const x = f.x(0.489 + 0.163 * sin(v * 4.4) * Math.min(1, 3 * v) + 0.02 * v);
        const y = f.y(0.752 + 0.25 * v);
        for (const dir of [-1, 1])
          glow(
            ctx,
            x + dir * (1 + v * 15),
            y,
            6 + 42 * v,
            '#ffb869',
            (0.54 + v * 0.45) * sin(Math.PI * u)
          );
      }
    }
  );
}
function canopyScene(ctx, w, h, f) {
  return layers(
    ctx,
    rainScene(ctx, w, h, f),
    driftingFog(ctx, w, h, f.y(0.382), '#97ebd4', 0.167),
    windblown(ctx, w, h, ['#598451', '#608450', '#adbb60'], 18, 1.25, 0.25),
    lightPool(ctx, f, 0.154, 0.289, 0.096),
    lightPool(ctx, f, 0.291, 0.35, 0.098),
    lightPool(ctx, f, 0.053, 0.62, 0.089)
  );
}
function steamStation(ctx, w, h, f) {
  const clouds = particles(41, () => [Math.random(), random(-0.015, 0.015), random(0.53, 1.2)]);
  return layers(
    ctx,
    (t) => {
      for (const [p, dx, z] of clouds) {
        const u = mod(p + t * 0.265, 1);
        glow(
          ctx,
          f.x(0.912 + dx - 0.09 * u * u + 0.013 * sin(9 * u + t)),
          f.y(0.335 - 0.52 * u),
          f.rh * (0.018 + 0.12 * u) * z,
          '#dfd4c2',
          0.13 * sin(Math.PI * u)
        );
      }
    },
    driftingFog(ctx, w, h, f.y(0.578), '#ccc4aa', 0.063),
    lightPool(ctx, f, 0.953, 0.471, 0.173, '#ffb447', 0.44, 2.1),
    lightPool(ctx, f, 0.345, 0.216, 0.127),
    lightPool(ctx, f, 0.104, 0.211, 0.126)
  );
}
function capsuleScene(ctx, w, h, f) {
  const asteroids = particles(44, (i) => ({
    x: Math.random(),
    y: random(0.09, 0.729),
    s: random(0.03, 1),
    phase: i * 2.39,
    profile: particles(9, () => random(0.62, 1.15)),
  }));
  const dome = [
    [0.08, 0.044],
    [0.846, 0.044],
    [0.946, 0.22],
    [0.894, 0.68],
    [0.74, 0.784],
    [0.219, 0.79],
    [0.063, 0.587],
    [0.025, 0.235],
  ];
  const debris = (t) => {
    for (const a of asteroids) {
      const x = mod(a.x * w + a.s * 20 * t, w + 40) - 20,
        y = f.y(a.y) + 13 * sin(t * 0.23 + a.phase);
      const r = 1 + 9 * a.s * a.s;
      const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, '#2b1c21');
      g.addColorStop(0.64, '#20171b');
      g.addColorStop(1, '#e6965c');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      a.profile.forEach((v, i) => {
        const angle = (i * TAU) / 9 + a.phase + t * 0.29;
        ctx.lineTo(x + r * v * cos(angle), y + r * 0.78 * v * sin(angle));
      });
      ctx.closePath();
      ctx.fill();
    }
  };
  return layers(
    ctx,
    overWater(ctx, f, dome, stars(ctx, w, h, 0.272, 128), debris),
    lightPool(ctx, f, 0.952, 0.849, 0.076, '#ffa647', 0.38, 4.76),
    lightPool(ctx, f, 0.058, 0.787, 0.086, '#ff9b53', 0.26, 3.2)
  );
}
function purplePath(ctx, w, h, f) {
  return layers(
    ctx,
    windblown(ctx, w, h, ['#e9bfff', '#9879e5', '#f8c7fb', '#b38bdf'], 62, 0.67, 0.64),
    fireflies(ctx, w, h, 27),
    lightPool(ctx, f, 0.158, 0.792, 0.14),
    lightPool(ctx, f, 0.557, 0.631, 0.078)
  );
}
function fjordScene(ctx, w, h, f) {
  return layers(
    ctx,
    overWater(
      ctx,
      f,
      [
        [0.126, 0.518],
        [0.634, 0.518],
        [1, 0.647],
        [1, 1],
        [0.202, 1],
      ],
      movingWater(ctx, w, h, f, '#a5e5f9', 0.519),
      rings(ctx, w, h, f, 0.57, [0.071, 0.663, 0.733, 0.784, 0.872, 0.955])
    ),
    snowfall(ctx, w, h, min(194, w * 0.18)),
    lightPool(ctx, f, 0.093, 0.423, 0.127),
    lightPool(ctx, f, 0.861, 0.434, 0.084),
    driftingFog(ctx, w, h, f.y(0.515), '#b5cbeb', 0.043)
  );
}
