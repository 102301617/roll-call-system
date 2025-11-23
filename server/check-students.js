/**
 * 检查数据库中的学生数据
 * 用于诊断随机点名失败的问题
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function checkStudents() {
  let connection;
  
  try {
    console.log('=== 检查学生数据 ===\n');
    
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

    // 检查表是否存在
    const [tables] = await connection.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = ? 
      AND table_name = 'students'
    `, [process.env.DB_NAME || 'roll_call_db']);

    if (tables[0].count === 0) {
      console.error('❌ students 表不存在！');
      console.error('请先运行: npm run init-db\n');
      process.exit(1);
    }

    console.log('✓ students 表存在\n');

    // 检查学生数量
    const [countResult] = await connection.query('SELECT COUNT(*) as count FROM students');
    const studentCount = countResult[0].count;
    
    console.log(`学生总数: ${studentCount}\n`);

    if (studentCount === 0) {
      console.error('❌ 数据库中没有学生数据！');
      console.error('请执行以下操作之一：');
      console.error('1. 导入 Excel 文件（在前端页面）');
      console.error('2. 运行示例数据初始化: npm run init-sample-data\n');
      process.exit(1);
    }

    // 显示前 5 个学生
    const [students] = await connection.query(`
      SELECT 
        student_id,
        name,
        major,
        COALESCE(total_score, 0) as total_score,
        COALESCE(random_call_count, 0) as random_call_count
      FROM students 
      ORDER BY student_id 
      LIMIT 5
    `);

    console.log('前 5 个学生：');
    students.forEach((student, index) => {
      console.log(`  ${index + 1}. ${student.name} (${student.student_id})`);
      console.log(`     专业: ${student.major || '未设置'}`);
      console.log(`     积分: ${parseFloat(student.total_score || 0).toFixed(2)}`);
      console.log(`     随机点名次数: ${student.random_call_count}`);
    });

    // 检查数据完整性
    const [nullScoreCount] = await connection.query(`
      SELECT COUNT(*) as count 
      FROM students 
      WHERE total_score IS NULL OR random_call_count IS NULL
    `);

    if (nullScoreCount[0].count > 0) {
      console.log(`\n⚠️  警告: 有 ${nullScoreCount[0].count} 名学生的积分或点名次数为 NULL`);
      console.log('建议运行以下 SQL 修复：');
      console.log('UPDATE students SET total_score = 0 WHERE total_score IS NULL;');
      console.log('UPDATE students SET random_call_count = 0 WHERE random_call_count IS NULL;\n');
    }

    console.log('\n✓ 学生数据检查完成');
    console.log('如果随机点名仍然失败，请检查后端日志获取详细错误信息');
    
  } catch (error) {
    console.error('❌ 检查失败：');
    console.error(error.message);
    console.error(`错误代码: ${error.code}\n`);
    
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.error('提示：数据表不存在，请先运行: npm run init-db');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('提示：数据库认证失败，请检查 .env 文件');
    } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNREFUSED') {
      console.error('提示：无法连接到数据库服务器');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

checkStudents();

