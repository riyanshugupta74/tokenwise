import http from 'node:http';
import aiHandler from './api/ai/parse-workloads.ts';
import adviseHandler from './api/ai/advise-models.ts';
import leadsHandler from './api/leads.ts';

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_ORIGINS = new Set([
  'https://tokenwise-orcin.vercel.app',
  'https://tokenwisellm-uaws.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
]);

function setCorsHeaders(req: http.IncomingMessage, res: http.ServerResponse) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 65_536) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function createApiRes(res: http.ServerResponse) {
  let statusCode = 200;
  return {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(JSON.stringify(body));
    },
  };
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (urlPath === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok', service: 'tokenwise-api' }));
    return;
  }

  if (
    urlPath === '/api/ai/parse-workloads' ||
    urlPath === '/api/ai/advise-models' ||
    urlPath === '/api/leads'
  ) {
    try {
      const body = req.method === 'POST' ? await readJsonBody(req) : {};
      const apiReq = {
        method: req.method,
        body: body as { description?: string },
        headers: req.headers,
      };
      const apiRes = createApiRes(res);
      if (urlPath === '/api/ai/parse-workloads') {
        await aiHandler(apiReq, apiRes);
      } else if (urlPath === '/api/ai/advise-models') {
        await adviseHandler(apiReq, apiRes);
      } else {
        await leadsHandler(apiReq, apiRes);
      }
    } catch (err) {
      const status =
        err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 500;
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Request failed.' }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`TokenWise API server running on port ${PORT}`);
});
