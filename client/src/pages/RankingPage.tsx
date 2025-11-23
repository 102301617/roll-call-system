import { useState, useEffect } from 'react';
import { Card, Table, Button, message, Select } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { studentAPI } from '../services/api';
import type { ColumnsType } from 'antd/es/table';

interface Student {
  id?: number;
  student_id: string;
  name: string;
  major?: string;
  total_score: number;
  random_call_count: number;
}

const RankingPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [chartLimit, setChartLimit] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRanking();
  }, [chartLimit]);

  const loadRanking = async () => {
    setLoading(true);
    try {
      const res = await studentAPI.getRanking(50); // 获取前50名用于表格
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载排名失败');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<Student> = [
    {
      title: '排名',
      key: 'rank',
      width: 80,
      render: (_, __, index) => index + 1
    },
    {
      title: '学号',
      dataIndex: 'student_id',
      key: 'student_id',
      width: 150
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 120
    },
    {
      title: '专业',
      dataIndex: 'major',
      key: 'major',
      width: 200
    },
    {
      title: '总积分',
      dataIndex: 'total_score',
      key: 'total_score',
      width: 120,
      sorter: (a, b) => a.total_score - b.total_score,
      defaultSortOrder: 'descend'
    },
    {
      title: '随机点名次数',
      dataIndex: 'random_call_count',
      key: 'random_call_count',
      width: 150,
      sorter: (a, b) => a.random_call_count - b.random_call_count
    }
  ];

  // 准备图表数据
  const chartData = students.slice(0, chartLimit);
  const chartOption = {
    title: {
      text: '积分排名TOP' + chartLimit,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['总积分', '随机点名次数'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: chartData.map(s => s.name),
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '积分',
        position: 'left'
      },
      {
        type: 'value',
        name: '点名次数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '总积分',
        type: 'bar',
        data: chartData.map(s => s.total_score),
        itemStyle: {
          color: '#5470c6'
        }
      },
      {
        name: '随机点名次数',
        type: 'line',
        yAxisIndex: 1,
        data: chartData.map(s => s.random_call_count),
        itemStyle: {
          color: '#91cc75'
        }
      }
    ]
  };

  return (
    <div>
      <Card
        title={
          <span>
            <BarChartOutlined /> 积分排名
          </span>
        }
        extra={
          <Select
            value={chartLimit}
            onChange={setChartLimit}
            style={{ width: 120 }}
          >
            <Select.Option value={5}>TOP 5</Select.Option>
            <Select.Option value={10}>TOP 10</Select.Option>
            <Select.Option value={20}>TOP 20</Select.Option>
          </Select>
        }
      >
        <ReactECharts
          option={chartOption}
          style={{ height: '400px', width: '100%' }}
        />
      </Card>

      <Card title="完整排名列表" style={{ marginTop: 24 }}>
        <Table
          columns={columns}
          dataSource={students}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`
          }}
        />
      </Card>
    </div>
  );
};

export default RankingPage;

