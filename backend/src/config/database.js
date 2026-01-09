// ============================================
// Database Configuration
// backend/src/config/database.js
// ============================================

const mysql = require('mysql2');
require('dotenv').config();

// Create connection pool for better performance
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'perfume_shop',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  // Handle timezone
  timezone: '+05:30' // Sri Lanka timezone (UTC+5:30)
});

// Get promise-based pool
const promisePool = pool.promise();

// Test database connection
const testConnection = async () => {
  try {
    const connection = await promisePool.getConnection();
    console.log(' Database connected successfully!');
    console.log(` Connected to: ${process.env.DB_NAME}`);
    connection.release();
    return true;
  } catch (error) {
    console.error(' Database connection failed:', error.message);
    return false;
  }
};

// Helper function to execute queries with error handling
const query = async (sql, params) => {
  try {
    const [results] = await promisePool.execute(sql, params);
    return { success: true, data: results };
  } catch (error) {
    console.error('Database query error:', error);
    return { success: false, error: error.message };
  }
};

// Helper function for transactions
const transaction = async (callback) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    connection.release();
    return { success: true, data: result };
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Transaction error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  pool,
  promisePool,
  testConnection,
  query,
  transaction
};