/**
 * 数据库初始化脚本
 * 如果无法使用 phpMyAdmin，可以使用此脚本通过 Node.js 初始化数据库
 * 
 * 使用方法：
 * 1. 确保已创建 server/.env 文件并配置了数据库连接信息
 * 2. 运行: node init-database.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  let connection;
  
  try {
    const dbName = process.env.DB_NAME || 'roll_call_db';
    console.log('正在连接数据库...');
    console.log(`数据库: ${dbName}`);
    
    // 配置连接选项
    const connectionConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
      connectTimeout: 30000, // 30秒超时
      // db4free 和 MySQL 8.0+ 认证插件兼容性配置
      authPlugins: {
        auth_gssapi_client: () => () => Buffer.alloc(0),
        caching_sha2_password: () => () => Buffer.alloc(0)
      }
    };

    console.log(`连接配置: ${connectionConfig.host}:${connectionConfig.port}`);
    console.log(`用户: ${connectionConfig.user}`);
    
    // 先尝试直接连接到指定数据库
    let connected = false;
    try {
      connection = await mysql.createConnection({
        ...connectionConfig,
        database: dbName
      });
      connected = true;
      console.log(`✓ 已连接到数据库: ${dbName}`);
    } catch (err) {
      // 如果数据库不存在，尝试连接到服务器（不指定数据库）
      if (err.code === 'ER_BAD_DB_ERROR') {
        console.log(`数据库 ${dbName} 不存在，尝试创建...`);
        connection = await mysql.createConnection(connectionConfig);
        // 创建数据库
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        await connection.query(`USE \`${dbName}\``);
        console.log(`✓ 数据库 ${dbName} 创建成功`);
      } else {
        throw err;
      }
    }

    // 读取 SQL 文件（只读取表创建部分，跳过数据库创建）
    const sqlFile = path.join(__dirname, 'database', 'init.sql');
    let sql = fs.readFileSync(sqlFile, 'utf8');
    
    // 移除数据库创建和 USE 语句（如果已经连接到了数据库）
    if (connected) {
      sql = sql.replace(/CREATE DATABASE[^;]+;/gi, '');
      sql = sql.replace(/USE[^;]+;/gi, '');
    } else {
      // 替换数据库名
      sql = sql.replace(/roll_call_db/g, dbName);
    }

    console.log('正在创建数据表...');
    
    // 执行 SQL
    await connection.query(sql);
    
    console.log('✓ 数据库初始化成功！');
    console.log('\n数据库表已创建：');
    console.log('  - students (学生表)');
    console.log('  - roll_call_records (点名记录表)');
    console.log('\n现在可以启动应用程序了：npm run dev');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败：');
    console.error(error.message);
    console.error(`错误代码: ${error.code}`);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ER_NOT_SUPPORTED_AUTH_MODE') {
      console.error('\n提示：认证失败');
      console.error('1. 检查 .env 文件中的用户名和密码是否正确');
      console.error('2. 确认数据库用户有创建数据库的权限');
      console.error('3. 如果使用 db4free，确认账户已激活');
      console.error('4. 尝试在 db4free 控制面板中重置密码');
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      console.error('\n提示：无法连接到数据库服务器');
      console.error('1. 检查 DB_HOST 和 DB_PORT 是否正确');
      console.error('2. 检查网络连接是否正常');
      console.error('3. 如果使用 db4free.net，确认：');
      console.error('   - 主机地址应该是: db4free.net');
      console.error('   - 端口应该是: 3306');
      console.error('   - 检查防火墙是否阻止了连接');
      console.error('   - 尝试 ping db4free.net 测试网络连接');
      console.error('4. 如果使用本地 MySQL，确认服务是否运行');
    } else if (error.code === 'ENOTFOUND') {
      console.error('\n提示：无法解析主机名');
      console.error('1. 检查 DB_HOST 是否正确（db4free.net）');
      console.error('2. 检查网络 DNS 设置');
    }
    
    console.error('\n当前配置：');
    console.error(`  DB_HOST: ${process.env.DB_HOST || '未设置'}`);
    console.error(`  DB_PORT: ${process.env.DB_PORT || '未设置'}`);
    console.error(`  DB_USER: ${process.env.DB_USER || '未设置'}`);
    console.error(`  DB_NAME: ${process.env.DB_NAME || '未设置'}`);
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行初始化
initDatabase();

