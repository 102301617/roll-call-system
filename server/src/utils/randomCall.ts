import { Student } from '../models/Student';

/**
 * 加权随机点名算法
 * 总积分越高，被点到的概率越低
 * 使用反比例函数计算权重：weight = 1 / (score + 1)
 */
export function weightedRandomSelect(students: Student[]): Student {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  // 计算每个学生的权重（积分越低，权重越高）
  const weights = students.map(student => {
    const score = Math.max(0, student.total_score); // 确保非负
    return 1 / (score + 1); // 反比例函数，积分越高权重越低
  });

  // 计算总权重
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  // 生成随机数
  let random = Math.random() * totalWeight;

  // 根据权重选择学生
  for (let i = 0; i < students.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return students[i];
    }
  }

  // 如果由于浮点数精度问题没有选中，返回最后一个
  return students[students.length - 1];
}

/**
 * 按学号顺序点名
 */
export function sequentialSelect(students: Student[], currentIndex: number): { student: Student; nextIndex: number } {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  const index = currentIndex % students.length;
  const nextIndex = (currentIndex + 1) % students.length;

  return {
    student: students[index],
    nextIndex
  };
}

/**
 * 从指定学号开始，按学号顺序选择多个学生
 * @param students 学生列表（已按学号排序）
 * @param startStudentId 起始学号
 * @param count 连续数量
 */
export function sequentialSelectFromId(
  students: Student[], 
  startStudentId: string, 
  count: number = 1
): { students: Student[]; nextStudentId: string | null } {
  if (students.length === 0) {
    throw new Error('学生列表为空');
  }

  if (count <= 0) {
    throw new Error('连续数量必须大于0');
  }

  // 找到起始学号的位置
  let startIndex = -1;
  for (let i = 0; i < students.length; i++) {
    if (students[i].student_id === startStudentId) {
      startIndex = i;
      break;
    }
  }

  if (startIndex === -1) {
    throw new Error(`未找到学号为 ${startStudentId} 的学生`);
  }

  // 选择连续的学生
  const selectedStudents: Student[] = [];
  for (let i = 0; i < count && (startIndex + i) < students.length; i++) {
    selectedStudents.push(students[startIndex + i]);
  }

  // 计算下一个学生的学号（如果还有更多学生）
  const nextIndex = startIndex + count;
  const nextStudentId = nextIndex < students.length ? students[nextIndex].student_id : null;

  return {
    students: selectedStudents,
    nextStudentId
  };
}

