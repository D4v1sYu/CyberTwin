import express from 'express'
import { listVulnerabilities, createVulnerability, updateVulnerability, deleteVulnerability } from '../controllers/vulnerabilityController.js'

export const vulnerabilityRouter = express.Router()

vulnerabilityRouter.get('/', listVulnerabilities)
vulnerabilityRouter.post('/', createVulnerability)
vulnerabilityRouter.put('/:id', updateVulnerability)
vulnerabilityRouter.delete('/:id', deleteVulnerability)
