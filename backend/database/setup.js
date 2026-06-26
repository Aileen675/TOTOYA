/**
 * Database Setup Script — สร้าง Database + 12 Tables แล้ว seed ข้อมูลเริ่มต้น
 * รัน: node database/setup.js          (schema + seed)
 *      node database/setup.js --no-seed (เฉพาะ schema)
 *
 * ใช้สำหรับ local dev ที่ไม่ใช้ Docker (Docker จะ mount schema.sql + seed.sql เข้า initdb เอง)
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setup() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });
  console.log('✅ Connected to MySQL');

  try {
    // 1. schema (12 tables)
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    console.log('📦 Creating database and tables...');
    await connection.query(schema);

    await connection.query('USE personnel_eval');
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✅ Database "personnel_eval" ready — ${tables.length} tables:`);
    tables.forEach((t) => console.log(`   ✓ ${Object.values(t)[0]}`));

    // 2. seed (เว้นได้ด้วย --no-seed)
    if (!process.argv.includes('--no-seed')) {
      console.log('\n🌱 Seeding initial data...');
      // เคลียร์ก่อนเพื่อให้รันซ้ำได้ (idempotent)
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      for (const t of tables) await connection.query(`TRUNCATE TABLE \`${Object.values(t)[0]}\``);
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');

      const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
      await connection.query(seed);
      console.log('✅ Seed completed!');
      console.log('\n📋 Login credentials:');
      console.log('   HR Admin:    admin / admin123');
      console.log('   Committee:   committee1, committee2 / test1234');
      console.log('   Evaluatee:   evaluatee1, evaluatee2 / test1234');
    }
  } catch (error) {
    console.error('❌ Setup error:', error.message);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

setup();
