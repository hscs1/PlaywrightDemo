import { config as dotenvConfig } from 'dotenv';
import path from 'path';

// 加载环境变量
dotenvConfig({ path: path.resolve(__dirname, '../.env') });

/**
 * 获取环境变量
 * @param key 环境变量键名
 * @param defaultValue 默认值
 * @returns 环境变量值
 */
export function getEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] || defaultValue;
}

/**
 * 获取必需的环境变量
 * @param key 环境变量键名
 * @returns 环境变量值
 * @throws 如果环境变量不存在则抛出错误
 */
export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`必需的环境变量 ${key} 未设置`);
  }
  return value;
}

/**
 * 获取数字类型的环境变量
 * @param key 环境变量键名
 * @param defaultValue 默认值
 * @returns 数字值
 */
export function getEnvNumber(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (!value) return defaultValue;
  const num = parseInt(value, 10);
  return isNaN(num) ? defaultValue : num;
}

/**
 * 获取布尔类型的环境变量
 * @param key 环境变量键名
 * @param defaultValue 默认值
 * @returns 布尔值
 */
export function getEnvBoolean(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  if (!value) return defaultValue;
  return value.toLowerCase() === 'true';
}

// 数据库相关环境变量
export const env = {
  // 数据库配置
  dbServer: getRequiredEnv('DB_SERVER'),
  dbDatabase: getRequiredEnv('DB_DATABASE'),
  dbUser: getRequiredEnv('DB_USER'),
  dbPassword: getRequiredEnv('DB_PASSWORD'),
  dbPort: getEnvNumber('DB_PORT', 1433),
  dbEncrypt: getEnvBoolean('DB_ENCRYPT', true),
  dbTrustServerCertificate: getEnvBoolean('DB_TRUST_SERVER_CERTIFICATE', false),
  
  // 连接池配置
  dbPoolMin: getEnvNumber('DB_POOL_MIN', 0),
  dbPoolMax: getEnvNumber('DB_POOL_MAX', 10),
  dbPoolIdleTimeout: getEnvNumber('DB_POOL_IDLE_TIMEOUT_MS', 30000),
};

// 验证所有必需的环境变量
export function validateEnv(): void {
  const requiredVars = ['DB_SERVER', 'DB_DATABASE', 'DB_USER', 'DB_PASSWORD'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`缺少必需的环境变量: ${missingVars.join(', ')}`);
  }
}
