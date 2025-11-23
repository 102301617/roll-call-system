import { Request, Response } from 'express';
import { StudentModel } from '../models/Student';
import { RollCallRecordModel } from '../models/RollCallRecord';
import { weightedRandomSelect, sequentialSelect, sequentialSelectFromId } from '../utils/randomCall';
import { calculateScoreChange } from '../utils/scoreCalculator';

// 随机点名
export async function randomCall(req: Request, res: Response) {
  try {
    const students = await StudentModel.getAllStudents();
    
    if (students.length === 0) {
      return res.status(400).json({ error: '学生列表为空，请先导入学生' });
    }

    // 确保 total_score 不为 null
    const studentsWithScore = students.map(student => ({
      ...student,
      total_score: student.total_score ?? 0,
      random_call_count: student.random_call_count ?? 0
    }));

    const selectedStudent = weightedRandomSelect(studentsWithScore);
    res.json({ 
      success: true, 
      data: selectedStudent 
    });
  } catch (error: any) {
    console.error('随机点名错误:', error);
    res.status(500).json({ error: error.message || '随机点名失败' });
  }
}

// 顺序点名
export async function sequentialCall(req: Request, res: Response) {
  try {
    const students = await StudentModel.getAllStudents();
    
    if (students.length === 0) {
      return res.status(400).json({ error: '学生列表为空，请先导入学生' });
    }

    // 支持两种模式：
    // 1. 传统模式：使用 index 参数
    // 2. 新模式：使用 startStudentId 和 count 参数
    const startStudentId = req.query.startStudentId as string;
    const count = parseInt(req.query.count as string) || 1;

    if (startStudentId) {
      // 新模式：从指定学号开始，连续选择多个学生
      const { students: selectedStudents, nextStudentId } = sequentialSelectFromId(
        students, 
        startStudentId, 
        count
      );
      
      res.json({ 
        success: true, 
        data: selectedStudents.length === 1 ? selectedStudents[0] : selectedStudents,
        students: selectedStudents,
        nextStudentId,
        count: selectedStudents.length
      });
    } else {
      // 传统模式：使用索引
      const currentIndex = parseInt(req.query.index as string) || 0;
      const { student, nextIndex } = sequentialSelect(students, currentIndex);
      
      res.json({ 
        success: true, 
        data: student,
        nextIndex 
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || '顺序点名失败' });
  }
}

// 记录点名结果
export async function recordRollCall(req: Request, res: Response) {
  try {
    const { 
      student_id, 
      call_type, 
      is_present, 
      repeat_question_correct, 
      answer_score 
    } = req.body;

    if (!student_id || !call_type) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 验证学生是否存在
    const student = await StudentModel.getStudentByStudentId(student_id);
    if (!student) {
      return res.status(404).json({ error: '学生不存在' });
    }

    // 计算积分变化
    const scoreChange = calculateScoreChange({
      isPresent: is_present || false,
      repeatQuestionCorrect: repeat_question_correct !== undefined ? repeat_question_correct : null,
      answerScore: answer_score || 0
    });

    // 更新学生积分
    await StudentModel.updateScore(
      student_id, 
      scoreChange, 
      call_type === 'random'
    );

    // 创建点名记录
    const recordId = await RollCallRecordModel.createRecord({
      student_id,
      call_type: call_type as 'random' | 'sequential',
      is_present: is_present || false,
      repeat_question_score: repeat_question_correct === true ? 0.5 : (repeat_question_correct === false ? -1 : 0),
      answer_question_score: answer_score || 0,
      total_score_change: scoreChange
    });

    // 获取更新后的学生信息
    const updatedStudent = await StudentModel.getStudentByStudentId(student_id);

    res.json({ 
      success: true, 
      message: '点名记录已保存',
      data: {
        recordId,
        student: updatedStudent,
        scoreChange
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || '记录点名结果失败' });
  }
}

// 获取点名记录
export async function getRollCallRecords(req: Request, res: Response) {
  try {
    const studentId = req.query.student_id as string;
    
    if (studentId) {
      const records = await RollCallRecordModel.getRecordsByStudentId(studentId);
      res.json({ success: true, data: records });
    } else {
      const limit = parseInt(req.query.limit as string) || 100;
      const records = await RollCallRecordModel.getAllRecords(limit);
      res.json({ success: true, data: records });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || '获取点名记录失败' });
  }
}

