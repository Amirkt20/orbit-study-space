const SCENES = {
  lake: { title: 'Twilight Lake', create: lakeScene },
  solar: { title: 'Solar System', create: solarScene },
  rain: { title: 'Tokyo Rain', create: rainScene },
  northern: { title: 'Northern Lights', create: northernScene },
  sakura: { title: 'Cherry Grove', create: sakuraScene },
  forest: { title: 'Firefly Forest', create: forestScene },
  coast: { title: 'Golden Coast', create: coastScene },
  snow: { title: 'Alpine Snow', create: (ctx, w, h) => snowfall(ctx, w, h, Math.min(390, w * 0.32)) },
  balloons: { title: 'Cappadocia', create: balloonsScene },
  library: { title: 'Midnight Library', create: libraryScene },
};

function solarThumb() {
  if (!IMAGES.solar) {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 290;
    solarScene(c.getContext('2d'), 480, 290)(4.2);
    IMAGES.solar = c.toDataURL('image/jpeg', 0.91);
  }
  return IMAGES.solar;
}
