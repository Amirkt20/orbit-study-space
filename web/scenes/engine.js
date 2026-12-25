/* Each scene is a factory of (context, viewport width, height, image mapping) => render(timeInSeconds). */
const TAU = Math.PI * 2;
const { sin, cos, min, max, sqrt, abs, pow } = Math;
const random = (a, b) => a + (b - a) * Math.random();
const particles = (amount, build) => Array.from({ length: Math.floor(amount) }, (_, i) => build(i));
const mod = (n, d) => ((n % d) + d) % d;
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function glow(ctx, x, y, size, color, alpha = 1) {
  if (alpha <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = g;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
  ctx.globalAlpha = 1;
}
function stars(ctx, w, h, top = 0.4, count = 120) {
  const specks = particles(count, () => [
    random(0, w),
    random(0, top * h),
    random(0.35, 1.3),
    random(0, 6),
    random(0.3, 1.2),
  ]);
  return (t) => {
    for (const [x, y, r, p, v] of specks) {
      const k = 0.48 + 0.45 * sin(t * v + p);
      ctx.globalAlpha = k;
      circle(ctx, x, y, r, '#eeebff');
      if (r > 1.16) glow(ctx, x, y, 6, '#adc4ff', 0.24 * k);
    }
    ctx.globalAlpha = 1;
    const u = mod(t, 26) / 1.9;
    if (u < 1) {
      let x = (0.79 - 0.19 * u) * w,
        y = (0.085 + 0.15 * u) * h;
      const grad = ctx.createLinearGradient(x, y, x + w * 0.093, y - h * 0.073);
      grad.addColorStop(0, '#fff');
      grad.addColorStop(1, '#e1eaff00');
      ctx.globalAlpha = 0.72 * sin(u * Math.PI);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.093, y - h * 0.073);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };
}
function rings(ctx, w, h, frame, cy, lights) {
  const ripples = particles(250, () => [
    Math.random(),
    random(0.01, 0.35),
    random(1, 10),
    random(0.3, 1.5),
    random(0, TAU),
  ]);
  return (t) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, len, s, a] of ripples) {
      const ly = cy + y,
        lx = x + 0.005 * sin(t * s + a),
        sy = frame.y(ly);
      if (sy > h || sy < 0 || (lx > 0.94 && ly < cy + 0.12)) continue;
      const onLamp = lights.some((k) => abs(k - lx) < 0.04);
      const opacity = pow(0.5 + 0.5 * sin(t * s + a), 3) * (onLamp ? 0.57 : 0.21);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = onLamp ? '#ffbf6a' : '#d7c9ff';
      ctx.beginPath();
      ctx.ellipse(
        frame.x(lx),
        sy,
        len * (0.5 + y * 3) * (0.9 + 0.15 * sin(t + a)),
        0.31 + 1.3 * y,
        0,
        0,
        TAU
      );
      ctx.fill();
    }
    ctx.restore();
  };
}
function fireflies(ctx, w, h, n = 60) {
  const motes = particles(n, () => [
    random(0, w),
    random(0.17, 0.95) * h,
    random(0.5, 2.1),
    random(0.17, 0.49),
    random(0, TAU),
  ]);
  return (t) => {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r, v, p] of motes) {
      const u = t * v + p,
        px = x + 28 * sin(u) + 16 * cos(0.61 * u + p),
        py = y + 23 * cos(u * 1.17);
      const opacity = pow(0.5 + 0.5 * cos(u * 2.35 + p), 2);
      glow(ctx, px, py, 6 * r, '#ffc251', 0.48 * opacity);
      ctx.globalAlpha = opacity * 0.93;
      circle(ctx, px, py, r * 0.79, '#fff4b9');
    }
    ctx.restore();
  };
}
function snowfall(ctx, w, h, amount = 220) {
  const snow = particles(amount, () => [random(0, w), random(0, h), random(0.4, 2.4), random(0, TAU)]);
  return (t) => {
    for (const [x, y, r, p] of snow) {
      ctx.globalAlpha = 0.29 + r * 0.2;
      const px = mod(x + 13 * sin(0.73 * t + p) + t * (6 + r * 2), w),
        py = mod(y + t * (13 + r * 12) + 5 * sin(t + p), h);
      circle(ctx, px, py, r, '#f3f8ff');
    }
    ctx.globalAlpha = 1;
  };
}
function sceneEngine() {
  const cn = document.querySelector('#sky'),
    ctx = cn.getContext('2d'),
    photo = document.querySelector('#photo'),
    thumb = document.querySelector('.thumb');
  let selected = ls.get('scene', 'lake'),
    speed = ls.get('motion', !matchMedia('(prefers-reduced-motion: reduce)').matches),
    dark = ls.get('dark', 8);
  let frameHandle,
    render,
    prev = 0,
    time = 4.2,
    resizeId = 0;
  if (!Object.hasOwn(SCENES, selected)) selected = 'lake';
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.save();
    render(time);
    ctx.restore();
  }
  function frame(ms) {
    if (!speed || document.hidden) return;
    if (ms - prev >= 1000 / 30 - 1) {
      time += min(0.1, (ms - prev) / 1000);
      prev = ms;
      draw();
    }
    frameHandle = requestAnimationFrame(frame);
  }
  function restart() {
    cancelAnimationFrame(frameHandle);
    if (speed && !document.hidden) frameHandle = requestAnimationFrame(frame);
  }
  function rebuild() {
    const w = innerWidth,
      h = innerHeight,
      ratio = min(devicePixelRatio || 1, 1.65);
    cn.width = Math.floor(w * ratio);
    cn.height = Math.floor(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const [ox, oy] = getComputedStyle(photo)
      .backgroundPosition.split(' ')
      .map((v) => parseFloat(v) / 100);
    const rw = max(w, (h * 1672) / 941),
      rh = (rw * 941) / 1672;
    const frame = { x: (k) => k * rw + (w - rw) * ox, y: (k) => k * rh + (h - rh) * oy, rw, rh };
    render = SCENES[selected].create(ctx, w, h, frame);
    draw();
    restart();
  }
  function choose(name) {
    if (!Object.hasOwn(SCENES, name)) return;
    if (name === 'solar') solarThumb();
    selected = name;
    photo.dataset.scene = name;
    photo.style.backgroundImage = name === 'solar' ? 'none' : 'url("' + IMAGES[name] + '")';
    thumb.style.backgroundImage = 'url("' + IMAGES[name] + '")';
    document.querySelector('#scenes').title = SCENES[name].title;
    document.documentElement.style.setProperty('--dim', dark / 100);
    rebuild();
  }
  addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(rebuild, 120);
  });
  document.addEventListener('visibilitychange', restart);
  choose(selected);
  return {
    get current() {
      return selected;
    },
    get motion() {
      return speed;
    },
    get dim() {
      return dark;
    },
    choose(name) {
      choose(name);
      ls.set('scene', name);
    },
    setMotion(on) {
      speed = on;
      restart();
      ls.set('motion', on);
    },
    setDim(n) {
      dark = n;
      document.documentElement.style.setProperty('--dim', dark / 100);
      ls.set('dark', dark);
    },
  };
}
