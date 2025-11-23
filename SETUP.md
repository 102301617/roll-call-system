# 安装和配置指南

## 前置要求

- Node.js (版本 14 或更高)
- npm 或 yarn
- MySQL 数据库（可以使用免费在线数据库）

## 步骤 1: 安装依赖

在项目根目录运行：

```bash
npm run install:all
```

或者分别安装：

```bash
# 安装根目录依赖
npm install

# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

## 步骤 2: 配置数据库

### 选项 A: 使用免费在线 MySQL 数据库

推荐使用以下免费 MySQL 服务之一：
- [Free MySQL Hosting](https://www.freemysqlhosting.net/)
- [db4free](https://www.db4free.net/about.php)
- [FreeSQLdatabase](https://www.freesqldatabase.com)

注册并创建数据库后，获取以下信息：
- 主机地址 (Host)
- 端口 (Port，通常是 3306)
- 用户名 (Username)
- 密码 (Password)
- 数据库名 (Database Name)

### 选项 B: 使用本地 MySQL

如果本地已安装 MySQL，可以直接使用。

## 步骤 3: 配置环境变量

1. 复制 `server/.env.example` 为 `server/.env`
2. 编辑 `server/.env`，填入数据库连接信息：

```env
DB_HOST=your_host
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database
PORT=3001
```

## 步骤 4: 初始化数据库

1. 使用 MySQL 客户端连接到你的数据库
2. 运行 `server/database/init.sql` 中的 SQL 脚本

或者使用命令行：

```bash
mysql -h your_host -u your_username -p your_database < server/database/init.sql
```

## 步骤 5: 启动项目

### 开发模式（同时启动前后端）

在项目根目录运行：

```bash
npm run dev
```

### 分别启动

**启动后端：**
```bash
cd server
npm run dev
```

**启动前端：**
```bash
cd client
npm start
```

## 访问应用

- 前端应用: http://localhost:3000
- 后端API: http://localhost:3001
- 健康检查: http://localhost:3001/health

## 准备 Excel 文件

Excel 文件应包含以下列（第一行为表头）：
- 学号
- 姓名
- 专业（可选）

示例：

| 学号 | 姓名 | 专业 |
|------|------|------|
| 2021001 | 张三 | 计算机科学 |
| 2021002 | 李四 | 软件工程 |

保存为 `.xlsx` 或 `.xls` 格式。

## 常见问题

### 1. 数据库连接失败

- 检查 `.env` 文件中的数据库配置是否正确
- 确认数据库服务是否运行
- 检查防火墙设置

### 2. 端口被占用

- 修改 `server/.env` 中的 `PORT` 值
- 修改 `client/vite.config.ts` 中的端口配置

### 3. 导入 Excel 失败

- 确保 Excel 文件包含"学号"和"姓名"列
- 检查文件格式是否为 `.xlsx` 或 `.xls`
- 确保第一行为表头

