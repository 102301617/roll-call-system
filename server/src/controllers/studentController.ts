import { Request, Response } from 'express';
import { StudentModel } from '../models/Student';
import { parseExcelFile } from '../utils/excelParser';
import * as XLSX from 'xlsx';

// 导入学生
export async function importStudents(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请上传Excel文件' });
    }

    const students = parseExcelFile(req.file.buffer);
    await StudentModel.importStudents(students);

    res.json({ 
      success: true, 
      message: `成功导入 ${students.length} 名学生`,
      count: students.length 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '导入失败' });
  }
}

// 获取所有学生
export async function getAllStudents(req: Request, res: Response) {
  try {
    const students = await StudentModel.getAllStudents();
    res.json({ success: true, data: students });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取学生列表失败' });
  }
}

// 获取积分排名
export async function getRanking(req: Request, res: Response) {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const students = await StudentModel.getRanking(limit);
    res.json({ success: true, data: students });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取排名失败' });
  }
}

// 导出积分详单
export async function exportScoreSheet(req: Request, res: Response) {
  try {
    console.log('开始导出积分详单...');
    
    // 获取数据
    const data = await StudentModel.getAllStudentsForExport();
    console.log(`获取到 ${data?.length || 0} 条数据`);
    
    if (!data || data.length === 0) {
      return res.status(400).json({ error: '没有可导出的数据，请先导入学生' });
    }
    
    // 确保数据格式正确 - 简化处理
    const formattedData = data.map((row: any) => {
      // 处理可能的字段名（中文或英文）
      const studentId = row.学号 || row.student_id || '';
      const name = row.姓名 || row.name || '';
      const major = row.专业 || row.major || '';
      const callCount = row.随机点名次数 || row.random_call_count || 0;
      const totalScore = row.总积分 || row.total_score || 0;
      
      // 确保数字类型正确
      const numCallCount = typeof callCount === 'number' ? callCount : Number(callCount) || 0;
      const numTotalScore = typeof totalScore === 'number' 
        ? parseFloat(totalScore.toFixed(2)) 
        : parseFloat(String(totalScore || 0));
      
      return {
        '学号': String(studentId),
        '姓名': String(name),
        '专业': String(major || ''),
        '随机点名次数': numCallCount,
        '总积分': parseFloat(numTotalScore.toFixed(2))
      };
    });
    
    console.log('数据格式化完成，开始创建 Excel...');
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    
    // 设置列宽（可选）
    if (worksheet['!cols']) {
      worksheet['!cols'] = [
        { wch: 15 }, // 学号
        { wch: 10 }, // 姓名
        { wch: 20 }, // 专业
        { wch: 15 }, // 随机点名次数
        { wch: 10 }  // 总积分
      ];
    }
    
    XLSX.utils.book_append_sheet(workbook, worksheet, '积分详单');
    
    console.log('开始生成 Excel 文件...');
    
    // 生成Excel文件 - 使用最简化的选项
    let buffer: Buffer;
    try {
      buffer = XLSX.write(workbook, { 
        type: 'buffer', 
        bookType: 'xlsx'
      }) as Buffer;
    } catch (writeError: any) {
      console.error('XLSX.write 错误:', writeError);
      // 尝试使用 base64 然后转换
      const base64 = XLSX.write(workbook, { 
        type: 'base64', 
        bookType: 'xlsx'
      });
      buffer = Buffer.from(base64, 'base64');
    }
    
    console.log(`Excel 文件生成成功，大小: ${buffer.length} 字节`);
    
    // 确保 buffer 是有效的
    if (!buffer || buffer.length === 0) {
      throw new Error('生成的 Excel 文件为空');
    }
    
    // 设置响应头 - 在发送响应之前设置
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent('积分详单.xlsx')}`);
    res.setHeader('Content-Length', buffer.length.toString());
    
    // 发送响应
    res.end(buffer);
    console.log('导出完成');
  } catch (error: any) {
    console.error('导出积分详单错误:', error);
    console.error('错误堆栈:', error.stack);
    
    // 如果响应头已经发送，不能再次设置
    if (!res.headersSent) {
      res.status(500).json({ 
        error: error.message || '导出失败',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
}

