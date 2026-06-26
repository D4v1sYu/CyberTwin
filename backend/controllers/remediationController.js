import { findRemediationsByCompany, createRemediationRecord, updateRemediationRecord, deleteRemediationRecord } from '../models/remediationModel.js'

export async function listRemediations(req, res) {
  const remediations = await findRemediationsByCompany(req.query.companyId || req.companyId)
  res.json(remediations)
}

export async function createRemediation(req, res) {
  const remediation = await createRemediationRecord({ companyId: req.body.companyId || req.companyId, ...req.body })
  res.status(201).json(remediation)
}

export async function updateRemediation(req, res) {
  const remediation = await updateRemediationRecord(req.params.id, req.body)
  if (!remediation) return res.status(404).json({ error: 'Action introuvable' })
  res.json(remediation)
}

export async function deleteRemediation(req, res) {
  const deleted = await deleteRemediationRecord(req.params.id)
  if (!deleted) return res.status(404).json({ error: 'Action introuvable' })
  res.json({ deleted: true })
}
