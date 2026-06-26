/**
 * Database Seeder — เคลียร์แล้วใส่ข้อมูลเริ่มต้นจาก seed.sql (source of truth เดียว)
 * รัน: node database/seed.js   (ต้องมี schema อยู่แล้ว — ถ้ายังไม่มีให้รัน node database/setup.js)
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'personnel_eval',
    multipleStatements: true
  });

  try {
    console.log('🌱 Seeding database...');
    const [tables] = await conn.query('SHOW TABLES');
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const t of tables) await conn.query(`TRUNCATE TABLE \`${Object.values(t)[0]}\``);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await conn.query(seedSql);

    console.log('🎉 Seed completed successfully!');
    console.log('📋 Login credentials:');
    console.log('   HR Admin:    admin / admin123');
    console.log('   Committee:   committee1, committee2 / test1234');
    console.log('   Evaluatee:   evaluatee1, evaluatee2 / test1234');
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

seed();
