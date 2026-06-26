import { query } from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

function formatAsset(row) {
  if (!row) return null
  return {
    id: row.id,
    companyId: row.company_id,
    name: row.name,
    type: row.type,
    ip: row.ip,
    os: row.os,
    criticality: row.criticality,
    internetFacing: !!row.internet_facing,
    lastPatch: row.last_patch,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

export async function findAssetsByCompany(companyId, filters = {}) {
  const { type, criticality, search } = filters
  const values = [companyId]
  const conditions = ['company_id = ?']
  if (type) { conditions.push('type = ?'); values.push(type) }
  if (criticality) { conditions.push('criticality = ?'); values.push(criticality) }
  if (search) { conditions.push('(LOWER(name) LIKE ? OR ip LIKE ?)'); values.push(`%${search.toLowerCase()}%`, `%${search}%`) }
  const result = await query(`SELECT * FROM assets WHERE ${conditions.join(' AND ')} ORDER BY name`, values)
  return result.rows.map(formatAsset)
}

export const findByCompany = findAssetsByCompany

export async function findAssetById(id) {
  const result = await query('SELECT * FROM assets WHERE id = ?', [id])
  if (!result.rows[0]) return null
  const asset = formatAsset(result.rows[0])
  const vulns = await query('SELECT * FROM vulnerabilities WHERE asset_id = ? ORDER BY discovered_at DESC', [id])
  return { ...asset, vulnerabilities: vulns.rows.map(formatVulnerability) }
}

function formatVulnerability(row) {
  if (!row) return null
  const assetId = row.asset_id ? String(row.asset_id) : null
  return {
    id: row.id,
    companyId: row.company_id,
    assetId,
    title: row.title,
    type: row.type,
    severity: row.severity,
    cvss: row.cvss,
    cve: row.cve,
    status: row.status,
    description: row.description,
    remediation: row.remediation,
    discoveredAt: row.discovered_at,
    updatedAt: row.updated_at,
    asset: assetId ? { id: assetId } : null
  }
}

export async function createAssetRecord(data) {
  const id = uuidv4()
  await query(
    `INSERT INTO assets (id, company_id, name, type, ip, os, criticality, internet_facing, last_patch, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
    [id, data.companyId, data.name, data.type, data.ip || null, data.os || null, data.criticality || 'medium', data.internetFacing === true ? 1 : 0, data.lastPatch || null, data.notes || '']
  )
  return findAssetById(id)
}

export async function updateAssetRecord(id, data) {
  const fieldMap = {
    internetFacing: 'internet_facing',
    lastPatch: 'last_patch'
  }
  const fields = ['name', 'type', 'ip', 'os', 'criticality', 'notes', 'internetFacing', 'lastPatch']
  const updates = []
  const values = []
  for (const field of fields) {
    if (data[field] !== undefined) {
      const column = fieldMap[field] || field
      updates.push(`${column} = ?`)
      values.push(field === 'internetFacing' ? (data[field] === true ? 1 : 0) : data[field])
    }
  }
  if (!updates.length) {
    const result = await query('SELECT * FROM assets WHERE id = ?', [id])
    return formatAsset(result.rows[0])
  }
  values.push(id)
  await query(`UPDATE assets SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`, values)
  const result = await query('SELECT * FROM assets WHERE id = ?', [id])
  return formatAsset(result.rows[0])
}

export async function deleteAssetRecord(id) {
  await query('UPDATE vulnerabilities SET asset_id = NULL WHERE asset_id = ?', [id])
  const result = await query('DELETE FROM assets WHERE id = ?', [id])
  return result.rowCount > 0
}
