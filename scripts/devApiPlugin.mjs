import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      return resolve(undefined);
    }
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve(undefined);
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
    req.on('error', reject);
  });
}

function resolveApiRoute(apiRoot, pathname) {
  // Strip /api prefix and leading/trailing slashes
  const rel = pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
  const segments = rel ? rel.split('/') : [];

  // Direct file match: api/<rel>.js or api/<rel>/index.js
  const directFile = path.join(apiRoot, `${rel}.js`);
  if (rel && fs.existsSync(directFile) && fs.statSync(directFile).isFile()) {
    return { file: directFile, params: {} };
  }

  const indexFile = path.join(apiRoot, rel, 'index.js');
  if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) {
    return { file: indexFile, params: {} };
  }

  // Dynamic segment match: e.g. api/auth/[action].js or api/products/[slug].js
  if (segments.length >= 2) {
    const parentDir = path.join(apiRoot, ...segments.slice(0, -1));
    if (fs.existsSync(parentDir) && fs.statSync(parentDir).isDirectory()) {
      const entries = fs.readdirSync(parentDir);
      const dynamicFile = entries.find((e) => /^\[.+\]\.js$/.test(e));
      if (dynamicFile) {
        const paramName = dynamicFile.slice(1, -4);
        return {
          file: path.join(parentDir, dynamicFile),
          params: { [paramName]: decodeURIComponent(segments[segments.length - 1]) },
        };
      }
    }
  }

  return null;
}

function createApiMiddleware(rootDir) {
  loadEnvFile(path.join(rootDir, '.env.local'));
  const apiRoot = path.join(rootDir, 'api');

  return async function apiMiddleware(req, res, next) {
    if (!req.url || !req.url.startsWith('/api/')) {
      return next();
    }

    const urlObj = new URL(req.url, 'http://localhost');
    const match = resolveApiRoute(apiRoot, urlObj.pathname);
    if (!match) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'API route not found' }));
      return;
    }

    try {
      const query = { ...match.params };
      for (const [k, v] of urlObj.searchParams.entries()) {
        query[k] = v;
      }
      req.query = query;
      req.body = await readJsonBody(req);

      // Wrap res with Express/Vercel-compatible helpers
      res.status = (code) => {
        res.statusCode = code;
        return res;
      };
      res.json = (data) => {
        if (!res.getHeader('Content-Type')) {
          res.setHeader('Content-Type', 'application/json');
        }
        res.end(JSON.stringify(data));
        return res;
      };

      const mod = await import(pathToFileURL(match.file).href);
      await mod.default(req, res);
    } catch (err) {
      console.error('Dev API middleware error:', err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Internal server error' }));
      }
    }
  };
}

export function vercelApiDevPlugin() {
  let rootDir = process.cwd();
  return {
    name: 'vercel-api-dev-plugin',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      server.middlewares.use(createApiMiddleware(rootDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createApiMiddleware(rootDir));
    },
  };
}
