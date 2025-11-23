# db4free 认证问题解决方案

## 错误信息
```
Access denied for user 'skj123'@'你的IP' (using password: YES)
```

## 解决步骤

### 步骤 1: 登录 db4free 控制面板

1. 访问 https://www.db4free.net
2. 使用你的**网站账户**登录（不是数据库用户名）
3. 进入控制面板

### 步骤 2: 检查数据库用户信息

在 db4free 控制面板中：

1. **查看数据库用户名**
   - 确认你的数据库用户名是 `skj123`
   - 注意：数据库用户名可能与网站登录名不同

2. **重置数据库密码**
   - 找到 "Change Password" 或 "Reset Password" 选项
   - 设置一个新密码
   - **重要**：记住这个新密码，更新到 `.env` 文件中

### 步骤 3: 检查用户权限

在 db4free 控制面板中检查：

1. **远程连接权限**
   - 确认用户是否有远程连接权限
   - db4free 默认可能只允许本地连接
   - 查看是否有 "Allow Remote Access" 选项

2. **IP 白名单**
   - 某些情况下，db4free 可能需要添加 IP 白名单
   - 你的当前 IP: `112.49.6.123`
   - 在控制面板中查看是否有 IP 白名单设置

### 步骤 4: 使用 phpMyAdmin 验证

如果可以通过网站登录 phpMyAdmin：

1. 在 db4free 控制面板中点击 "phpMyAdmin"
2. 尝试使用用户名 `skj123` 和密码登录
3. 如果 phpMyAdmin 可以登录，说明凭据正确
4. 如果 phpMyAdmin 也无法登录，说明密码错误

### 步骤 5: 创建新用户（如果可能）

如果无法重置密码，可以尝试：

1. 在 db4free 控制面板中创建新的数据库用户
2. 给新用户分配数据库权限
3. 更新 `.env` 文件使用新用户

### 步骤 6: 更新 .env 文件

重置密码后，更新 `server/.env` 文件：

```env
DB_HOST=db4free.net
DB_PORT=3306
DB_USER=skj123
DB_PASSWORD=新密码
DB_NAME=student_message
PORT=3001
DB_SSL=false
```

### 步骤 7: 重新测试

更新密码后，重新运行：

```bash
npm run test-db
```

## 常见问题

### Q: 数据库用户名和网站登录名有什么区别？

A: 
- **网站登录名**：用于登录 db4free.net 网站
- **数据库用户名**：用于连接 MySQL 数据库
- 两者可能相同，也可能不同
- 在控制面板中查看实际的数据库用户名

### Q: 如何确认数据库用户名？

A:
1. 登录 db4free 控制面板
2. 查看 "Database Users" 或 "MySQL Users" 部分
3. 确认你的数据库用户名

### Q: 如果无法重置密码怎么办？

A:
1. 联系 db4free 支持
2. 或者创建新的数据库和用户
3. 或者考虑使用其他免费 MySQL 服务

## 验证清单

- [ ] 已登录 db4free 控制面板
- [ ] 已确认数据库用户名是 `skj123`
- [ ] 已重置数据库密码
- [ ] 已更新 `.env` 文件中的密码
- [ ] 已检查远程连接权限
- [ ] 已重新运行 `npm run test-db` 测试

