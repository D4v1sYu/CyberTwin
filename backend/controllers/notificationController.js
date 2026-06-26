import { findNotifications, markNotificationRead as markNotificationReadModel, markAllRead as markAllReadModel } from '../models/notificationModel.js'

export async function getNotifications(req, res) {
  const notifications = await findNotifications(req.companyId)
  res.json(notifications)
}

export async function markNotificationRead(req, res) {
  await markNotificationReadModel(req.params.id)
  res.json({ ok: true })
}

export async function markAllRead(req, res) {
  await markAllReadModel(req.companyId)
  res.json({ ok: true })
}
