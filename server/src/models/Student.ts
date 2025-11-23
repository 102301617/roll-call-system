import pool from '../config/database';

export interface Student {
  id?: number;
  student_id: string;
  name: string;
  major?: string;
  total_score: number;
  random_call_count: number;
  created_at?: Date;
  updated_at?: Date;
}

export class StudentModel {
  // 批量导入学生
  static async importStudents(students: Omit<Student, 'id' | 'total_score' | 'random_call_count' | 'created_at' | 'updated_at'>[]) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const values = students.map(s => [s.student_id, s.name, s.major || '']);
      const sql = `
        INSERT INTO students (student_id, name, major) 
        VALUES ?
        ON DUPLICATE KEY UPDATE name = VALUES(name), major = VALUES(major)
      `;
      
      await connection.query(sql, [values]);
      await connection.commit();
      
      return { success: true, count: students.length };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // 获取所有学生
  static async getAllStudents(): Promise<Student[]> {
    const [rows] = await pool.query(
      `SELECT 
        id,
        student_id,
        name,
        major,
        COALESCE(total_score, 0) as total_score,
        COALESCE(random_call_count, 0) as random_call_count,
        created_at,
        updated_at
      FROM students 
      ORDER BY student_id`
    ) as any[];
    return rows as Student[];
  }

  // 根据学号获取学生
  static async getStudentByStudentId(studentId: string): Promise<Student | null> {
    const [rows] = await pool.query(
      'SELECT * FROM students WHERE student_id = ?',
      [studentId]
    ) as any[];
    return (rows[0] as Student) || null;
  }

  // 更新学生积分
  static async updateScore(studentId: string, scoreChange: number, isRandomCall: boolean = false) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      // 更新积分
      await connection.query(
        'UPDATE students SET total_score = total_score + ? WHERE student_id = ?',
        [scoreChange, studentId]
      );
      
      // 如果是随机点名，增加随机点名次数
      if (isRandomCall) {
        await connection.query(
          'UPDATE students SET random_call_count = random_call_count + 1 WHERE student_id = ?',
          [studentId]
        );
      }
      
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // 获取积分排名
  static async getRanking(limit: number = 10): Promise<Student[]> {
    const [rows] = await pool.query(
      'SELECT * FROM students ORDER BY total_score DESC, random_call_count ASC LIMIT ?',
      [limit]
    ) as any[];
    return rows as Student[];
  }

  // 获取所有学生用于导出
  static async getAllStudentsForExport() {
    const [rows] = await pool.query(
      `SELECT 
        student_id as '学号',
        name as '姓名',
        COALESCE(major, '') as '专业',
        COALESCE(random_call_count, 0) as '随机点名次数',
        COALESCE(total_score, 0) as '总积分'
      FROM students 
      ORDER BY total_score DESC`
    ) as any[];
    return rows;
  }
}

