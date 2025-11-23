# 数据库认证问题解决方案

## 问题描述
如果遇到错误：`Server requests authentication using unknown plugin auth_gssapi_client`

这是因为 MySQL/MariaDB 服务器使用了客户端不支持的认证插件。

## 解决方案

### 方案 1：在数据库服务器端修改用户认证方式（推荐）

连接到你的 MySQL 数据库，执行以下 SQL 命令：

```sql
-- 查看当前用户的认证插件
SELECT user, host, plugin FROM mysql.user WHERE user = '你的用户名';

-- 修改用户使用 mysql_native_password 认证方式
ALTER USER '你的用户名'@'你的主机' IDENTIFIED WITH mysql_native_password BY '你的密码';

-- 刷新权限
FLUSH PRIVILEGES;
```

**注意：**
- 将 `你的用户名` 替换为实际的数据库用户名
- 将 `你的主机` 替换为 `%`（所有主机）或 `localhost`
- 将 `你的密码` 替换为实际的数据库密码

### 方案 2：使用支持新认证插件的客户端

如果无法修改数据库服务器配置，可以尝试：

1. 更新 mysql2 到最新版本：
```bash
cd server
npm install mysql2@latest
```

2. 或者使用其他 MySQL 客户端库

### 方案 3：使用在线数据库服务

如果使用免费在线 MySQL 数据库（如 db4free.net），通常这些服务已经配置为使用兼容的认证方式。

## 验证

修改后，重启后端服务，应该可以正常连接数据库了。

