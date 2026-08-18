// Server Local Dev HTTP & API Router (Zero 404 Errors)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import elementalsHandler from './api/elementals.js';
import skinsHandler from './api/skins.js';
import progressHandler from './api/progress.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  // Adicionar compatibilidade com helper methods da Vercel/Express
  res.status = function(code) {
    res.statusCode = code;
    return res;
  };
  res.json = function(data) {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
    return res;
  };

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // Query string em req.query
  req.query = Object.fromEntries(parsedUrl.searchParams.entries());

  // Parse de body em req.body se for POST/PUT
  if (req.method === 'POST' || req.method === 'PUT') {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
    }
    try {
      req.body = body ? JSON.parse(body) : {};
    } catch (e) {
      req.body = {};
    }
  }

  // Roteamento de API Serverless em desenvolvimento local
  if (pathname === '/api/elementals') {
    return elementalsHandler(req, res);
  }
  if (pathname === '/api/skins') {
    return skinsHandler(req, res);
  }
  if (pathname === '/api/progress') {
    return progressHandler(req, res);
  }

  // Servidor de arquivos estáticos a partir da pasta public/
  let filePath = path.join(__dirname, 'public', pathname === '/' ? 'index.html' : pathname);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(__dirname, 'public', 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Erro interno do servidor');
    } else {
      res.writeHead(200, { 'Content-Type': mimeType });
      res.end(data);
    }
  });
});

server.listen(PORT, () => {
  console.log(`⚡ Fortnite Companion Hub rodando em http://localhost:${PORT}`);
});
