# 课堂随机点名系统

一个支持随机和按学号顺序两种模式的课堂点名系统，具有积分排名和可视化功能。

## 功能特性

- ✅ 从Excel文件导入学生名单（学号、姓名、专业）
- ✅ 支持随机点名和按学号顺序点名
- ✅ 数据库存储点名信息
- ✅ 积分排名及可视化（柱形图/折线图）
- ✅ 导出积分详单
- ✅ 智能积分规则：
  - 初始积分为0
  - 每点到一次且到达课堂，积分+1
  - 回答问题有额外加分/扣分机制
  - 总积分越高，被随机点到的概率越低

## 技术栈

### 后端
- Node.js + Express + TypeScript
- MySQL（支持免费在线数据库）
- xlsx（Excel文件处理）

### 前端
- React + TypeScript
- Ant Design（UI组件库）
- ECharts（数据可视化）
- axios（HTTP请求）

## 快速开始

详细安装配置请参考 [QUICK_START.md](./QUICK_START.md)

### 1. 安装依赖

```bash
npm run install:all
```

### 2. 配置数据库

复制 `server/.env.example` 为 `server/.env`，编辑并填入数据库连接信息：

```env
DB_HOST=your_host
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database
PORT=3001
```

**推荐使用免费在线 MySQL 数据库：**
- [db4free.net](https://www.db4free.net/)
- [Free MySQL Hosting](https://www.freemysqlhosting.net/)
- [FreeSQLdatabase](https://www.freesqldatabase.com)

### 3. 初始化数据库

运行数据库初始化脚本 `server/database/init.sql`

### 4. 启动项目

```bash
npm run dev
```

- 前端应用：http://localhost:3000
- 后端服务：http://localhost:3001
- 健康检查：http://localhost:3001/health

## 项目结构

```
.
├── server/          # 后端服务
│   ├── src/
│   │   ├── routes/  # 路由
│   │   ├── controllers/ # 控制器
│   │   ├── models/  # 数据模型
│   │   ├── utils/   # 工具函数
│   │   └── app.ts   # 应用入口
│   ├── database/    # 数据库脚本
│   └── package.json
├── client/          # 前端应用
│   ├── src/
│   │   ├── components/ # 组件
│   │   ├── pages/      # 页面
│   │   ├── services/  # API服务
│   │   └── App.tsx    # 应用入口
│   └── package.json
└── README.md
```

## 使用说明

1. **导入学生名单**：点击"导入Excel"按钮，选择包含学号、姓名、专业的Excel文件
2. **随机点名**：点击"随机点名"按钮，系统会根据积分权重随机选择学生
3. **顺序点名**：点击"按学号顺序点名"按钮，按学号顺序依次点名
4. **记录出勤**：点名后标记学生是否到达课堂
5. **回答问题**：记录学生回答问题的表现，系统自动计算积分
6. **查看排名**：在排名页面查看积分排名和可视化图表
7. **导出数据**：导出包含所有学生积分详情的Excel文件

## 积分规则

- 初始积分：0
- 出勤加分：每点到一次且到达课堂，积分+1
- 重复问题：准确重复问题+0.5分，否则-1分
- 回答问题：根据表现加0.5-3分
- 随机点名权重：总积分越高，被随机点到的概率越低

## 文档

- [快速开始指南](./QUICK_START.md) - 5分钟快速启动
- [详细安装配置](./SETUP.md) - 完整的安装和配置说明
- [使用说明](./USAGE.md) - 详细的功能使用指南
- [项目结构](./PROJECT_STRUCTURE.md) - 代码结构和架构说明

## API 接口

### 学生管理
- `POST /api/students/import` - 导入学生（Excel文件）
- `GET /api/students` - 获取所有学生
- `GET /api/students/ranking?limit=10` - 获取积分排名
- `GET /api/students/export` - 导出积分详单（Excel）

### 点名功能
- `GET /api/roll-call/random` - 随机点名
- `GET /api/roll-call/sequential?index=0` - 顺序点名
- `POST /api/roll-call/record` - 记录点名结果
- `GET /api/roll-call/records?student_id=xxx&limit=100` - 获取点名记录

## 开发

### 单独启动

```bash
# 启动后端
cd server
npm run dev

# 启动前端（新终端）
cd client
npm start
```

### 构建生产版本

```bash
npm run build
```

## 特性说明

### 加权随机点名算法

系统使用反比例函数实现加权随机选择：
- 权重公式：`weight = 1 / (score + 1)`
- 积分为 0 的学生权重最高
- 积分越高，被选中的概率越低
- 确保积分较低的学生有更多被点到的机会

### 积分计算规则

```
总积分变化 = 出勤分 + 重复问题分 + 回答问题分

其中：
- 出勤分：到达课堂 +1，未到 0
- 重复问题分：准确重复 +0.5，不准确 -1，未记录 0
- 回答问题分：0-3 分（根据表现）
```

## 许可证

MIT

