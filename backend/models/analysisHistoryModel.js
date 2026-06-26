import { query } from '../config/db.js'

export async function saveAnalysisHistory(record) {
  await query(
    `INSERT INTO analysis_history (id, company_id, score, level, timestamp, assets_count, vulnerabilities_count)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [record.id, record.companyId, record.score, record.level, record.timestamp, record.assetsCount, record.vulnerabilitiesCount]
  )
}

export async function findByCompany(companyId) {
  const result = await query('SELECT * FROM analysis_history WHERE company_id = ? ORDER BY timestamp DESC LIMIT 20', [companyId])
  return result.rows
}
