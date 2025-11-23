import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 根路径
app.get('/', (req, res) => {
  res.json({ 
    message: '课堂点名系统后端 API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
      students: '/api/students',
      rollCall: '/api/roll-call'
    },
    frontend: 'http://localhost:3000'
  });
});

// 路由
app.use('/api', routes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '课堂点名系统后端服务运行正常' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📊 健康检查: http://localhost:${PORT}/health`);
});

export default app;

