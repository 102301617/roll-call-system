import pool from '../config/database';

export interface RollCallRecord {
  id?: number;
  student_id: string;
  call_type: 'random' | 'sequential';
  is_present: boolean;
  repeat_question_score: number;
  answer_question_score: number;
  total_score_change: number;
  created_at?: Date;
}

export class RollCallRecordModel {
  // 创建点名记录
  static async createRecord(record: RollCallRecord): Promise<number> {
    const [result] = await pool.query(
      `INSERT INTO roll_call_records 
      (student_id, call_type, is_present, repeat_question_score, answer_question_score, total_score_change) 
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        record.student_id,
        record.call_type,
        record.is_present,
        record.repeat_question_score,
        record.answer_question_score,
        record.total_score_change
      ]
    ) as any[];
    return (result as any).insertId;
  }

  // 获取学生的点名记录
  static async getRecordsByStudentId(studentId: string): Promise<RollCallRecord[]> {
    const [rows] = await pool.query(
      'SELECT * FROM roll_call_records WHERE student_id = ? ORDER BY created_at DESC',
      [studentId]
    ) as any[];
    return rows as RollCallRecord[];
  }

  // 获取所有点名记录
  static async getAllRecords(limit: number = 100): Promise<RollCallRecord[]> {
    const [rows] = await pool.query(
      'SELECT * FROM roll_call_records ORDER BY created_at DESC LIMIT ?',
      [limit]
    ) as any[];
    return rows as RollCallRecord[];
  }
}

