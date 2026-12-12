const path = require('path');
const fs = require('fs');
const EmbeddedPostgres = require('embedded-postgres').default || require('embedded-postgres');

async function startLocalPostgres() {
  const dataDir = path.join(__dirname, '..', '.pgdata');
  const firstRun = !fs.existsSync(dataDir);

  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password: 'postgres',
    port: 5432,
    persistent: true,
    onLog: (msg) => {
      if (process.env.DEBUG_PG) console.log('[pg]', msg);
    },
  });

  if (firstRun) {
    console.log('Initializing local PostgreSQL cluster in .pgdata...');
    await pg.initialise();
  }

  console.log('Starting local PostgreSQL on port 5432...');
  await pg.start();

  try {
    await pg.createDatabase('vervecart');
    console.log('Created database "vervecart".');
  } catch (err) {
    if (!String(err?.message || '').includes('already exists')) {
      console.log('Database "vervecart" ready.');
    }
  }

  console.log('Local PostgreSQL is running at postgresql://postgres:postgres@localhost:5432/vervecart');

  const shutdown = async () => {
    console.log('\nStopping local PostgreSQL...');
    await pg.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startLocalPostgres().catch((err) => {
  console.error('Failed to start local PostgreSQL:', err);
  process.exit(1);
});
