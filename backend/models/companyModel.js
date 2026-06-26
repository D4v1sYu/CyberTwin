import { query } from '../config/db.js'

function formatCompany(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    sector: row.sector,
    employees: row.employees,
    servers: row.servers,
    workstations: row.workstations,
    exposedServices: row.exposed_services,
    location: row.location,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

export async function findCompanies(user) {
  if (user.role === 'admin') {
    const result = await query('SELECT * FROM companies ORDER BY name')
    return result.rows.map(formatCompany)
  }
  const result = await query('SELECT * FROM companies WHERE id = ?', [user.companyId])
  return result.rows.map(formatCompany)
}

export async function findAll() {
  const result = await query('SELECT * FROM companies ORDER BY name')
  return result.rows.map(formatCompany)
}

export async function findCompanyById(id) {
  const result = await query('SELECT * FROM companies WHERE id = ?', [id])
  return formatCompany(result.rows[0])
}

export async function createCompanyRecord(data) {
  const result = await query(
    `INSERT INTO companies (name, sector, employees, servers, workstations, exposed_services, location, description, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
    [data.name, data.sector || 'Autre', data.employees || 0, data.servers || 0, data.workstations || 0, JSON.stringify(data.exposedServices || []), data.location || '', data.description || '']
  )
  const id = result.insertId
  return findCompanyById(id)
}

export async function updateCompanyRecord(id, data) {
  const fieldMap = {
    exposedServices: 'exposed_services'
  }
  const fields = ['name', 'sector', 'employees', 'servers', 'workstations', 'location', 'description', 'exposedServices']
  const updates = []
  const values = []
  for (const field of fields) {
    if (data[field] !== undefined) {
      const column = fieldMap[field] || field
      updates.push(`${column} = ?`)
      values.push(field === 'exposedServices' ? JSON.stringify(data[field]) : data[field])
    }
  }
  if (!updates.length) return findCompanyById(id)
  values.push(id)
  await query(`UPDATE companies SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`, values)
  return findCompanyById(id)
}

export async function deleteCompanyRecord(id) {
  const result = await query('DELETE FROM companies WHERE id = ?', [id])
  return result.rowCount > 0
}
