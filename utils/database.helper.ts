import sql from 'mssql';
import { databaseConfig, validateDatabaseConfig } from '../config/database.config';

export interface QueryResult<T = any> {
  recordset: T[];
  rowsAffected: number[];
  returnValue?: any;
}

export interface QueryParams {
  [key: string]: any;
}

export class DatabaseHelper {
  private pool: sql.ConnectionPool | null = null;
  private isConnected = false;

  /**
   * 建立数据库连接
   */
  async connect(): Promise<void> {
    try {
      validateDatabaseConfig();
      
      if (this.isConnected && this.pool) {
        return;
      }

      this.pool = new sql.ConnectionPool(databaseConfig);
      await this.pool.connect();
      this.isConnected = true;
      
      console.log('数据库连接成功');
    } catch (error) {
      console.error('数据库连接失败:', error);
      throw error;
    }
  }

  /**
   * 关闭数据库连接
   */
  async disconnect(): Promise<void> {
    try {
      if (this.pool && this.isConnected) {
        await this.pool.close();
        this.pool = null;
        this.isConnected = false;
        console.log('数据库连接已关闭');
      }
    } catch (error) {
      console.error('关闭数据库连接时出错:', error);
      throw error;
    }
  }

  /**
   * 执行查询操作（SELECT）
   */
  async executeQuery<T = any>(
    sqlQuery: string, 
    params?: QueryParams
  ): Promise<QueryResult<T>> {
    await this.ensureConnected();
    
    try {
      const request = this.pool!.request();
      
      // 添加参数
      if (params) {
        Object.keys(params).forEach(key => {
          request.input(key, params[key]);
        });
      }

      const result = await request.query(sqlQuery);
      return {
        recordset: result.recordset,
        rowsAffected: result.rowsAffected,
        returnValue: (result as any).returnValue
      };
    } catch (error) {
      console.error('执行查询失败:', error);
      throw error;
    }
  }

  /**
   * 执行非查询操作（INSERT/UPDATE/DELETE）
   */
  async executeNonQuery(
    sqlQuery: string, 
    params?: QueryParams
  ): Promise<number> {
    await this.ensureConnected();
    
    try {
      const request = this.pool!.request();
      
      // 添加参数
      if (params) {
        Object.keys(params).forEach(key => {
          request.input(key, params[key]);
        });
      }

      const result = await request.query(sqlQuery);
      return result.rowsAffected[0] || 0;
    } catch (error) {
      console.error('执行非查询操作失败:', error);
      throw error;
    }
  }

  /**
   * 执行存储过程
   */
  async executeStoredProcedure<T = any>(
    procedureName: string, 
    params?: QueryParams
  ): Promise<QueryResult<T>> {
    await this.ensureConnected();
    
    try {
      const request = this.pool!.request();
      
      // 添加参数
      if (params) {
        Object.keys(params).forEach(key => {
          request.input(key, params[key]);
        });
      }

      const result = await request.execute(procedureName);
      return {
        recordset: result.recordset,
        rowsAffected: result.rowsAffected,
        returnValue: (result as any).returnValue
      };
    } catch (error) {
      console.error('执行存储过程失败:', error);
      throw error;
    }
  }

  /**
   * 在事务中执行多个操作
   */
  async executeTransaction(operations: (transaction: sql.Transaction) => Promise<void>): Promise<void> {
    await this.ensureConnected();
    
    const transaction = new sql.Transaction(this.pool!);
    
    try {
      await transaction.begin();
      await operations(transaction);
      await transaction.commit();
      console.log('事务执行成功');
    } catch (error) {
      await transaction.rollback();
      console.error('事务执行失败，已回滚:', error);
      throw error;
    }
  }

  /**
   * 检查数据库连接状态
   */
  isConnectionActive(): boolean {
    return this.isConnected && this.pool !== null;
  }

  /**
   * 确保数据库已连接
   */
  private async ensureConnected(): Promise<void> {
    if (!this.isConnected || !this.pool) {
      await this.connect();
    }
  }

  /**
   * 获取连接池状态
   */
  getPoolStatus() {
    if (!this.pool) {
      return null;
    }
    
    return {
      connected: this.isConnected,
      // 注意：mssql 连接池的某些属性可能不可用，这里提供基本状态
      poolExists: !!this.pool,
      isConnected: this.isConnected,
    };
  }
}

// 创建单例实例
export const dbHelper = new DatabaseHelper();

// 便捷方法
export async function connectDatabase(): Promise<void> {
  await dbHelper.connect();
}

export async function disconnectDatabase(): Promise<void> {
  await dbHelper.disconnect();
}

export async function query<T = any>(sql: string, params?: QueryParams): Promise<QueryResult<T>> {
  return await dbHelper.executeQuery<T>(sql, params);
}

export async function execute(sql: string, params?: QueryParams): Promise<number> {
  return await dbHelper.executeNonQuery(sql, params);
}

export async function callProcedure<T = any>(name: string, params?: QueryParams): Promise<QueryResult<T>> {
  return await dbHelper.executeStoredProcedure<T>(name, params);
}
