import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const pool = mysql.createPool(process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/cybertwin')

const query = async (text, params = []) => {
  const [rows] = await pool.execute(text, params)
  return {
    rows: Array.isArray(rows) ? rows : [],
    rowCount: rows && typeof rows.affectedRows === 'number' ? rows.affectedRows : Array.isArray(rows) ? rows.length : 0,
    insertId: rows && typeof rows.insertId === 'number' ? rows.insertId : null
  }
}

export { pool, query }
