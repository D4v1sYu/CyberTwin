import express from 'express'
import { login, logout, me } from '../controllers/authController.js'
import { checkAuth } from '../middlewares/auth.js'

export const authRouter = express.Router()

authRouter.post('/login', login)
authRouter.post('/logout', checkAuth, logout)
authRouter.get('/me', checkAuth, me)
