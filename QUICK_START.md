# 快速开始指南

## 5分钟快速启动

### 1. 安装依赖（2分钟）

```bash
# 进入项目目录
cd roll-call-system

# 安装所有依赖
npm run install:all
```

### 2. 配置数据库（1分钟）

1. 选择一个免费 MySQL 数据库服务：
   - [db4free.net](https://www.db4free.net/) - 推荐
   - [Free MySQL Hosting](https://www.freemysqlhosting.net/)

2. 注册并创建数据库，获取连接信息

3. 复制 `server/.env.example` 为 `server/.env`，填入数据库信息：

```env
DB_HOST=你的主机地址
DB_PORT=3306
DB_USER=你的用户名
DB_PASSWORD=你的密码
DB_NAME=你的数据库名
PORT=3001
```

### 3. 初始化数据库（1分钟）

使用 MySQL 客户端执行 `server/database/init.sql` 中的 SQL 语句。

或者使用命令行：

```bash
mysql -h 你的主机 -u 你的用户名 -p 你的数据库名 < server/database/init.sql
```

### 4. 启动项目（1分钟）

```bash
# 在项目根目录运行
npm run dev
```

### 5. 开始使用

1. 打开浏览器访问：http://localhost:3000
2. 准备一个 Excel 文件（包含学号、姓名、专业列）
3. 点击"导入Excel学生名单"
4. 开始点名！

## 测试数据

如果需要测试，可以创建一个简单的 Excel 文件：

| 学号 | 姓名 | 专业 |
|------|------|------|
| 2021001 | 张三 | 计算机科学 |
| 2021002 | 李四 | 软件工程 |
| 2021003 | 王五 | 数据科学 |
| 2021004 | 赵六 | 人工智能 |

保存为 `students.xlsx` 即可导入。

## 常见问题快速解决

### 问题1: 数据库连接失败
- 检查 `.env` 文件中的配置
- 确认数据库服务是否运行
- 检查网络连接

### 问题2: 端口被占用
- 修改 `server/.env` 中的 `PORT` 值
- 修改 `client/vite.config.ts` 中的端口

### 问题3: 导入 Excel 失败
- 确保 Excel 文件包含"学号"和"姓名"列
- 检查文件格式（.xlsx 或 .xls）
- 确保第一行为表头

### 问题4: 依赖安装失败
- 尝试清除缓存：`npm cache clean --force`
- 删除 `node_modules` 重新安装
- 检查 Node.js 版本（需要 14+）

## 下一步

- 查看 [USAGE.md](./USAGE.md) 了解详细使用说明
- 查看 [SETUP.md](./SETUP.md) 了解详细配置
- 查看 [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) 了解项目结构

