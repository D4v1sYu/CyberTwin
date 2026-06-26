import express from 'express'
import { listCompanies, createCompany, getCompany, updateCompany, deleteCompany } from '../controllers/companyController.js'

export const companyRouter = express.Router()

companyRouter.get('/', listCompanies)
companyRouter.post('/', createCompany)
companyRouter.get('/:id', getCompany)
companyRouter.put('/:id', updateCompany)
companyRouter.delete('/:id', deleteCompany)
