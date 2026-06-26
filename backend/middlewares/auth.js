import { sessions } from '../config/sessionStore.js'

export function checkAuth(req, res, next) {
  const token = req.headers['x-session-token']
  if (!token || !sessions[token]) return res.status(401).json({ error: 'Non authentifié' })
  req.user = sessions[token]
  req.companyId = req.user.companyId
  next()
}
