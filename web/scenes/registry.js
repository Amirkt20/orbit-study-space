const SCENES = {
  abyss: { title: 'Jellyfish Reef', create: jellyScene, fresh: true },
  lanterns: { title: 'Lantern River', create: lanternScene, fresh: true },
  orbit: { title: 'Earthrise', create: earthScene, fresh: true },
  rail: { title: 'Night Express', create: railScene, fresh: true },
  hearth: { title: 'Fireside Cabin', create: hearthScene, fresh: true },
  courtyard: { title: 'Persian Courtyard', create: courtyardScene, fresh: true },
  summit: { title: 'Above the Clouds', create: summitScene, fresh: true },
  cascade: { title: 'Jade Falls', create: cascadeScene, fresh: true },
  dunes: { title: 'Sahara Starlight', create: duneScene, fresh: true },
  meadow: { title: 'Lavender Hills', create: lavenderScene, fresh: true },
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
