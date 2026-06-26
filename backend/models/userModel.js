import { query } from '../config/db.js'

export async function findUserByCredentials(username, password) {
  const result = await query(
    'SELECT id, username, password, name, role, avatar, company_id FROM users WHERE username = ? AND password = ?',
    [username, password]
  )
  return result.rows[0] || null
}
