// import { readdir, readFile } from 'node:fs/promises';
// import pg from 'pg';

// const client = new pg.Client({
//   host: process.env.DB_HOST ?? 'localhost',
//   port: Number(process.env.DB_PORT ?? 5432),
//   user: process.env.POSTGRES_USER,
//   password: process.env.POSTGRES_PASSWORD,
//   database: process.env.POSTGRES_DB,
// });
// try {
//   await client.connect();
//   await client.query(
//     "SELECT pg_advisory_lock(hashtext('sellerflow-migrations'))",
//   );
//   const directory = new URL('./migrations/', import.meta.url);
//   for (const file of (await readdir(directory))
//     .filter((file) => file.endsWith('.sql'))
//     .sort()) {
//     await client.query(await readFile(new URL(file, directory), 'utf8'));
//     console.log('Applied ' + file);
//   }
// } finally {
//   await client.end();
// }
