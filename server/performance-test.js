/**
 * 性能测试脚本
 * 用于分析系统关键函数的性能
 * 
 * 使用方法：node performance-test.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const XLSX = require('xlsx');
const { performance } = require('perf_hooks');

// 模拟学生数据
function generateStudents(count) {
  const students = [];
  for (let i = 0; i < count; i++) {
    students.push({
      id: i + 1,
      student_id: `2021${String(i + 1).padStart(3, '0')}`,
      name: `学生${i + 1}`,
      major: '计算机科学',
      total_score: Math.random() * 100,
      random_call_count: Math.floor(Math.random() * 10)
    });
  }
  return students;
}

// 测试加权随机点名算法
function testWeightedRandomSelect(students, iterations = 1000) {
  console.log('\n=== 测试加权随机点名算法 ===');
  console.log(`学生数量: ${students.length}`);
  console.log(`测试次数: ${iterations}`);
  
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    
    // 计算权重
    const weights = students.map(student => {
      const score = Math.max(0, student.total_score);
      return 1 / (score + 1);
    });
    
    // 计算总权重
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    
    // 生成随机数
    let random = Math.random() * totalWeight;
    
    // 选择学生
    for (let j = 0; j < students.length; j++) {
      random -= weights[j];
      if (random <= 0) {
        break;
      }
    }
    
    const end = performance.now();
    times.push(end - start);
  }
  
  const avgTime = times.reduce((sum, t) => sum + t, 0) / times.length;
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  
  console.log(`平均执行时间: ${avgTime.toFixed(3)}ms`);
  console.log(`最短执行时间: ${minTime.toFixed(3)}ms`);
  console.log(`最长执行时间: ${maxTime.toFixed(3)}ms`);
  console.log(`内存占用估算: ${(students.length * 8 / 1024).toFixed(2)}KB`);
  
  return { avgTime, minTime, maxTime };
}

// 测试数据库查询
async function testDatabaseQuery(pool, iterations = 10) {
  console.log('\n=== 测试数据库查询 ===');
  console.log(`测试次数: ${iterations}`);
  
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    
    try {
      const [rows] = await pool.query(
        'SELECT * FROM students ORDER BY student_id LIMIT 1000'
      );
      const end = performance.now();
      times.push(end - start);
    } catch (error) {
      console.error('数据库查询失败:', error.message);
      return null;
    }
  }
  
  const avgTime = times.reduce((sum, t) => sum + t, 0) / times.length;
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  
  console.log(`平均执行时间: ${avgTime.toFixed(2)}ms`);
  console.log(`最短执行时间: ${minTime.toFixed(2)}ms`);
  console.log(`最长执行时间: ${maxTime.toFixed(2)}ms`);
  
  return { avgTime, minTime, maxTime };
}

// 测试Excel解析
function testExcelParsing(students, iterations = 10) {
  console.log('\n=== 测试Excel解析 ===');
  console.log(`数据行数: ${students.length}`);
  console.log(`测试次数: ${iterations}`);
  
  // 创建Excel数据
  const data = [
    ['学号', '姓名', '专业'],
    ...students.map(s => [s.student_id, s.name, s.major])
  ];
  
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, '学生');
  
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    
    const workbook2 = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook2.SheetNames[0];
    const worksheet2 = workbook2.Sheets[sheetName];
    const data2 = XLSX.utils.sheet_to_json(worksheet2, { header: 1 });
    
    const end = performance.now();
    times.push(end - start);
  }
  
  const avgTime = times.reduce((sum, t) => sum + t, 0) / times.length;
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  
  console.log(`平均执行时间: ${avgTime.toFixed(2)}ms`);
  console.log(`最短执行时间: ${minTime.toFixed(2)}ms`);
  console.log(`最长执行时间: ${maxTime.toFixed(2)}ms`);
  console.log(`文件大小: ${(buffer.length / 1024).toFixed(2)}KB`);
  
  return { avgTime, minTime, maxTime };
}

// 生成性能报告
function generateReport(results) {
  console.log('\n=== 性能分析报告 ===');
  console.log('\n函数执行时间排名：');
  
  const sorted = Object.entries(results)
    .filter(([_, v]) => v !== null)
    .sort((a, b) => b[1].avgTime - a[1].avgTime);
  
  sorted.forEach(([name, data], index) => {
    console.log(`${index + 1}. ${name}: ${data.avgTime.toFixed(2)}ms`);
  });
  
  console.log('\n消耗最大的函数：');
  if (sorted.length > 0) {
    const [name, data] = sorted[0];
    console.log(`  ${name}`);
    console.log(`  平均执行时间: ${data.avgTime.toFixed(2)}ms`);
    console.log(`  占总处理时间比例: 最高`);
  }
}

// 主函数
async function main() {
  console.log('开始性能测试...\n');
  
  const results = {};
  
  // 测试不同数据量
  const testSizes = [100, 500, 1000];
  
  for (const size of testSizes) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`测试数据量: ${size} 名学生`);
    console.log('='.repeat(50));
    
    const students = generateStudents(size);
    
    // 测试加权随机点名
    const randomResult = testWeightedRandomSelect(students, 100);
    results[`随机点名(${size})`] = randomResult;
    
    // 测试Excel解析
    const excelResult = testExcelParsing(students, 5);
    results[`Excel解析(${size})`] = excelResult;
  }
  
  // 测试数据库查询
  try {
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
    
    const dbResult = await testDatabaseQuery(pool, 5);
    results['数据库查询'] = dbResult;
    
    await pool.end();
  } catch (error) {
    console.error('\n数据库连接失败，跳过数据库测试');
    console.error('错误:', error.message);
  }
  
  // 生成报告
  generateReport(results);
  
  console.log('\n性能测试完成！');
}

// 运行测试
main().catch(console.error);

