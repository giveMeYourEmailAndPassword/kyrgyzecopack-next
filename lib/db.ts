import 'server-only';
import postgres from 'postgres';

let pool: postgres.Sql | undefined;
export function db() {
  const url=process.env.ECOPACK_DATABASE_URL;
  if (!url) throw new Error('Не настроена ECOPACK_DATABASE_URL.');
  return pool ??= postgres(url, { max: 2, prepare: false, idle_timeout: 20, connect_timeout: 8 });
}
