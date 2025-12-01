import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => {
    console.log('Successfully connected to database');
});

pool.on('error', (err) => {
    console.error('Unexpected database error', err);
    process.exit(1);
});

export default {
    query: (text, params) => pool.query(text, params)
};