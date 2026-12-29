import { createHash } from 'node:crypto';
import {
  readFileSync as file,
  writeFileSync as write,
  mkdirSync as mkdir,
  readdirSync as list,
} from 'node:fs';
const read = (path) => file(path, 'utf8');
mkdir('dist', { recursive: true });
const images = Object.fromEntries(
  list('assets')
    .filter((fn) => fn.endsWith('.webp'))
    .map((fn) => [fn.slice(0, -5), 'data:image/webp;base64,' + file('assets/' + fn).toString('base64')])
);
const resources = {},
  webImages = {};
for (const [scene, data] of Object.entries(images)) {
  const signature = createHash('sha256').update(data).digest('hex').slice(0, 12);
  const name = '/media/' + scene + '-' + signature + '.webp';
  webImages[scene] = name;
  resources[name] = data.split(',')[1];
}
const css = ['space', 'panels', 'mobile'].map((s) => read('web/styles/' + s + '.css')).join('\n');
const features = list('web/features')
  .filter((x) => x.endsWith('.js'))
  .sort()
  .map((f) => 'features/' + f.slice(0, -3));
const scenes = list('web/scenes')
  .filter((x) => x.endsWith('.js') && x !== 'registry.js')
  .sort()
  .map((f) => 'scenes/' + f.slice(0, -3));
const js = ['core', 'store', ...scenes, 'scenes/registry', 'app', ...features, 'events']
  .map((s) => read('web/' + s + '.js'))
  .join('\n;\n');
function render(server) {
  const src =
    "(()=>{\n'use strict';\nconst SERVER=" +
    server +
    ',ICONS=' +
    read('web/icons.json') +
    ',IMAGES=' +
    JSON.stringify(server ? webImages : images) +
    ';\n' +
    js +
    '\n})();';
  new Function(src);
  return read('web/index.html')
    .replace('/*STYLES*/', () => css)
    .replace('/*SCRIPT*/', () => src.replaceAll('</script', '<\\/script'))
    .replace('<!--LICENSE-->', '<!-- ' + read('assets/lucide-LICENSE.txt') + ' -->');
}
write('dist/Orbit.html', render(false));
write(
  'worker/index.js',
  'const MEDIA = ' +
    JSON.stringify(resources) +
    ';\nconst PAGE = ' +
    JSON.stringify(render(true)) +
    ';\n' +
    read('web/core.js') +
    '\n' +
    read('worker/ranking.js') +
    '\n' +
    read('worker/router.js')
);

// A separate deployment package for direct Pages uploads, with no source or local state in public assets.
if (process.argv.includes('--pages')) {
  const target='dist/pages';
  mkdir(target+'/media',{recursive:true});
  for (const [url, base64] of Object.entries(resources)) {
    write(target+url, Buffer.from(base64,'base64'));
  }
  write(target+'/index.html',render(true));
  // Served on demand from the README. Never preload the walkthrough on a study screen.
  write(target+'/orbit-demo.mp4',file('assets/orbit-demo.mp4'));
  const api=read('worker/router.js').split('async function serve(')[0];
  const worker=[read('web/core.js'),read('worker/ranking.js'),api,read('worker/pages-entry.js')].join('\n');
  write(target+'/_worker.js',worker);
  write(target+'/_routes.json', JSON.stringify({version:1,include:['/api/*'],exclude:[]}));
  write(target+'/_headers',`/*
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob: https://upload.wikimedia.org; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'
/media/*
  Cache-Control: public, max-age=31536000, immutable
`);
  write('dist/Orbit-Database.sql',list('drizzle').filter(n=>n.endsWith('.sql')).sort().map(n=>read('drizzle/'+n).replaceAll('--> statement-breakpoint','')).join('\n'));
}
