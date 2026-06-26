import fs from 'fs/promises'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const databaseUrl = process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/cybertwin'
const url = new URL(databaseUrl)
const databaseName = decodeURIComponent(url.pathname.replace(/^\//, '')) || 'cybertwin'

const connection = await mysql.createConnection({
  host: url.hostname || 'localhost',
  port: Number(url.port || 3306),
  user: url.username ? decodeURIComponent(url.username) : 'root',
  password: url.password ? decodeURIComponent(url.password) : 'root',
})

const sql = await fs.readFile(new URL('../db.sql', import.meta.url), 'utf8')

const statements = sql
  .split(';')
  .map(statement => statement.trim())
  .filter(Boolean)

await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``)
await connection.query(`USE \`${databaseName}\``)

for (const statement of statements) {
  if (
    statement.startsWith('CREATE DATABASE IF NOT EXISTS') ||
    statement.startsWith('USE ')
  ) {
    continue
  }

  await connection.query(statement)
}

await connection.end()

console.log('Base MySQL initialisee depuis db.sql')
