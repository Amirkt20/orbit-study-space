const SCENES = {
  bluehour: { title: 'Blue Note Loft', create: jazzRoomScene, fresh: true },
  sonata: { title: 'Piano at Sundown', create: concertScene, fresh: true },
  canal: { title: 'Amsterdam Dusk', create: amsterdamScene, fresh: true },
  koi: { title: 'Koi Garden', create: pondScene, fresh: true },
  bamboo: { title: 'Bamboo Lantern', create: bambooScene, fresh: true },
  lagoon: { title: 'Electric Tide', create: lagoonScene, fresh: true },
  yazd: { title: 'Yazd Rooftops', create: yazdScene, fresh: true },
  pines: { title: 'Campfire Lake', create: pinesScene, fresh: true },
  luna: { title: 'Moons of Saturn', create: lunaScene, fresh: true },
  alpine: { title: 'Glacier Express', create: alpineScene, fresh: true },
  diner: { title: 'Neon Diner', create: dinerScene, fresh: true },
  volcano: { title: 'Lava River', create: volcanoScene, fresh: true },
  orchard: { title: 'Amalfi Lemons', create: orchardScene, fresh: true },
  temple: { title: 'Crimson Temple', create: templeScene, fresh: true },
  reef: { title: 'Sunken Passage', create: reefScene, fresh: true },
  savanna: { title: 'Serengeti', create: savannaScene, fresh: true },
  atrium: { title: 'Glasshouse Rain', create: atriumScene, fresh: true },
  lighthouse: { title: 'Atlantic Beacon', create: lighthouseScene, fresh: true },
  sakuracity: { title: 'Sakura Crossing', create: crossingScene, fresh: true },
  aurum: { title: 'Paris Clocktower', create: clocktowerScene, fresh: true },
  abyss: { title: 'Jellyfish Reef', create: jellyScene },
  lanterns: { title: 'Lantern River', create: lanternScene },
  orbit: { title: 'Earthrise', create: earthScene },
  rail: { title: 'Night Express', create: railScene },
  hearth: { title: 'Fireside Cabin', create: hearthScene },
  courtyard: { title: 'Persian Courtyard', create: courtyardScene },
  summit: { title: 'Above the Clouds', create: summitScene },
  cascade: { title: 'Jade Falls', create: cascadeScene },
  dunes: { title: 'Sahara Starlight', create: duneScene },
  meadow: { title: 'Lavender Hills', create: lavenderScene },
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

// Fixed 8 × 5 contact sheet. New scenes fall back to their own file until the sheet is refreshed.
const galleryIds =
  'abyss alpine atrium aurum balloons bamboo bluehour canal cascade coast courtyard diner dunes forest hearth koi lagoon lake lanterns library lighthouse luna meadow northern orbit orchard pines rail rain reef sakura sakuracity savanna snow sonata summit temple volcano yazd'.split(
    ' '
  );
function sceneThumb(id) {
  const tile = galleryIds.indexOf(id);
  if (tile < 0 || !IMAGES.gallery)
    return '<img alt="" loading="lazy" decoding="async" src="' + IMAGES[id] + '">';
  const x = ((tile % 8) * 100) / 7,
    y = Math.floor(tile / 8) * 25;
  return (
    '<span class="tilePhoto" aria-hidden="true" style="background-position:' +
    x +
    '% ' +
    y +
    '%"></span>'
  );
}
