
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Sequelize } from 'sequelize-typescript';

/**
 * 简易 .env 解析器，避免引入 dotenv 依赖
 */
function loadEnv(filePath: string): void {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.substring(0, eqIndex).trim();
      const value = trimmed.substring(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    console.warn('⚠ 未找到 .env 文件，将使用系统环境变量');
  }
}

/**
 * 获取当前环境的 .env 文件路径
 * 正式环境（NODE_ENV=production）: .env
 * 其他环境（默认 development）: .env.{NODE_ENV}
 */
function getEnvFilePath(): string {
  const env = process.env.NODE_ENV;
  if (env === 'production') {
    return resolve(__dirname, '../.env');
  }
  return resolve(__dirname, `../.env.${env ?? 'development'}`);
}

// 加载环境变量
loadEnv(getEnvFilePath());

// 导入所有模型（确保 sequelize-typescript 能正确建表）
import { Already } from './models/already.model';
import { Announcement } from './models/announcement.model';
import { International } from './models/international.model';
import { Jobs } from './models/jobs.model';
import { Logs } from './models/logs.model';
import { Menu } from './models/menu.model';
import { Organization } from './models/organization.model';
import { Permission } from './models/permission.model';
import { Role } from './models/role.model';
import { User } from './models/user.model';

const ALL_MODELS = [
  Already, Announcement, International, Jobs, Logs,
  Menu, Organization, Permission, Role, User,
];

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT) || 3306,
  username: process.env.DATABASE_NAME || 'root',
  password: process.env.DATABASE_PWD || '',
  database: process.env.DATABASE_LIB || 'admin',
  logging: false,
  define: {
    timestamps: true,
    createdAt: 'created_time',
    updatedAt: 'updated_time',
    underscored: false,
    freezeTableName: false,
    charset: 'utf8mb4',
  },
  timezone: '+08:00',
  dialectOptions: { dateStrings: true, typeCast: true },
  // 注册所有模型
  models: ALL_MODELS,
});

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('✅ 数据库连接成功');

    // 第1步：同步模型建表 (force: true = 先 DROP 再 CREATE)
    console.log('📦 正在同步数据库表...');
    await sequelize.sync({ force: true });
    console.log('✅ 数据库表同步完成');

    // 第2步：读取 admin.sql，只提取 INSERT 语句插入种子数据
    const sqlPath = resolve(__dirname, '../../mysql/admin.sql');
    const sqlContent = readFileSync(sqlPath, 'utf-8');

    // 将多行的 INSERT INTO ... VALUES 合并为单行语句
    // 先移除换行，保留 SQL 关键字之间的空格
    let mergedSQL = sqlContent.replace(/\r?\n/g, ' ');
    // 压缩多余空格
    mergedSQL = mergedSQL.replace(/\s+/g, ' ');

    // 按分号分割成语句
    const statements = mergedSQL.split(';').map(s => s.trim()).filter(s => s);

    // 按表名正确顺序插入（先插入无外键依赖的表）
    const insertOrder = [
      'organization',
      'role',
      'jobs',
      'user',
      'announcement',
      'already',
      'international',
      'menu',
      'permission',
      'logs',
    ];

    let totalInserts = 0;
    for (const tableName of insertOrder) {
      const tableStatements = statements.filter(s =>
        s.startsWith(`INSERT INTO \`${tableName}\``),
      );

      if (tableStatements.length > 0) {
        for (const sql of tableStatements) {
          try {
            await sequelize.query(sql + ';');
            totalInserts++;
          } catch (err: any) {
            console.error(`  ❌ ${tableName} 插入失败: ${err.message}`);
          }
        }
        console.log(`  ✓ ${tableName}: ${tableStatements.length} 条数据`);
      }
    }

    console.log(`✅ 种子数据插入完成，共 ${totalInserts} 条`);

    // 第3步：添加 package.json 脚本提示
    console.log('\n🎉 迁移完成！');
    console.log('  运行应用: npm run start:dev');
  } catch (error: any) {
    console.error('❌ 迁移失败:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

seed();
