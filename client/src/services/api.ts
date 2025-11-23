import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
});

// 学生相关API
export const studentAPI = {
  // 导入学生
  importStudents: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/students/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // 获取所有学生
  getAllStudents: () => api.get('/students'),

  // 获取积分排名
  getRanking: (limit: number = 10) => api.get(`/students/ranking?limit=${limit}`),

  // 导出积分详单
  exportScoreSheet: () => api.get('/students/export', { responseType: 'blob' })
};

// 点名相关API
export const rollCallAPI = {
  // 随机点名
  randomCall: () => api.get('/roll-call/random'),

  // 顺序点名（支持两种模式）
  sequentialCall: (options?: { index?: number; startStudentId?: string; count?: number }) => {
    const params = new URLSearchParams();
    if (options?.startStudentId) {
      params.append('startStudentId', options.startStudentId);
      if (options.count) params.append('count', options.count.toString());
    } else if (options?.index !== undefined) {
      params.append('index', options.index.toString());
    }
    return api.get(`/roll-call/sequential?${params.toString()}`);
  },

  // 记录点名结果
  recordRollCall: (data: {
    student_id: string;
    call_type: 'random' | 'sequential';
    is_present: boolean;
    repeat_question_correct?: boolean;
    answer_score?: number;
  }) => api.post('/roll-call/record', data),

  // 获取点名记录
  getRollCallRecords: (studentId?: string, limit?: number) => {
    const params = new URLSearchParams();
    if (studentId) params.append('student_id', studentId);
    if (limit) params.append('limit', limit.toString());
    return api.get(`/roll-call/records?${params.toString()}`);
  }
};

export default api;

