/**
 * 数据库连接测试脚本
 * 用于诊断数据库连接问题
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function testConnection() {
  console.log('=== 数据库连接诊断工具 ===\n');
  
  // 显示配置信息
  console.log('当前配置：');
  console.log(`  DB_HOST: ${process.env.DB_HOST || '未设置'}`);
  console.log(`  DB_PORT: ${process.env.DB_PORT || '未设置'}`);
  console.log(`  DB_USER: ${process.env.DB_USER || '未设置'}`);
  console.log(`  DB_NAME: ${process.env.DB_NAME || '未设置'}`);
  console.log(`  DB_PASSWORD: ${process.env.DB_PASSWORD ? '***已设置***' : '未设置'}\n`);

  // 测试网络连接
  if (process.env.DB_HOST && process.env.DB_HOST !== 'localhost') {
    console.log('1. 测试网络连接...');
    try {
      const { stdout } = await execPromise(`ping -n 1 ${process.env.DB_HOST}`);
      console.log('✓ 网络连接正常\n');
    } catch (error) {
      console.log('✗ 无法 ping 通服务器，可能是网络问题或服务器不可达\n');
    }
  }

  // 测试端口连接
  console.log('2. 测试端口连接...');
  const net = require('net');
  const port = parseInt(process.env.DB_PORT || '3306');
  const host = process.env.DB_HOST || 'localhost';
  
  await new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 5000;
    
    socket.setTimeout(timeout);
    socket.once('connect', () => {
      console.log(`✓ 端口 ${port} 可访问\n`);
      socket.destroy();
      resolve();
    });
    socket.once('timeout', () => {
      console.log(`✗ 端口 ${port} 连接超时\n`);
      socket.destroy();
      resolve();
    });
    socket.once('error', (err) => {
      console.log(`✗ 端口 ${port} 连接失败: ${err.message}\n`);
      resolve();
    });
    
    socket.connect(port, host);
  });

  // 测试 MySQL 连接
  console.log('3. 测试 MySQL 连接...');
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      connectTimeout: 10000,
      authPlugins: {
        auth_gssapi_client: () => () => Buffer.alloc(0),
        caching_sha2_password: () => () => Buffer.alloc(0)
      }
    });
    
    console.log('✓ MySQL 连接成功！');
    
    // 测试查询
    const [rows] = await connection.query('SELECT VERSION() as version');
    console.log(`✓ MySQL 版本: ${rows[0].version}`);
    
    // 测试数据库是否存在
    if (process.env.DB_NAME) {
      try {
        await connection.query(`USE \`${process.env.DB_NAME}\``);
        console.log(`✓ 数据库 "${process.env.DB_NAME}" 存在且可访问`);
      } catch (err) {
        if (err.code === 'ER_BAD_DB_ERROR') {
          console.log(`✗ 数据库 "${process.env.DB_NAME}" 不存在`);
          console.log('  提示: 需要在 db4free 控制面板中创建数据库');
        } else {
          throw err;
        }
      }
    }
    
    await connection.end();
    console.log('\n✓ 所有测试通过！可以运行 npm run init-db 初始化数据库');
    
  } catch (error) {
    console.error(`✗ MySQL 连接失败: ${error.message}`);
    console.error(`  错误代码: ${error.code}\n`);
    
    if (error.code === 'ETIMEDOUT') {
      console.error('可能的原因：');
      console.error('1. 网络连接问题 - 检查网络是否正常');
      console.error('2. 防火墙阻止 - 检查防火墙设置');
      console.error('3. db4free 服务器问题 - 稍后重试');
      console.error('4. 主机地址错误 - 确认 DB_HOST 是 db4free.net');
      console.error('\n建议：');
      console.error('- 尝试在浏览器访问 https://www.db4free.net 确认服务正常');
      console.error('- 检查 .env 文件中的配置是否正确');
      console.error('- 如果使用代理，可能需要配置代理设置');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('可能的原因：');
      console.error('1. 用户名或密码错误');
      console.error('2. 用户没有远程连接权限');
      console.error('\n建议：');
      console.error('- 在 db4free 控制面板中重置密码');
      console.error('- 确认使用的是数据库用户名，不是网站登录名');
    } else if (error.code === 'ENOTFOUND') {
      console.error('可能的原因：');
      console.error('1. 主机名解析失败');
      console.error('2. DNS 配置问题');
      console.error('\n建议：');
      console.error('- 确认 DB_HOST 是 db4free.net（不是 www.db4free.net）');
      console.error('- 检查网络 DNS 设置');
    }
  }
}

testConnection();

