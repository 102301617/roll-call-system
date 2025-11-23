/**
 * 初始化示例数据脚本
 * 在数据库中插入一些测试用的学生数据和点名记录
 * 
 * 使用方法：
 * 1. 确保数据库已初始化（已运行 npm run init-db）
 * 2. 运行: npm run init-sample-data
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function initSampleData() {
  let connection;
  let pool;
  
  try {
    console.log('正在连接数据库...');
    
    // 创建数据库连接池
    pool = mysql.createPool({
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
      AND table_name IN ('students', 'roll_call_records')
    `, [process.env.DB_NAME || 'student_message']);

    if (tables[0].count < 2) {
      console.error('❌ 数据表不存在，请先运行: npm run init-db');
      process.exit(1);
    }

    // 检查是否已有数据
    const [existingStudents] = await connection.query('SELECT COUNT(*) as count FROM students');
    if (existingStudents[0].count > 0) {
      console.log(`⚠️  数据库中已有 ${existingStudents[0].count} 名学生`);
      console.log('是否要清空现有数据并重新初始化？(这将删除所有现有数据)');
      console.log('如果不想清空，请按 Ctrl+C 取消，然后手动管理数据');
      console.log('继续执行将清空现有数据...\n');
      
      // 等待 3 秒让用户有机会取消
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // 清空现有数据
      await connection.query('DELETE FROM roll_call_records');
      await connection.query('DELETE FROM students');
      console.log('✓ 已清空现有数据\n');
    }

    // 示例学生数据
    const sampleStudents = [
      { student_id: '2021001', name: '张三', major: '计算机科学' },
      { student_id: '2021002', name: '李四', major: '软件工程' },
      { student_id: '2021003', name: '王五', major: '数据科学' },
      { student_id: '2021004', name: '赵六', major: '人工智能' },
      { student_id: '2021005', name: '钱七', major: '计算机科学' },
      { student_id: '2021006', name: '孙八', major: '软件工程' },
      { student_id: '2021007', name: '周九', major: '数据科学' },
      { student_id: '2021008', name: '吴十', major: '人工智能' },
      { student_id: '2021009', name: '郑十一', major: '计算机科学' },
      { student_id: '2021010', name: '王十二', major: '软件工程' },
      { student_id: '2021011', name: '李十三', major: '数据科学' },
      { student_id: '2021012', name: '张十四', major: '人工智能' },
      { student_id: '2021013', name: '刘十五', major: '计算机科学' },
      { student_id: '2021014', name: '陈十六', major: '软件工程' },
      { student_id: '2021015', name: '杨十七', major: '数据科学' }
    ];

    console.log('正在插入示例学生数据...');
    
    // 插入学生数据
    const studentValues = sampleStudents.map(s => [s.student_id, s.name, s.major || '']);
    await connection.query(`
      INSERT INTO students (student_id, name, major) 
      VALUES ?
      ON DUPLICATE KEY UPDATE name = VALUES(name), major = VALUES(major)
    `, [studentValues]);

    console.log(`✓ 已插入 ${sampleStudents.length} 名学生\n`);

    // 生成一些示例点名记录（模拟最近的点名活动）
    console.log('正在生成示例点名记录...');
    
    const sampleRecords = [];
    const callTypes = ['random', 'sequential'];
    const now = new Date();
    
    // 为前 10 名学生生成一些历史点名记录
    for (let i = 0; i < 10; i++) {
      const student = sampleStudents[i];
      
      // 为每个学生生成 3-5 条历史记录
      const recordCount = 3 + Math.floor(Math.random() * 3);
      
      for (let j = 0; j < recordCount; j++) {
        const daysAgo = Math.floor(Math.random() * 30); // 过去 30 天内的随机日期
        const recordDate = new Date(now);
        recordDate.setDate(recordDate.getDate() - daysAgo);
        
        const isPresent = Math.random() > 0.2; // 80% 出勤率
        const repeatScore = isPresent ? (Math.random() > 0.5 ? 0.5 : -1) : 0;
        const answerScore = isPresent ? (Math.random() > 0.3 ? (0.5 + Math.random() * 2.5) : 0) : 0;
        
        // 计算积分变化
        const scoreChange = (isPresent ? 1 : 0) + repeatScore + answerScore;
        
        sampleRecords.push([
          student.student_id,
          callTypes[Math.floor(Math.random() * callTypes.length)],
          isPresent ? 1 : 0,
          repeatScore,
          answerScore,
          scoreChange,
          recordDate
        ]);
      }
    }

    if (sampleRecords.length > 0) {
      await connection.query(`
        INSERT INTO roll_call_records 
        (student_id, call_type, is_present, repeat_question_score, answer_question_score, total_score_change, created_at)
        VALUES ?
      `, [sampleRecords]);

      // 更新学生的总积分和随机点名次数
      await connection.query(`
        UPDATE students s
        SET 
          total_score = (
            SELECT COALESCE(SUM(total_score_change), 0)
            FROM roll_call_records r
            WHERE r.student_id = s.student_id
          ),
          random_call_count = (
            SELECT COUNT(*)
            FROM roll_call_records r
            WHERE r.student_id = s.student_id AND r.call_type = 'random'
          )
      `);

      console.log(`✓ 已生成 ${sampleRecords.length} 条点名记录\n`);
    }

    // 显示统计信息
    const [stats] = await connection.query(`
      SELECT 
        COUNT(*) as total_students,
        SUM(total_score) as total_scores,
        AVG(total_score) as avg_score,
        MAX(total_score) as max_score
      FROM students
    `);

    console.log('=== 数据初始化完成 ===\n');
    console.log('统计信息：');
    console.log(`  学生总数: ${stats[0].total_students}`);
    console.log(`  总积分: ${parseFloat(stats[0].total_scores || 0).toFixed(2)}`);
    console.log(`  平均积分: ${parseFloat(stats[0].avg_score || 0).toFixed(2)}`);
    console.log(`  最高积分: ${parseFloat(stats[0].max_score || 0).toFixed(2)}\n`);

    // 显示积分排名前 5 的学生
    const [topStudents] = await connection.query(`
      SELECT student_id, name, major, total_score, random_call_count
      FROM students
      ORDER BY total_score DESC
      LIMIT 5
    `);

    console.log('积分排名前 5 名：');
    topStudents.forEach((student, index) => {
      console.log(`  ${index + 1}. ${student.name} (${student.student_id}) - 积分: ${parseFloat(student.total_score || 0).toFixed(2)}, 随机点名: ${student.random_call_count} 次`);
    });

    console.log('\n✓ 示例数据初始化成功！');
    console.log('现在可以启动应用程序测试功能了：npm run dev');
    
  } catch (error) {
    console.error('❌ 数据初始化失败：');
    console.error(error.message);
    console.error(`错误代码: ${error.code}\n`);
    
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.error('提示：数据表不存在，请先运行: npm run init-db');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('提示：数据库认证失败，请检查 .env 文件中的用户名和密码');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      connection.release();
    }
    if (pool) {
      await pool.end();
    }
  }
}

// 运行初始化
initSampleData();

