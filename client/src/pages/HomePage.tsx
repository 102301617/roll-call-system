import { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Upload,
  message,
  Modal,
  Form,
  Switch,
  InputNumber,
  Space,
  Typography,
  Divider,
  Input,
  Row,
  Col,
  Select
} from 'antd';
import { UploadOutlined, RollbackOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { studentAPI, rollCallAPI } from '../services/api';
import type { UploadProps } from 'antd';
import './HomePage.css';

const { Title } = Typography;

interface Student {
  id?: number;
  student_id: string;
  name: string;
  major?: string;
  total_score: number;
  random_call_count: number;
}

const HomePage = () => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [sequentialIndex, setSequentialIndex] = useState(0);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [students, setStudents] = useState<Student[]>([]);
  const [startStudentId, setStartStudentId] = useState<string>('');
  const [sequentialCount, setSequentialCount] = useState<number>(1);
  const [isRandomCalling, setIsRandomCalling] = useState(false);
  const [randomCallAnimation, setRandomCallAnimation] = useState<string>('');

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const res = await studentAPI.getAllStudents();
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (error) {
      console.error('加载学生列表失败:', error);
    }
  };

  // 导入Excel
  const handleImport: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;
    try {
      const res = await studentAPI.importStudents(file as File);
      if (res.data.success) {
        message.success(`成功导入 ${res.data.count} 名学生`);
        loadStudents();
        onSuccess?.(res.data);
      }
    } catch (error: any) {
      message.error(error.response?.data?.error || '导入失败');
      onError?.(error);
    }
  };

  // 随机点名
  const handleRandomCall = async () => {
    if (students.length === 0) {
      message.warning('请先导入学生数据');
      return;
    }

    // 开始动画
    setIsRandomCalling(true);
    setSelectedStudent(null);
    
    // 创建动画效果：快速切换显示不同的学生名字
    const animationDuration = 2000; // 动画持续2秒
    const interval = 50; // 每50ms切换一次
    const steps = animationDuration / interval;
    let currentStep = 0;
    
    const animationInterval = setInterval(() => {
      if (currentStep < steps) {
        // 随机选择一个学生显示（仅用于动画效果）
        const randomIndex = Math.floor(Math.random() * students.length);
        setRandomCallAnimation(students[randomIndex].name);
        currentStep++;
      } else {
        clearInterval(animationInterval);
      }
    }, interval);

    // 在动画进行的同时请求API
    try {
      const res = await rollCallAPI.randomCall();
      
      // 等待动画结束后显示结果
      setTimeout(() => {
        if (res.data.success) {
          setSelectedStudent(res.data.data);
          setRecordModalVisible(true);
          form.setFieldsValue({
            student_id: res.data.data.student_id,
            call_type: 'random',
            is_present: true
          });
        }
        setIsRandomCalling(false);
        setRandomCallAnimation('');
      }, animationDuration);
    } catch (error: any) {
      setIsRandomCalling(false);
      setRandomCallAnimation('');
      message.error(error.response?.data?.error || '随机点名失败');
    }
  };

  // 顺序点名
  const handleSequentialCall = async () => {
    try {
      let res;
      
      if (startStudentId) {
        // 新模式：从指定学号开始，连续选择多个
        res = await rollCallAPI.sequentialCall({ 
          startStudentId, 
          count: sequentialCount 
        });
      } else {
        // 传统模式：使用索引
        res = await rollCallAPI.sequentialCall({ index: sequentialIndex });
      }
      
      if (res.data.success) {
        // 检查返回的是单个学生还是多个学生
        if (res.data.students && Array.isArray(res.data.students)) {
          // 多个学生
          setSelectedStudents(res.data.students);
          setSelectedStudent(null);
          
          // 如果有下一个学号，更新起始学号
          if (res.data.nextStudentId) {
            setStartStudentId(res.data.nextStudentId);
          }
          
          message.success(`已选择 ${res.data.students.length} 名学生`);
        } else {
          // 单个学生（兼容旧模式）
          setSelectedStudent(res.data.data);
          setSelectedStudents([]);
          setSequentialIndex(res.data.nextIndex || 0);
          setRecordModalVisible(true);
          form.setFieldsValue({
            student_id: res.data.data.student_id,
            call_type: 'sequential',
            is_present: true
          });
        }
      }
    } catch (error: any) {
      message.error(error.response?.data?.error || '顺序点名失败');
    }
  };

  // 记录点名结果
  const handleRecord = async (values: any) => {
    try {
      const res = await rollCallAPI.recordRollCall(values);
      if (res.data.success) {
        message.success('点名记录已保存');
        setRecordModalVisible(false);
        setSelectedStudent(null);
        form.resetFields();
        loadStudents();
      }
    } catch (error: any) {
      message.error(error.response?.data?.error || '保存失败');
    }
  };

  // 导出积分详单
  const handleExport = async () => {
    try {
      // 检查是否有学生数据
      if (students.length === 0) {
        message.warning('没有可导出的数据，请先导入学生');
        return;
      }

      const res = await studentAPI.exportScoreSheet();
      
      // 检查响应类型
      if (res.headers['content-type']?.includes('json')) {
        // 如果是 JSON 响应，说明出错了
        const errorData = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
        message.error(errorData.error || '导出失败');
        return;
      }
      
      // 创建 Blob
      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      // 检查 Blob 大小
      if (blob.size === 0) {
        message.error('导出的文件为空，请检查数据');
        return;
      }
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `积分详单_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      message.success('导出成功');
    } catch (error: any) {
      console.error('导出错误:', error);
      const errorMessage = error.response?.data?.error || 
                           (error.response?.data?.message) ||
                           error.message || 
                           '导出失败';
      message.error(errorMessage);
    }
  };

  return (
    <div className="home-page">
      <Title level={2}>课堂点名系统</Title>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 导入Excel */}
        <Card title="学生管理" extra={<Button onClick={handleExport}>导出积分详单</Button>}>
          <Upload
            customRequest={handleImport}
            accept=".xlsx,.xls"
            showUploadList={false}
          >
            <Button icon={<UploadOutlined />}>导入Excel学生名单</Button>
          </Upload>
          <div style={{ marginTop: 16, color: '#666' }}>
            当前学生总数: {students.length}
          </div>
        </Card>

        {/* 点名操作 */}
        <Card title="点名操作">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Space size="large">
              <Button type="primary" size="large" onClick={handleRandomCall}>
                随机点名
              </Button>
              <Button size="large" onClick={handleSequentialCall}>
                按学号顺序点名
              </Button>
            </Space>
            
            {/* 顺序点名配置 */}
            <div style={{ marginTop: 16, padding: 16, background: '#f5f5f5', borderRadius: 4 }}>
              <Typography.Text strong>顺序点名设置：</Typography.Text>
              <Row gutter={16} style={{ marginTop: 8 }}>
                <Col span={12}>
                  <Space>
                    <Typography.Text>起始学号：</Typography.Text>
                    <Select
                      placeholder="选择起始学号（留空则从当前位置开始）"
                      value={startStudentId || undefined}
                      onChange={(value) => setStartStudentId(value || '')}
                      style={{ width: 200 }}
                      allowClear
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={students.map(student => ({
                        value: student.student_id,
                        label: `${student.student_id} - ${student.name}${student.major ? ` (${student.major})` : ''}`
                      }))}
                    />
                  </Space>
                </Col>
                <Col span={12}>
                  <Space>
                    <Typography.Text>连续数量：</Typography.Text>
                    <InputNumber
                      min={1}
                      max={50}
                      value={sequentialCount}
                      onChange={(value) => setSequentialCount(value || 1)}
                      style={{ width: 100 }}
                    />
                  </Space>
                </Col>
              </Row>
              <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                提示：设置起始学号和数量后，点击"按学号顺序点名"将连续选择多个学生
              </div>
            </div>
          </Space>
        </Card>

        {/* 随机点名动画 */}
        {isRandomCalling && (
          <Card className="call-result-card random-calling">
            <div className="student-info">
              <div className="random-animation">
                <div className="spinning-wheel">🎲</div>
                <h2 className="random-name">{randomCallAnimation || '正在抽取...'}</h2>
                <div className="random-hint">随机点名中...</div>
              </div>
            </div>
          </Card>
        )}

        {/* 点名结果 - 单个学生 */}
        {selectedStudent && !selectedStudents.length && !isRandomCalling && (
          <Card className="call-result-card">
            <div className="student-info">
              <h2>{selectedStudent.name}</h2>
              <div className="student-id">学号: {selectedStudent.student_id}</div>
              {selectedStudent.major && (
                <div className="student-id">专业: {selectedStudent.major}</div>
              )}
              <div className="student-id">当前积分: {selectedStudent.total_score}</div>
            </div>
          </Card>
        )}

        {/* 点名结果 - 多个学生 */}
        {selectedStudents.length > 0 && (
          <Card title={`已选择 ${selectedStudents.length} 名学生`}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {selectedStudents.map((student, index) => (
                <Card 
                  key={student.student_id} 
                  size="small"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setSelectedStudent(student);
                    setSelectedStudents([]);
                    setRecordModalVisible(true);
                    form.setFieldsValue({
                      student_id: student.student_id,
                      call_type: 'sequential',
                      is_present: true
                    });
                  }}
                >
                  <Row gutter={16}>
                    <Col span={4}>
                      <Typography.Text strong>#{index + 1}</Typography.Text>
                    </Col>
                    <Col span={6}>
                      <Typography.Text strong>{student.name}</Typography.Text>
                    </Col>
                    <Col span={6}>
                      <Typography.Text type="secondary">学号: {student.student_id}</Typography.Text>
                    </Col>
                    <Col span={4}>
                      <Typography.Text>积分: {student.total_score}</Typography.Text>
                    </Col>
                    <Col span={4}>
                      <Button 
                        type="link" 
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudent(student);
                          setSelectedStudents([]);
                          setRecordModalVisible(true);
                          form.setFieldsValue({
                            student_id: student.student_id,
                            call_type: 'sequential',
                            is_present: true
                          });
                        }}
                      >
                        记录
                      </Button>
                    </Col>
                  </Row>
                </Card>
              ))}
            </Space>
          </Card>
        )}

        {/* 记录点名结果弹窗 */}
        <Modal
          title="记录点名结果"
          open={recordModalVisible}
          onOk={() => form.submit()}
          onCancel={() => {
            setRecordModalVisible(false);
            setSelectedStudent(null);
            form.resetFields();
          }}
          okText="保存"
          cancelText="取消"
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleRecord}
            initialValues={{ is_present: true }}
          >
            <Form.Item name="student_id" hidden>
              <input />
            </Form.Item>
            <Form.Item name="call_type" hidden>
              <input />
            </Form.Item>
            <Form.Item
              name="is_present"
              label="是否到达课堂"
              valuePropName="checked"
            >
              <Switch checkedChildren="已到" unCheckedChildren="未到" />
            </Form.Item>
            <Form.Item
              name="repeat_question_correct"
              label="是否准确重复问题"
            >
              <Switch checkedChildren="是" unCheckedChildren="否" />
            </Form.Item>
            <Form.Item
              name="answer_score"
              label="回答问题得分 (0.5-3分，0表示未回答)"
            >
              <InputNumber
                min={0}
                max={3}
                step={0.5}
                precision={1}
                style={{ width: '100%' }}
                placeholder="请输入得分"
              />
            </Form.Item>
          </Form>
        </Modal>
      </Space>
    </div>
  );
};

export default HomePage;

