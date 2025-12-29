import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => {
    // Optional: Log only on first connection or keep silent to reduce noise
    console.log('Successfully connected to database');
});

pool.on('error', (err) => {
    console.error('Unexpected database error', err);
    process.exit(1);
});

// EXPORT MODIFIED TO INCLUDE connect()
export default {
    query: (text, params) => pool.query(text, params),
    connect: () => pool.connect(), // <--- THIS WAS MISSING
};