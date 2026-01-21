const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// =============================================
// Environment Variables Validation
// =============================================
const dbConfig = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
};

// Validate all required variables are present and are strings
console.log('🔍 Validating database configuration...');
const requiredVars = ['host', 'port', 'user', 'password', 'database'];
const missingVars = requiredVars.filter(key => {
    if (key === 'port') return false; // port has a default
    if (!dbConfig[key]) {
        console.error(`❌ Missing DB_${key.toUpperCase()} environment variable`);
        return true;
    }
    if (typeof dbConfig[key] !== 'string') {
        console.error(`❌ DB_${key.toUpperCase()} must be a string`);
        return true;
    }
    return false;
});

if (missingVars.length > 0) {
    console.error('❌ Database configuration is incomplete. Please check .env file.');
    process.exit(1);
}

console.log('✅ Database configuration validated:');
console.log(`   Host: ${dbConfig.host}`);
console.log(`   Port: ${dbConfig.port}`);
console.log(`   User: ${dbConfig.user}`);
console.log(`   Database: ${dbConfig.database}`);
console.log(`   Password: ${dbConfig.password ? '[SET]' : '[MISSING]'}`);

// Create connection pool
const pool = new Pool({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test connection
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Unexpected error on idle client', err);
    process.exit(-1);
});

// Query helper function
const query = async (text, params) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};

// Get a client from the pool
const getClient = async () => {
    const client = await pool.connect();
    return client;
};

module.exports = {
    pool,
    query,
    getClient
};
