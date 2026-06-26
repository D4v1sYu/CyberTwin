import { query } from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

export async function addNotification(companyId, type, title, message) {
  const sql = 'INSERT INTO notifications (id, company_id, type, title, message, `read`, created_at) VALUES (?, ?, ?, ?, ?, 0, NOW())'
  await query(sql, [uuidv4(), companyId, type, title, message])
}

export async function findNotifications(companyId) {
  const result = await query('SELECT * FROM notifications WHERE company_id = ? ORDER BY created_at DESC LIMIT 50', [companyId])
  return result.rows
}

export async function markNotificationRead(id) {
  await query('UPDATE notifications SET `read` = 1 WHERE id = ?', [id])
}

export async function markAllRead(companyId) {
  await query('UPDATE notifications SET `read` = 1 WHERE company_id = ?', [companyId])
}
