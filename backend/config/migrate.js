const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function migrate() {
  console.log('Starting database migration...');
  const client = await pool.connect();
  try {
    // 1. Read schema SQL
    const schemaPath = path.join(__dirname, '..', 'models', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // 2. Begin Transaction
    await client.query('BEGIN');
    
    console.log('Creating tables...');
    await client.query(schemaSql);
    
    // 3. Seed Default Admin User if not exists
    const adminEmail = 'admin@kp.gov.pk';
    const checkAdmin = await client.query('SELECT id FROM users WHERE email = $1', [adminEmail]);
    
    if (checkAdmin.rows.length === 0) {
      console.log('Seeding default admin user...');
      const adminPassword = 'adminpassword';
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await client.query(
        `INSERT INTO users (name, email, password, role) 
         VALUES ($1, $2, $3, $4)`,
        ['Admin KP', adminEmail, hashedPassword, 'admin']
      );
      console.log('Default admin seeded:');
      console.log(`  Email: ${adminEmail}`);
      console.log(`  Password: ${adminPassword}`);
    } else {
      console.log('Admin user already exists. Skipping seeding.');
    }

    await client.query('COMMIT');
    console.log('Database migration completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error during database migration:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
