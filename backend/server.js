import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { authRouter } from './routes/auth.js'
import { companyRouter } from './routes/companies.js'
import { assetRouter } from './routes/assets.js'
import { vulnerabilityRouter } from './routes/vulnerabilities.js'
import { riskRouter } from './routes/riskRoutes.js'
import { notificationRouter } from './routes/notifications.js'
import { remediationRouter } from './routes/remediations.js'
import { checkAuth } from './middlewares/auth.js'
import { getCompanyByQuery } from './controllers/companyController.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.use('/api/auth', authRouter)
app.use('/api/companies', checkAuth, companyRouter)
app.use('/api/assets', checkAuth, assetRouter)
app.use('/api/vulnerabilities', checkAuth, vulnerabilityRouter)
app.use('/api/risk', checkAuth, riskRouter)
app.use('/api/notifications', checkAuth, notificationRouter)
app.use('/api/remediations', checkAuth, remediationRouter)

app.get('/api/company', checkAuth, getCompanyByQuery)
app.get('/api/attack-paths', checkAuth, (req, res) => res.json([]))
app.get('/api/coherence/scan', checkAuth, (req, res) => res.json([]))

app.listen(PORT, () => console.log(`CyberTwin API → http://localhost:${PORT}`))
