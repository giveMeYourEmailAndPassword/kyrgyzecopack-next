import { randomBytes, scryptSync } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import postgres from 'postgres';

if (!process.env.ECOPACK_DATABASE_URL) throw new Error('Укажите ECOPACK_DATABASE_URL для нужной PostgreSQL.');
const db = postgres(process.env.ECOPACK_DATABASE_URL, { max: 1, prepare: false });
try {
  await db.begin(async tx => {
    await tx`SELECT pg_advisory_xact_lock(157681220)`;
    await tx`CREATE TABLE IF NOT EXISTS eco_schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`;
    for (const name of ['schema', 'admin-account', 'catalog', 'analytics', 'admin-pending-email']) {
      const added = await tx`INSERT INTO eco_schema_migrations (name) VALUES (${name}) ON CONFLICT DO NOTHING RETURNING name`;
      if (added.length) await tx.unsafe(await readFile(new URL(`../db/${name}.sql`, import.meta.url), 'utf8'));
    }
    if (process.argv.includes('--migrate-only')) return;
    if ((await tx`SELECT id FROM eco_admin WHERE id=1`).length) return;
    await mkdir('.local', { mode: 0o700, recursive: true });
    const file = '.local/admin-password';
    let password;
    try { password = (await readFile(file, 'utf8')).trim(); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      password = randomBytes(36).toString('base64url');
      await writeFile(file, password + '\n', { mode: 0o600, flag: 'wx' });
    }
    if (!/^[A-Za-z0-9_-]{48}$/.test(password)) throw new Error('Ожидался пароль из 48 символов.');
    const salt = randomBytes(16).toString('hex');
    await tx`INSERT INTO eco_admin VALUES (1, ${salt}, ${scryptSync(password, salt, 64).toString('hex')})`;
    console.log('Логин: admin. Пароль в .local/admin-password. Храните его вне хостинга и Git.');
  });
  console.log('Схема PostgreSQL готова.');
} finally { await db.end(); }
