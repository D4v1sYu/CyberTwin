import express from 'express'
import { getNotifications, markNotificationRead, markAllRead } from '../controllers/notificationController.js'

export const notificationRouter = express.Router()

notificationRouter.get('/', getNotifications)
notificationRouter.put('/:id/read', markNotificationRead)
notificationRouter.put('/read-all', markAllRead)
