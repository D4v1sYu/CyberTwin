import express from 'express'
import { listRemediations, createRemediation, updateRemediation, deleteRemediation } from '../controllers/remediationController.js'

export const remediationRouter = express.Router()

remediationRouter.get('/', listRemediations)
remediationRouter.post('/', createRemediation)
remediationRouter.put('/:id', updateRemediation)
remediationRouter.delete('/:id', deleteRemediation)
