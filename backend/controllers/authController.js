import { v4 as uuidv4 } from 'uuid'
import { findUserByCredentials } from '../models/userModel.js'
import { sessions } from '../config/sessionStore.js'
import { addNotification } from '../models/notificationModel.js'

export async function login(req, res) {
  const { username, password } = req.body
  const user = await findUserByCredentials(username, password)
  if (!user) return res.status(401).json({ error: 'Identifiants invalides' })

  const sessionUser = {
    ...user,
    companyId: user.company_id,
    username: user.username,
    role: user.role,
    name: user.name,
    avatar: user.avatar
  }

  const token = uuidv4()
  sessions[token] = sessionUser
  await addNotification(sessionUser.companyId, 'info', 'Connexion', `${sessionUser.name} s'est connecté`)
  res.json({ token, user: { id: sessionUser.id, name: sessionUser.name, username: sessionUser.username, role: sessionUser.role, avatar: sessionUser.avatar, companyId: sessionUser.companyId } })
}

export function logout(req, res) {
  const token = req.headers['x-session-token']
  delete sessions[token]
  res.json({ ok: true })
}

export function me(req, res) {
  const user = req.user
  res.json({ id: user.id, name: user.name, username: user.username, role: user.role, avatar: user.avatar, companyId: user.companyId })
}
