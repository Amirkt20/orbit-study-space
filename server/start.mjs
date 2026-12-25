import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { database } from './sqlite.mjs';
import { serve } from '../worker/index.js';

const folder = fileURLToPath(new URL('../data/', import.meta.url));
mkdirSync(folder, { recursive: true, mode: 0o700 });
const DB = database(process.env.ORBIT_DB || folder + 'orbit.sqlite');
const port = Number(process.env.PORT || 4317),
  host = process.env.HOST || '127.0.0.1';
const server = createServer(async (incoming, res) => {
  try {
    const origin = process.env.ORBIT_ORIGIN || 'http://' + incoming.headers.host;
    if (process.env.ORBIT_ORIGIN && new URL(origin).host !== incoming.headers.host) {
      res.writeHead(400);
      res.end();
      return;
    }
    const chunks = [];
    let size = 0;
    for await (const part of incoming) {
      size += part.length;
      if (size > 1500000) {
        res.writeHead(413);
        res.end();
        return;
      }
      chunks.push(part);
    }
    const headers = new Headers(incoming.headers);
    headers.set('cf-connecting-ip', incoming.socket.remoteAddress || 'local');
    const req = new Request(origin + incoming.url, {
      method: incoming.method,
      headers,
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    });
    const response = await serve(req, { DB }, true);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    res.writeHead(400);
    res.end('Invalid request.');
  }
});
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE')
    console.error('That port is already in use. Close the other Orbit server or set a different PORT.');
  else console.error('Cannot start Orbit:', error.message);
  DB.close();
  process.exitCode = 1;
});
server.listen(port, host, () => {
  const url = process.env.ORBIT_ORIGIN || 'http://' + host + ':' + port;
  console.log('Orbit is ready at ' + url);
  if (
    process.platform === 'darwin' &&
    process.argv.includes('--open') &&
    host === '127.0.0.1' &&
    !process.env.ORBIT_ORIGIN
  ) {
    execFile('open', [url], (err) => {
      if (err) console.log('Open the address above in your browser.');
    });
  }
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    server.close(() => {
      DB.close();
      process.exit(0);
    })
  );
