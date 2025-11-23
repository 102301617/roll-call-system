/**
 * 测试导出功能
 * 用于诊断导出失败的问题
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const XLSX = require('xlsx');

async function testExport() {
  let connection;
  
  try {
    console.log('=== 测试导出功能 ===\n');
    
    // 创建数据库连接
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
      authPlugins: {
        auth_gssapi_client: () => () => Buffer.alloc(0),
        caching_sha2_password: () => () => Buffer.alloc(0)
      },
      connectTimeout: 30000
    });
    
    connection = await pool.getConnection();
    console.log('✓ 数据库连接成功\n');

    // 获取数据
    console.log('1. 获取学生数据...');
    const [rows] = await connection.query(
      `SELECT 
        student_id as '学号',
        name as '姓名',
        COALESCE(major, '') as '专业',
        COALESCE(random_call_count, 0) as '随机点名次数',
        COALESCE(total_score, 0) as '总积分'
      FROM students 
      ORDER BY total_score DESC`
    );
    
    console.log(`✓ 获取到 ${rows.length} 条数据\n`);
    
    if (rows.length === 0) {
      console.error('❌ 没有数据可导出');
      process.exit(1);
    }

    // 显示前 3 条数据
    console.log('前 3 条数据示例：');
    rows.slice(0, 3).forEach((row, index) => {
      console.log(`  ${index + 1}.`, row);
    });
    console.log('');

    // 格式化数据
    console.log('2. 格式化数据...');
    const formattedData = rows.map((row) => {
      return {
        '学号': String(row.学号 || ''),
        '姓名': String(row.姓名 || ''),
        '专业': String(row.专业 || ''),
        '随机点名次数': Number(row.随机点名次数 || 0),
        '总积分': Number(parseFloat(String(row.总积分 || 0)).toFixed(2))
      };
    });
    console.log('✓ 数据格式化完成\n');

    // 创建 Excel
    console.log('3. 创建 Excel 文件...');
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    XLSX.utils.book_append_sheet(workbook, worksheet, '积分详单');
    console.log('✓ Excel 工作簿创建成功\n');

    // 生成文件
    console.log('4. 生成 Excel 文件...');
    try {
      const buffer = XLSX.write(workbook, { 
        type: 'buffer', 
        bookType: 'xlsx'
      });
      console.log(`✓ Excel 文件生成成功，大小: ${buffer.length} 字节\n`);
      
      // 保存到文件测试
      const fs = require('fs');
      const path = require('path');
      const testFile = path.join(__dirname, 'test-export.xlsx');
      fs.writeFileSync(testFile, buffer);
      console.log(`✓ 测试文件已保存到: ${testFile}\n`);
      console.log('✓ 所有测试通过！导出功能应该正常工作\n');
      
    } catch (error) {
      console.error('❌ Excel 文件生成失败:');
      console.error('  错误:', error.message);
      console.error('  堆栈:', error.stack);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ 测试失败：');
    console.error('  错误:', error.message);
    console.error('  错误代码:', error.code);
    console.error('  堆栈:', error.stack);
    process.exit(1);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

testExport();

