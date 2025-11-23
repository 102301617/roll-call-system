# 项目结构说明

## 目录结构

```
roll-call-system/
├── server/                 # 后端服务
│   ├── src/
│   │   ├── config/        # 配置文件
│   │   │   └── database.ts # 数据库连接配置
│   │   ├── controllers/    # 控制器（处理请求）
│   │   │   ├── studentController.ts      # 学生相关接口
│   │   │   └── rollCallController.ts      # 点名相关接口
│   │   ├── models/         # 数据模型
│   │   │   ├── Student.ts                 # 学生模型
│   │   │   └── RollCallRecord.ts          # 点名记录模型
│   │   ├── routes/         # 路由定义
│   │   │   ├── index.ts                   # 路由入口
│   │   │   ├── studentRoutes.ts           # 学生路由
│   │   │   └── rollCallRoutes.ts          # 点名路由
│   │   ├── utils/          # 工具函数
│   │   │   ├── excelParser.ts             # Excel解析
│   │   │   ├── randomCall.ts              # 随机点名算法
│   │   │   └── scoreCalculator.ts         # 积分计算
│   │   └── app.ts          # 应用入口
│   ├── database/           # 数据库脚本
│   │   └── init.sql        # 初始化SQL
│   ├── .env.example        # 环境变量示例
│   ├── package.json        # 后端依赖
│   └── tsconfig.json       # TypeScript配置
│
├── client/                 # 前端应用
│   ├── src/
│   │   ├── components/     # 组件
│   │   │   └── AppHeader.tsx              # 顶部导航栏
│   │   ├── pages/          # 页面
│   │   │   ├── HomePage.tsx               # 首页（点名功能）
│   │   │   ├── HomePage.css               # 首页样式
│   │   │   └── RankingPage.tsx            # 排名页面
│   │   ├── services/       # API服务
│   │   │   └── api.ts                     # API接口定义
│   │   ├── App.tsx         # 应用主组件
│   │   ├── App.css         # 应用样式
│   │   ├── main.tsx        # 入口文件
│   │   └── index.css       # 全局样式
│   ├── index.html          # HTML模板
│   ├── package.json        # 前端依赖
│   ├── tsconfig.json       # TypeScript配置
│   └── vite.config.ts      # Vite配置
│
├── README.md               # 项目说明
├── SETUP.md                # 安装配置指南
├── USAGE.md                # 使用说明
├── PROJECT_STRUCTURE.md    # 项目结构说明（本文件）
├── package.json            # 根目录依赖（用于同时启动前后端）
└── .gitignore             # Git忽略文件

```

## 核心文件说明

### 后端核心文件

1. **server/src/app.ts**
   - Express 应用入口
   - 配置中间件和路由
   - 启动服务器

2. **server/src/config/database.ts**
   - MySQL 数据库连接池配置
   - 使用环境变量管理连接信息

3. **server/src/models/Student.ts**
   - 学生数据模型
   - 提供学生 CRUD 操作
   - 积分更新和排名查询

4. **server/src/models/RollCallRecord.ts**
   - 点名记录模型
   - 记录每次点名的详细信息

5. **server/src/utils/randomCall.ts**
   - 加权随机点名算法
   - 顺序点名逻辑

6. **server/src/utils/scoreCalculator.ts**
   - 积分计算逻辑
   - 根据出勤、回答问题等计算积分变化

7. **server/src/utils/excelParser.ts**
   - Excel 文件解析
   - 支持多种表头格式

### 前端核心文件

1. **client/src/App.tsx**
   - 应用主组件
   - 路由配置

2. **client/src/pages/HomePage.tsx**
   - 点名功能主页面
   - Excel 导入、随机点名、顺序点名
   - 点名结果记录

3. **client/src/pages/RankingPage.tsx**
   - 积分排名展示
   - 图表可视化
   - 排名表格

4. **client/src/services/api.ts**
   - API 接口封装
   - 统一管理前后端通信

## 技术栈

### 后端
- **Node.js + Express**: Web 框架
- **TypeScript**: 类型安全
- **MySQL2**: 数据库驱动
- **Multer**: 文件上传处理
- **XLSX**: Excel 文件处理

### 前端
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Ant Design**: UI 组件库
- **React Router**: 路由管理
- **ECharts**: 数据可视化
- **Axios**: HTTP 请求
- **Vite**: 构建工具

## 数据库设计

### students 表
- 存储学生基本信息
- 记录总积分和随机点名次数

### roll_call_records 表
- 存储每次点名的详细记录
- 记录出勤、回答问题等得分情况

## API 接口

### 学生相关
- `POST /api/students/import` - 导入学生
- `GET /api/students` - 获取所有学生
- `GET /api/students/ranking` - 获取排名
- `GET /api/students/export` - 导出积分详单

### 点名相关
- `GET /api/roll-call/random` - 随机点名
- `GET /api/roll-call/sequential` - 顺序点名
- `POST /api/roll-call/record` - 记录点名结果
- `GET /api/roll-call/records` - 获取点名记录

## 开发流程

1. **环境配置**: 配置数据库连接信息
2. **数据库初始化**: 运行 SQL 脚本创建表
3. **安装依赖**: 运行 `npm run install:all`
4. **启动开发**: 运行 `npm run dev`
5. **导入数据**: 通过前端导入 Excel 文件
6. **开始使用**: 进行点名和积分管理

## 扩展建议

1. **用户认证**: 添加登录功能
2. **权限管理**: 区分教师和学生角色
3. **数据备份**: 定期备份数据库
4. **统计分析**: 更详细的数据分析功能
5. **移动端适配**: 响应式设计优化
6. **实时通知**: WebSocket 实时更新

