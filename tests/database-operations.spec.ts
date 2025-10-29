import { test, expect } from '@playwright/test';
import { dbHelper, query, execute, connectDatabase, disconnectDatabase } from '../utils/database.helper';

// 测试数据接口
interface TestUser {
  id?: number;
  username: string;
  email: string;
  created_at?: Date;
}

interface TestQuestion {
  id?: number;
  question_text: string;
  learning_type: string;
  is_active: boolean;
  created_at?: Date;
}

test.describe('数据库操作测试', () => {
  const testUsers: TestUser[] = [];
  const testQuestions: TestQuestion[] = [];

  test.beforeAll(async () => {
    // 建立数据库连接
    await connectDatabase();
    console.log('测试开始：数据库连接已建立');
  });

  /*
  test.afterAll(async () => {
    // 清理所有测试数据
    try {
      // 清理测试用户
      for (const user of testUsers) {
        if (user.id) {
          await execute('DELETE FROM test_users WHERE id = @id', { id: user.id });
        }
      }
      
      // 清理测试问题
      for (const question of testQuestions) {
        if (question.id) {
          await execute('DELETE FROM test_questions WHERE id = @id', { id: question.id });
        }
      }
      
      console.log('测试结束：测试数据已清理');
    } catch (error) {
      console.error('清理测试数据时出错:', error);
    } finally {
      // 关闭数据库连接
      await disconnectDatabase();
      console.log('测试结束：数据库连接已关闭');
    }
  });
  */

  test.beforeEach(async () => {
    // 每个测试前的准备工作
    console.log('开始新的测试用例');
  });

  test.afterEach(async () => {
    // 每个测试后的清理工作
    console.log('测试用例完成');
  });

  test('应该能够执行简单的查询', async () => {
    // 测试基本查询功能
    const result = await query('select * from [dbo].[EmployeeMaster_Basic] where JobCode = 1220 ');
    
    expect(result.recordset).toHaveLength(273);
  });

  /*
  test('应该能够创建测试表', async () => {
    // 创建测试用户表
    await execute(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='test_users' AND xtype='U')
      CREATE TABLE test_users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(50) NOT NULL,
        email NVARCHAR(100) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    // 创建测试问题表
    await execute(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='test_questions' AND xtype='U')
      CREATE TABLE test_questions (
        id INT IDENTITY(1,1) PRIMARY KEY,
        question_text NVARCHAR(500) NOT NULL,
        learning_type NVARCHAR(50) NOT NULL,
        is_active BIT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `);

    console.log('测试表创建成功');
  });

  test('应该能够插入数据（CREATE）', async () => {
    // 插入测试用户
    const userResult = await execute(`
      INSERT INTO test_users (username, email) 
      OUTPUT INSERTED.id, INSERTED.username, INSERTED.email, INSERTED.created_at
      VALUES (@username, @email)
    `, {
      username: 'test_user_1',
      email: 'test1@example.com'
    });

    expect(userResult).toBe(1);

    // 获取插入的用户信息
    const userQuery = await query<TestUser>('SELECT * FROM test_users WHERE username = @username', {
      username: 'test_user_1'
    });

    expect(userQuery.recordset).toHaveLength(1);
    const insertedUser = userQuery.recordset[0];
    expect(insertedUser.username).toBe('test_user_1');
    expect(insertedUser.email).toBe('test1@example.com');
    expect(insertedUser.id).toBeDefined();
    expect(insertedUser.created_at).toBeInstanceOf(Date);

    // 保存到测试数据数组用于清理
    testUsers.push(insertedUser);

    // 插入测试问题
    const questionResult = await execute(`
      INSERT INTO test_questions (question_text, learning_type, is_active) 
      OUTPUT INSERTED.id, INSERTED.question_text, INSERTED.learning_type, INSERTED.is_active, INSERTED.created_at
      VALUES (@question_text, @learning_type, @is_active)
    `, {
      question_text: '这是一个测试问题？',
      learning_type: 'Visual',
      is_active: true
    });

    expect(questionResult).toBe(1);

    // 获取插入的问题信息
    const questionQuery = await query<TestQuestion>('SELECT * FROM test_questions WHERE question_text = @question_text', {
      question_text: '这是一个测试问题？'
    });

    expect(questionQuery.recordset).toHaveLength(1);
    const insertedQuestion = questionQuery.recordset[0];
    expect(insertedQuestion.question_text).toBe('这是一个测试问题？');
    expect(insertedQuestion.learning_type).toBe('Visual');
    expect(insertedQuestion.is_active).toBe(true);
    expect(insertedQuestion.id).toBeDefined();
    expect(insertedQuestion.created_at).toBeInstanceOf(Date);

    // 保存到测试数据数组用于清理
    testQuestions.push(insertedQuestion);
  });

  test('应该能够查询数据（READ）', async () => {
    // 先插入一些测试数据
    const user1 = await execute(`
      INSERT INTO test_users (username, email) 
      OUTPUT INSERTED.id
      VALUES (@username, @email)
    `, {
      username: 'test_user_read_1',
      email: 'read1@example.com'
    });

    const user2 = await execute(`
      INSERT INTO test_users (username, email) 
      OUTPUT INSERTED.id
      VALUES (@username, @email)
    `, {
      username: 'test_user_read_2',
      email: 'read2@example.com'
    });

    // 查询所有用户
    const allUsers = await query<TestUser>('SELECT * FROM test_users WHERE username LIKE @pattern ORDER BY created_at DESC', {
      pattern: 'test_user_read_%'
    });

    expect(allUsers.recordset.length).toBeGreaterThanOrEqual(2);
    
    // 验证查询结果
    const usernames = allUsers.recordset.map(user => user.username);
    expect(usernames).toContain('test_user_read_1');
    expect(usernames).toContain('test_user_read_2');

    // 保存用于清理
    testUsers.push(...allUsers.recordset);

    // 测试分页查询
    const pagedUsers = await query<TestQuestion>(`
      SELECT * FROM test_users 
      WHERE username LIKE @pattern 
      ORDER BY created_at DESC 
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `, {
      pattern: 'test_user_read_%',
      offset: 0,
      limit: 1
    });

    expect(pagedUsers.recordset).toHaveLength(1);
  });

  test('应该能够更新数据（UPDATE）', async () => {
    // 先插入测试数据
    const insertResult = await execute(`
      INSERT INTO test_users (username, email) 
      OUTPUT INSERTED.id
      VALUES (@username, @email)
    `, {
      username: 'test_user_update',
      email: 'update@example.com'
    });

    // 获取插入的用户ID
    const userQuery = await query<TestUser>('SELECT id FROM test_users WHERE username = @username', {
      username: 'test_user_update'
    });
    const userId = userQuery.recordset[0].id;

    // 更新用户信息
    const updateResult = await execute(`
      UPDATE test_users 
      SET email = @new_email, username = @new_username 
      WHERE id = @id
    `, {
      id: userId,
      new_email: 'updated@example.com',
      new_username: 'test_user_updated'
    });

    expect(updateResult).toBe(1);

    // 验证更新结果
    const updatedUser = await query<TestUser>('SELECT * FROM test_users WHERE id = @id', {
      id: userId
    });

    expect(updatedUser.recordset).toHaveLength(1);
    expect(updatedUser.recordset[0].username).toBe('test_user_updated');
    expect(updatedUser.recordset[0].email).toBe('updated@example.com');

    // 保存用于清理
    testUsers.push(updatedUser.recordset[0]);
  });

  test('应该能够删除数据（DELETE）', async () => {
    // 先插入测试数据
    const insertResult = await execute(`
      INSERT INTO test_users (username, email) 
      OUTPUT INSERTED.id
      VALUES (@username, @email)
    `, {
      username: 'test_user_delete',
      email: 'delete@example.com'
    });

    // 获取插入的用户ID
    const userQuery = await query<TestUser>('SELECT id FROM test_users WHERE username = @username', {
      username: 'test_user_delete'
    });
    const userId = userQuery.recordset[0].id;

    // 验证数据存在
    const beforeDelete = await query<TestUser>('SELECT * FROM test_users WHERE id = @id', {
      id: userId
    });
    expect(beforeDelete.recordset).toHaveLength(1);

    // 删除数据
    const deleteResult = await execute('DELETE FROM test_users WHERE id = @id', {
      id: userId
    });

    expect(deleteResult).toBe(1);

    // 验证数据已删除
    const afterDelete = await query<TestUser>('SELECT * FROM test_users WHERE id = @id', {
      id: userId
    });
    expect(afterDelete.recordset).toHaveLength(0);
  });

  test('应该能够使用事务', async () => {
    await dbHelper.executeTransaction(async (transaction) => {
      // 在事务中插入多个相关记录
      const request1 = transaction.request();
      request1.input('username', 'transaction_user_1');
      request1.input('email', 'trans1@example.com');
      await request1.query(`
        INSERT INTO test_users (username, email) 
        OUTPUT INSERTED.id
        VALUES (@username, @email)
      `);

      const request2 = transaction.request();
      request2.input('username', 'transaction_user_2');
      request2.input('email', 'trans2@example.com');
      await request2.query(`
        INSERT INTO test_users (username, email) 
        OUTPUT INSERTED.id
        VALUES (@username, @email)
      `);
    });

    // 验证事务中的数据
    const transactionUsers = await query<TestUser>('SELECT * FROM test_users WHERE username LIKE @pattern', {
      pattern: 'transaction_user_%'
    });

    expect(transactionUsers.recordset).toHaveLength(2);
    
    // 保存用于清理
    testUsers.push(...transactionUsers.recordset);
  });

  test('应该能够处理参数化查询防止SQL注入', async () => {
    // 测试恶意输入
    const maliciousInput = "'; DROP TABLE test_users; --";
    
    // 使用参数化查询应该安全处理
    const result = await query<TestUser>('SELECT * FROM test_users WHERE username = @username', {
      username: maliciousInput
    });

    // 应该返回空结果而不是执行恶意SQL
    expect(result.recordset).toHaveLength(0);
    
    // 验证表仍然存在
    const tableCheck = await query('SELECT COUNT(*) as count FROM test_users');
    expect(tableCheck.recordset[0].count).toBeGreaterThanOrEqual(0);
  });

  test('应该能够获取连接池状态', async () => {
    const poolStatus = dbHelper.getPoolStatus();
    
    expect(poolStatus).not.toBeNull();
    expect(poolStatus?.connected).toBe(true);
    expect(poolStatus?.poolExists).toBe(true);
    expect(poolStatus?.isConnected).toBe(true);
  });*/

});