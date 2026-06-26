import { createAssetRecord, deleteAssetRecord, findAssetById, findAssetsByCompany, updateAssetRecord } from '../models/assetModel.js'
import { addNotification } from '../models/notificationModel.js'

export async function listAssets(req, res) {
  const { type, criticality, search, companyId } = req.query
  const company = companyId || req.companyId
  const assets = await findAssetsByCompany(company, { type, criticality, search })
  res.json(assets)
}

export async function getAsset(req, res) {
  const asset = await findAssetById(req.params.id)
  if (!asset) return res.status(404).json({ error: 'Actif introuvable' })
  res.json(asset)
}

export async function createAsset(req, res) {
  const payload = { ...req.body, companyId: req.body.companyId || req.companyId }
  if (!payload.name || !payload.type) return res.status(400).json({ error: 'Nom et type obligatoires' })
  const asset = await createAssetRecord(payload)
  addNotification(payload.companyId, 'success', 'Actif ajouté', `${asset.name} inventorié`)
  res.status(201).json(asset)
}

export async function updateAsset(req, res) {
  const asset = await updateAssetRecord(req.params.id, req.body)
  if (!asset) return res.status(404).json({ error: 'Actif introuvable' })
  res.json(asset)
}

export async function deleteAsset(req, res) {
  const deleted = await deleteAssetRecord(req.params.id)
  if (!deleted) return res.status(404).json({ error: 'Actif introuvable' })
  res.json({ deleted: true })
}
