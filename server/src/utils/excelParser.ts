import * as XLSX from 'xlsx';

export interface ExcelStudent {
  student_id: string;
  name: string;
  major?: string;
}

/**
 * 解析Excel文件
 * 支持格式：第一行为表头（学号、姓名、专业），后续行为数据
 */
export function parseExcelFile(buffer: Buffer): ExcelStudent[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // 转换为JSON格式
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
  
  if (data.length < 2) {
    throw new Error('Excel文件至少需要包含表头和数据行');
  }

  // 获取表头
  const headers = data[0].map((h: any) => String(h).trim().toLowerCase());
  
  // 查找列索引
  const studentIdIndex = findColumnIndex(headers, ['学号', 'student_id', 'studentid', 'id']);
  const nameIndex = findColumnIndex(headers, ['姓名', 'name', '名字']);
  const majorIndex = findColumnIndex(headers, ['专业', 'major', '专业名称']);
  
  if (studentIdIndex === -1 || nameIndex === -1) {
    throw new Error('Excel文件必须包含"学号"和"姓名"列');
  }

  // 解析数据
  const students: ExcelStudent[] = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;
    
    const studentId = String(row[studentIdIndex] || '').trim();
    const name = String(row[nameIndex] || '').trim();
    
    if (studentId && name) {
      students.push({
        student_id: studentId,
        name: name,
        major: majorIndex !== -1 ? String(row[majorIndex] || '').trim() : undefined
      });
    }
  }

  return students;
}

/**
 * 查找列索引（支持多个可能的列名）
 */
function findColumnIndex(headers: string[], possibleNames: string[]): number {
  for (const name of possibleNames) {
    const index = headers.findIndex(h => h.includes(name.toLowerCase()) || name.toLowerCase().includes(h));
    if (index !== -1) return index;
  }
  return -1;
}

