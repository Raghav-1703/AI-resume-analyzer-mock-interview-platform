import pg from 'pg';
import config from '../utils/config.js';

const { Pool } = pg;

function buildPoolOptions(connectionString) {
  const url = new URL(connectionString);
  const sslMode = url.searchParams.get('sslmode');

  if (sslMode === 'disable') {
    return { connectionString, ssl: false };
  }

  // Strip deprecated sslmode aliases so pg-connection-string does not emit a
  // warning while keeping the exact same TLS config via the ssl option below.
  if (sslMode === 'prefer' || sslMode === 'require' || sslMode === 'verify-ca') {
    url.searchParams.delete('sslmode');
  }

  return {
    connectionString: url.toString(),
    ssl: { rejectUnauthorized: false },
  };
}

const pool = new Pool(buildPoolOptions(config.databaseUrl));

export default pool;
