import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

function readJsonBody(req: IncomingMessage, maxBytes = 25 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large (max 25 MB)'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

function studioDevPlugin(): Plugin {
  return {
    name: 'campus-studio-dev-api',
    configureServer(server) {
      server.middlewares.use('/__studio', async (req, res, next) => {
        const url = req.url || '/';

        if (req.method === 'GET' && url === '/health') {
          sendJson(res, 200, { ok: true, mode: 'local-dev' });
          return;
        }

        if (req.method === 'POST' && url === '/save') {
          try {
            const raw = await readJsonBody(req, 10 * 1024 * 1024);
            const parsed = JSON.parse(raw);
            const dataDir = path.resolve(server.config.root, 'public', 'data');
            fs.mkdirSync(dataDir, { recursive: true });
            const target = path.join(dataDir, 'site-data.json');
            fs.writeFileSync(target, JSON.stringify(parsed, null, 2), 'utf8');
            sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
          } catch (err) {
            sendJson(res, 400, {
              ok: false,
              error: err instanceof Error ? err.message : 'Failed to save site data',
            });
          }
          return;
        }

        if (req.method === 'POST' && url === '/upload') {
          try {
            const raw = await readJsonBody(req, 25 * 1024 * 1024);
            const payload = JSON.parse(raw) as { filename?: string; base64?: string };
            if (!payload.filename || !payload.base64) {
              sendJson(res, 400, { ok: false, error: 'Missing filename or base64 content' });
              return;
            }
            const safeBase = path
              .basename(payload.filename)
              .replace(/[^a-zA-Z0-9._-]/g, '_')
              .slice(0, 80);
            const finalName = `${Date.now()}-${safeBase || 'file'}`;
            const uploadsDir = path.resolve(server.config.root, 'public', 'uploads');
            fs.mkdirSync(uploadsDir, { recursive: true });
            const buffer = Buffer.from(payload.base64, 'base64');
            fs.writeFileSync(path.join(uploadsDir, finalName), buffer);
            sendJson(res, 200, {
              ok: true,
              url: `./uploads/${finalName}`,
              repoPath: `public/uploads/${finalName}`,
            });
          } catch (err) {
            sendJson(res, 400, {
              ok: false,
              error: err instanceof Error ? err.message : 'Failed to upload file',
            });
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), studioDevPlugin()],
});
