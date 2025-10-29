# SQL Server 数据库访问功能

本项目已集成 SQL Server 数据库访问功能，支持在 Playwright 测试中进行数据库的增删改查操作。

## 功能特性

- ✅ **完整的 CRUD 操作**：支持创建、读取、更新、删除操作
- ✅ **连接池管理**：自动管理数据库连接，提高性能
- ✅ **参数化查询**：防止 SQL 注入攻击
- ✅ **事务支持**：确保数据操作的原子性
- ✅ **错误处理**：完善的错误处理和日志记录
- ✅ **类型安全**：完整的 TypeScript 类型支持
- ✅ **环境配置**：支持多环境数据库配置

## 快速开始

### 1. 配置数据库连接

复制 `.env.example` 文件为 `.env` 并填入您的数据库连接信息：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
DB_SERVER=your-server.database.windows.net
DB_DATABASE=your-database-name
DB_USER=your-username
DB_PASSWORD=your-password
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=false
```

### 2. 在测试中使用数据库

```typescript
import { query, execute, connectDatabase, disconnectDatabase } from '../utils/database.helper';

test.describe('我的测试', () => {
  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  test('查询数据', async () => {
    const result = await query('SELECT * FROM users WHERE id = @id', { id: 1 });
    expect(result.recordset).toHaveLength(1);
  });

  test('插入数据', async () => {
    const rowsAffected = await execute(
      'INSERT INTO users (name, email) VALUES (@name, @email)',
      { name: '测试用户', email: 'test@example.com' }
    );
    expect(rowsAffected).toBe(1);
  });
});
```

## API 参考

### 数据库工具类 (DatabaseHelper)

#### 连接管理
- `connect()` - 建立数据库连接
- `disconnect()` - 关闭数据库连接
- `isConnectionActive()` - 检查连接状态

#### 查询操作
- `executeQuery<T>(sql, params?)` - 执行 SELECT 查询
- `executeNonQuery(sql, params?)` - 执行 INSERT/UPDATE/DELETE
- `executeStoredProcedure<T>(name, params?)` - 执行存储过程

#### 事务操作
- `executeTransaction(operations)` - 在事务中执行多个操作

### 便捷方法

```typescript
import { query, execute, callProcedure, connectDatabase, disconnectDatabase } from '../utils/database.helper';

// 查询数据
const users = await query('SELECT * FROM users WHERE active = @active', { active: true });

// 执行更新
const rowsAffected = await execute('UPDATE users SET name = @name WHERE id = @id', { 
  name: '新名称', 
  id: 1 
});

// 调用存储过程
const result = await callProcedure('sp_GetUserStats', { userId: 1 });

// 连接管理
await connectDatabase();
await disconnectDatabase();
```

## 测试示例

项目包含完整的测试示例文件 `tests/database-operations.spec.ts`，演示了：

- 基本查询操作
- 数据插入（CREATE）
- 数据查询（READ）
- 数据更新（UPDATE）
- 数据删除（DELETE）
- 事务处理
- 参数化查询防注入
- 连接池状态监控

运行测试：

```bash
npx playwright test tests/database-operations.spec.ts
```

## 安全建议

1. **环境变量**：永远不要将数据库凭证硬编码在代码中
2. **参数化查询**：始终使用参数化查询防止 SQL 注入
3. **连接安全**：在生产环境中启用 SSL/TLS 加密
4. **权限控制**：为测试环境创建专用的数据库用户，限制权限范围

## 故障排除

### 连接问题
- 检查 `.env` 文件中的连接信息是否正确
- 确认数据库服务器是否可访问
- 检查防火墙和网络设置

### 权限问题
- 确认数据库用户有足够的权限
- 检查表名和列名是否正确

### 性能问题
- 调整连接池配置（`DB_POOL_MIN`, `DB_POOL_MAX`）
- 使用索引优化查询性能

## 文件结构

```
LSA_Explore/
├── config/
│   └── database.config.ts     # 数据库配置
├── utils/
│   ├── database.helper.ts     # 数据库工具类
│   └── env.helper.ts          # 环境变量工具
├── tests/
│   └── database-operations.spec.ts  # 数据库操作测试
├── .env.example               # 环境变量模板
├── .env                      # 环境变量（不提交到版本控制）
└── README-database.md        # 本文档
```