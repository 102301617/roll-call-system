import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'roll_call_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // db4free 和 MySQL 8.0+ 认证插件兼容性配置
  // 支持多种认证方式
  authPlugins: {
    auth_gssapi_client: () => () => Buffer.alloc(0),
    caching_sha2_password: () => () => Buffer.alloc(0)
  },
  // 启用 SSL（db4free 可能需要）
  ssl: process.env.DB_SSL === 'true' ? {} : false,
  // 连接超时设置（db4free 可能需要更长的超时时间）
  connectTimeout: 60000
});

export default pool;

