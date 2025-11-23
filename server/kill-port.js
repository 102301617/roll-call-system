/**
 * 停止占用指定端口的进程
 * 使用方法: node kill-port.js [端口号]
 * 默认端口: 3001
 */

const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

async function killPort(port = 3001) {
  try {
    console.log(`正在查找占用端口 ${port} 的进程...`);
    
    // Windows 命令查找占用端口的进程
    const { stdout } = await execPromise(`netstat -ano | findstr ":${port}" | findstr "LISTENING"`);
    
    if (!stdout || stdout.trim() === '') {
      console.log(`✓ 端口 ${port} 未被占用`);
      return;
    }
    
    // 提取进程 ID
    const lines = stdout.trim().split('\n');
    const pids = new Set();
    
    lines.forEach(line => {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid)) {
        pids.add(pid);
      }
    });
    
    if (pids.size === 0) {
      console.log(`✓ 端口 ${port} 未被占用`);
      return;
    }
    
    console.log(`找到 ${pids.size} 个占用端口的进程: ${Array.from(pids).join(', ')}`);
    console.log('正在停止这些进程...');
    
    // 停止每个进程
    for (const pid of pids) {
      try {
        await execPromise(`taskkill /F /PID ${pid}`);
        console.log(`✓ 已停止进程 ${pid}`);
      } catch (error) {
        console.log(`⚠️  无法停止进程 ${pid}: ${error.message}`);
      }
    }
    
    console.log(`\n✓ 端口 ${port} 已释放`);
    
  } catch (error) {
    if (error.code === 1) {
      // netstat 没有找到结果
      console.log(`✓ 端口 ${port} 未被占用`);
    } else {
      console.error(`❌ 错误: ${error.message}`);
      process.exit(1);
    }
  }
}

// 获取命令行参数
const port = process.argv[2] ? parseInt(process.argv[2]) : 3001;
killPort(port);

