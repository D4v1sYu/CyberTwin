import { v4 as uuidv4 } from 'uuid'
import { calculateRisk } from '../routes/risk.js'
import { saveAnalysisHistory, findByCompany as findHistoryByCompany } from '../models/analysisHistoryModel.js'
import { addNotification } from '../models/notificationModel.js'
import { findCompanyById, findAll } from '../models/companyModel.js'
import { findByCompany as findAssetsByCompany } from '../models/assetModel.js'
import { findByCompany as findVulnerabilitiesByCompany } from '../models/vulnerabilityModel.js'

export async function calculateCompanyRisk(req, res) {
  const cid = req.body.companyId || req.companyId
  const company = await findCompanyById(cid)
  if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
  const assets = await findAssetsByCompany(cid)
  const vulns = await findVulnerabilitiesByCompany(cid)
  const result = calculateRisk(assets, vulns, company)
  await saveAnalysisHistory({ id: uuidv4(), companyId: cid, score: result.score, level: result.level, timestamp: result.calculatedAt, assetsCount: assets.length, vulnerabilitiesCount: vulns.filter(v => v.status !== 'resolved').length })
  await addNotification(cid, 'info', 'Analyse terminée', `Score : ${result.score}/100 — Risque ${result.label}`)
  res.json(result)
}

export async function getHistory(req, res) {
  const cid = req.query.companyId || req.companyId
  const history = await findHistoryByCompany(cid)
  res.json(history)
}

export async function getCompare(req, res) {
  const companies = await findAll()
  const items = await Promise.all(companies.map(async company => {
    const assets = await findAssetsByCompany(company.id)
    const vulns = await findVulnerabilitiesByCompany(company.id)
    const risk = calculateRisk(assets, vulns, company)
    const openVulns = vulns.filter(v => v.status !== 'resolved')
    return {
      company: { id: company.id, name: company.name, sector: company.sector },
      score: risk.score,
      level: risk.level,
      label: risk.label,
      assetsTotal: assets.length,
      internetFacing: assets.filter(a => a.internetFacing).length,
      openVulnerabilities: openVulns.length,
      bySeverity: {
        critical: openVulns.filter(v => v.severity === 'critical').length,
        high: openVulns.filter(v => v.severity === 'high').length,
        medium: openVulns.filter(v => v.severity === 'medium').length,
        low: openVulns.filter(v => v.severity === 'low').length
      }
    }
  }))
  res.json(items)
}

export async function getStats(req, res) {
  const cid = req.query.companyId || req.companyId
  const assets = await findAssetsByCompany(cid)
  const vulns = await findVulnerabilitiesByCompany(cid)
  const openVulns = vulns.filter(v => v.status !== 'resolved')
  const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 }
  openVulns.forEach(v => { if (bySeverity[v.severity] !== undefined) bySeverity[v.severity]++ })
  const byType = {}
  assets.forEach(a => { byType[a.type] = (byType[a.type] || 0) + 1 })
  const hist = await findHistoryByCompany(cid)
  const last = hist[0] || null
  res.json({ assetsTotal: assets.length, vulnerabilitiesTotal: vulns.length, openVulnerabilities: openVulns.length, bySeverity, assetsByType: byType, lastScore: last?.score ?? null, lastLevel: last?.level ?? null })
}

export async function getReport(req, res) {
  const cid = req.query.companyId || req.companyId
  const company = await findCompanyById(cid)
  if (!company) return res.status(404).json({ error: 'Entreprise introuvable' })
  const assets = await findAssetsByCompany(cid)
  const vulns = await findVulnerabilitiesByCompany(cid)
  const risk = calculateRisk(assets, vulns, company)
  const vulnerabilities = vulns.map(v => ({ ...v, asset: assets.find(a => a.id === v.assetId) || null }))
  res.json({ company, assets, vulnerabilities, risk, generatedAt: new Date().toISOString() })
}
