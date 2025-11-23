# db4free.net 数据库配置指南

## 1. 创建 .env 文件

在 `server` 目录下创建 `.env` 文件，填入你的 db4free 数据库信息：

```env
# db4free.net 数据库配置
DB_HOST=db4free.net
DB_PORT=3306
DB_USER=你的db4free用户名
DB_PASSWORD=你的db4free密码
DB_NAME=你的数据库名
PORT=3001

# SSL 配置（如果需要）
DB_SSL=false
```

## 2. db4free 连接信息示例

db4free.net 的连接信息通常如下：
- **主机**: `db4free.net`
- **端口**: `3306`
- **用户名**: 你在 db4free 注册时创建的用户名
- **密码**: 你在 db4free 设置的密码
- **数据库名**: 你在 db4free 创建的数据库名称

## 3. 初始化数据库

在 db4free 的 phpMyAdmin 或使用 MySQL 客户端执行 `server/database/init.sql` 中的 SQL 语句。

### 方法 1：使用 phpMyAdmin（推荐）

1. 登录 db4free.net
2. 点击 "phpMyAdmin" 链接
3. 选择你的数据库
4. 点击 "SQL" 标签
5. 复制 `server/database/init.sql` 的内容并执行

### 方法 2：使用命令行

```bash
mysql -h db4free.net -u 你的用户名 -p 你的数据库名 < server/database/init.sql
```

## 4. 解决认证问题

如果遇到 `auth_gssapi_client` 错误，在 db4free 的 phpMyAdmin 中执行：

```sql
-- 查看当前用户的认证插件
SELECT user, host, plugin FROM mysql.user WHERE user = '你的用户名';

-- 修改为 mysql_native_password（如果当前不是）
ALTER USER '你的用户名'@'%' IDENTIFIED WITH mysql_native_password BY '你的密码';

-- 刷新权限
FLUSH PRIVILEGES;
```

**注意**：db4free 可能不允许修改用户认证方式。如果无法修改，代码中已经添加了兼容性处理。

## 5. 常见问题

### 问题 1: 连接超时
- 检查网络连接
- 确认 db4free 服务是否正常
- 增加连接超时时间（已在代码中设置为 60 秒）

### 问题 2: 认证失败
- 确认用户名和密码正确
- 检查是否需要在 db4free 控制面板中允许远程连接

### 问题 3: 数据库不存在
- 在 db4free 控制面板中创建数据库
- 确认数据库名称与 .env 文件中的一致

## 6. 测试连接

创建 `.env` 文件后，重启后端服务：

```bash
npm run dev
```

如果看到 "🚀 服务器运行在 http://localhost:3001"，说明连接成功！

## 7. db4free 限制说明

- 数据库大小限制：通常为 200MB
- 连接数限制：有限制
- 性能：免费服务，性能可能较慢
- 稳定性：适合开发和测试，不建议用于生产环境

