import fs from 'node:fs';
import path from 'node:path';
import { connectDB, disconnectDB } from '../api/_lib/db.js';
import { ensureSeeded } from '../api/_lib/seedData.js';

function loadEnv() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const idx = t.indexOf('=');
    if (idx > 0 && !process.env[t.slice(0, idx).trim()]) {
      process.env[t.slice(0, idx).trim()] = t.slice(idx + 1).trim();
    }
  }
}

loadEnv();
await connectDB();
await ensureSeeded();
console.log('DailyBasket database seeded successfully.');
await disconnectDB();
