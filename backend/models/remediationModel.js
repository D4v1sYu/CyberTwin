import { query } from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

export async function findRemediationsByCompany(companyId) {
  const result = await query('SELECT * FROM remediations WHERE company_id = ? ORDER BY created_at DESC', [companyId])
  return result.rows
}

export async function createRemediationRecord(data) {
  const id = uuidv4()
  await query(
    `INSERT INTO remediations (id, company_id, title, description, status, assigned_to, due_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
    [id, data.companyId, data.title, data.description || '', data.status || 'pending', data.assignedTo || null, data.dueDate || null]
  )
  const result = await query('SELECT * FROM remediations WHERE id = ?', [id])
  return result.rows[0]
}

export async function updateRemediationRecord(id, data) {
  const fields = ['title', 'description', 'status', 'assigned_to', 'due_date']
  const updates = []
  const values = []
  for (const field of fields) {
    if (data[field] !== undefined) {
      updates.push(`${field} = ?`)
      values.push(data[field])
    }
  }
  if (!updates.length) {
    const result = await query('SELECT * FROM remediations WHERE id = ?', [id])
    return result.rows[0] || null
  }
  values.push(id)
  await query(`UPDATE remediations SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`, values)
  const result = await query('SELECT * FROM remediations WHERE id = ?', [id])
  return result.rows[0] || null
}

export async function deleteRemediationRecord(id) {
  const result = await query('DELETE FROM remediations WHERE id = ?', [id])
  return result.rowCount > 0
}
