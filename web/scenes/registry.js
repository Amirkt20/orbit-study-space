const SCENES = {
  kyoto: { title: 'Kyoto After Rain', create: lanternAlley, fresh: true },
  tehran: { title: 'Tehran by Night', create: capitalNight, fresh: true },
  orbitdesk: { title: 'Mars Approach', create: capsuleScene, fresh: true },
  wisteria: { title: 'Wisteria Walk', create: purplePath, fresh: true },
  observatory: { title: 'Brass Observatory', create: starDome, fresh: true },
  highlands: { title: 'Highland Keep', create: highlandMist, fresh: true },
  venice: { title: 'Venetian Blue', create: canalNight, fresh: true },
  borealis: { title: 'Aurora Lodge', create: auroraLodge, fresh: true },
  terrace: { title: 'Bali Rice Fields', create: teaValley, fresh: true },
  retro: { title: 'Analog Studio', create: vinylLoft, fresh: true },
  sailing: { title: 'Amber Sails', create: duskPassage, fresh: true },
  caldera: { title: 'Amethyst Lake', create: quartzCavern, fresh: true },
  solstice: { title: 'Giza at Dusk', create: desertSun, fresh: true },
  marsh: { title: 'Moonlit Bayou', create: bayouScene, fresh: true },
  marrakesh: { title: 'Marrakesh Riad', create: riadScene, fresh: true },
  polar: { title: 'Polar Outpost', create: winterPort, fresh: true },
  canyon: { title: 'Monument Valley', create: canyonScene, fresh: true },
  monsoon: { title: 'Rainforest Hideaway', create: canopyScene, fresh: true },
  station: { title: 'Steam Platform', create: steamStation, fresh: true },
  fjord: { title: 'Nordic Harbor', create: fjordScene, fresh: true },
  bluehour: { title: 'Blue Note Loft', create: jazzRoomScene },
  sonata: { title: 'Piano at Sundown', create: concertScene },
  canal: { title: 'Amsterdam Dusk', create: amsterdamScene },
  koi: { title: 'Koi Garden', create: pondScene },
  bamboo: { title: 'Bamboo Lantern', create: bambooScene },
  lagoon: { title: 'Electric Tide', create: lagoonScene },
  yazd: { title: 'Yazd Rooftops', create: yazdScene },
  pines: { title: 'Campfire Lake', create: pinesScene },
  luna: { title: 'Moons of Saturn', create: lunaScene },
  alpine: { title: 'Glacier Express', create: alpineScene },
  diner: { title: 'Neon Diner', create: dinerScene },
  volcano: { title: 'Lava River', create: volcanoScene },
  orchard: { title: 'Amalfi Lemons', create: orchardScene },
  temple: { title: 'Crimson Temple', create: templeScene },
  reef: { title: 'Sunken Passage', create: reefScene },
  savanna: { title: 'Serengeti', create: savannaScene },
  atrium: { title: 'Glasshouse Rain', create: atriumScene },
  lighthouse: { title: 'Atlantic Beacon', create: lighthouseScene },
  sakuracity: { title: 'Sakura Crossing', create: crossingScene },
  aurum: { title: 'Paris Clocktower', create: clocktowerScene },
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

// 10 by 6 thumbnail sheet. New entries can use their own file until the sheet is refreshed.
const galleryIds =
  'abyss alpine atrium aurum balloons bamboo bluehour borealis caldera canal canyon cascade coast courtyard diner dunes fjord forest hearth highlands koi kyoto lagoon lake lanterns library lighthouse luna marrakesh marsh meadow monsoon northern observatory orbit orbitdesk orchard pines polar rail rain reef retro sailing sakura sakuracity savanna snow solstice sonata station summit tehran temple terrace venice volcano wisteria yazd'.split(
    ' '
  );
function sceneThumb(id) {
  const tile = galleryIds.indexOf(id);
  if (tile < 0 || !IMAGES.gallery)
    return '<img alt="" loading="lazy" decoding="async" src="' + IMAGES[id] + '">';
  const x = ((tile % 10) * 100) / 9,
    y = Math.floor(tile / 10) * 20;
  return (
    '<span class="tilePhoto" aria-hidden="true" style="background-position:' +
    x +
    '% ' +
    y +
    '%"></span>'
  );
}
