import express from 'express'
import { calculateCompanyRisk, getHistory, getCompare, getStats, getReport } from '../controllers/riskController.js'

export const riskRouter = express.Router()

riskRouter.post('/calculate', calculateCompanyRisk)
riskRouter.get('/history', getHistory)
riskRouter.get('/compare', getCompare)
riskRouter.get('/stats', getStats)
riskRouter.get('/report', getReport)
