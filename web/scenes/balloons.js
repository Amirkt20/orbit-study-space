function balloonsScene(ctx, w, h) {
  const fleet = [
    [0.175, 0.28, 0.049, '#e79559', '#672e43'],
    [0.076, 0.36, 0.019, '#ebc495', '#68567d'],
    [0.743, 0.24, 0.028, '#ecb86a', '#964451'],
    [0.88, 0.373, 0.016, '#cea584', '#79466c'],
    [0.252, 0.39, 0.01, '#fcd193', '#7c5666'],
    [0.65, 0.42, 0.009, '#eab670', '#674771'],
    [0.93, 0.185, 0.048, '#f6c171', '#713642'],
    [0.28, 0.201, 0.015, '#ce9277', '#655179'],
  ];
  return (t) => {
    fleet.forEach(([x, y, size, base, accent], j) => {
      const r = min(w * 1.35, h) * size,
        u = t * (0.085 + j * 0.003) + j * 2;
      ctx.save();
      ctx.translate(w * (x + 0.035 * sin(0.65 * u)), h * (y + 0.038 * cos(u)));
      ctx.rotate(0.032 * sin(u + 0.6));
      ctx.scale(r, r);
      ctx.globalAlpha = 0.54 + min(0.46, size * 10);
      ctx.beginPath();
      ctx.moveTo(-0.15, 1.18);
      ctx.bezierCurveTo(-0.27, 0.87, -0.946, 0.43, -0.946, -0.22);
      ctx.bezierCurveTo(-0.946, -1.47, 0.946, -1.47, 0.946, -0.22);
      ctx.bezierCurveTo(0.946, 0.43, 0.27, 0.87, 0.15, 1.18);
      ctx.closePath();
      ctx.fillStyle = base;
      ctx.fill();
      ctx.save();
      ctx.clip();
      const cut = (s, back) => {
        if (back) ctx.bezierCurveTo(s * 0.18, 0.76, s * 1.9, -1.07, 0, -1.2);
        else ctx.bezierCurveTo(s * 1.9, -1.07, s * 0.18, 0.76, s * 0.15, 1.18);
      };
      for (let k = -5; k < 5; k += 2) {
        ctx.beginPath();
        ctx.moveTo(0, -1.2);
        cut(k * 0.23, false);
        ctx.lineTo((k + 1) * 0.23 * 0.15, 1.18);
        cut((k + 1) * 0.23, true);
        ctx.fillStyle = accent;
        ctx.fill();
      }
      const g = ctx.createRadialGradient(0.5, 0.32, 0.1, 0.3, 0.16, 1.2);
      g.addColorStop(0, '#ffb85055');
      g.addColorStop(0.55, '#55253b60');
      g.addColorStop(1, '#231834bb');
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1.3, 2, 2.7);
      ctx.restore();
      ctx.lineWidth = 0.024;
      ctx.strokeStyle = '#321e35';
      ctx.beginPath();
      ctx.moveTo(-0.14, 1.14);
      ctx.lineTo(-0.09, 1.38);
      ctx.lineTo(0.09, 1.38);
      ctx.lineTo(0.14, 1.14);
      ctx.stroke();
      ctx.fillStyle = '#37203a';
      ctx.fillRect(-0.11, 1.36, 0.22, 0.141);
      if (cos(u * 2) > 0.72) glow(ctx, 0, 1.08, 0.46, '#ffb443', 0.66);
      ctx.restore();
    });
  };
}
