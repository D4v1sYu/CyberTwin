import { createCompanyRecord, deleteCompanyRecord, findCompanyById, findCompanies, updateCompanyRecord } from '../models/companyModel.js'
import { addNotification } from '../models/notificationModel.js'

export async function listCompanies(req, res) {
  const companies = await findCompanies(req.user)
  res.json(companies)
}

export async function createCompany(req, res) {
  const company = await createCompanyRecord(req.body)
  addNotification(company.id, 'success', 'Entreprise créée', `${company.name} ajoutée`)
  res.status(201).json(company)
}

export async function getCompany(req, res) {
  const company = await findCompanyById(req.params.id)
  if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
  res.json(company)
}

export async function getCompanyByQuery(req, res) {
  const cid = req.query.companyId || req.companyId
  const company = await findCompanyById(cid)
  if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
  res.json(company)
}

export async function updateCompany(req, res) {
  const company = await updateCompanyRecord(req.params.id, req.body)
  if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
  addNotification(company.id, 'info', 'Entreprise modifiée', 'Fiche mise à jour')
  res.json(company)
}

export async function deleteCompany(req, res) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Interdit' })
  const deleted = await deleteCompanyRecord(req.params.id)
  if (!deleted) return res.status(404).json({ error: 'Entreprise introuvable' })
  res.json({ deleted: true })
}
