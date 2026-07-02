import { ipcMain } from 'electron'
import Store from 'electron-store'
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

interface AuthRecord {
  username: string
  salt: string
  hash: string
}

interface AuthStoreShape {
  auth: AuthRecord | null
}

const store = new Store<AuthStoreShape>({ name: 'pulsekey-auth', defaults: { auth: null } })

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex')
}

export function registerAuthIpc(): void {
  ipcMain.handle('auth:hasAccount', () => store.get('auth') !== null)

  ipcMain.handle('auth:register', (_event, { username, password }: { username: string; password: string }) => {
    if (store.get('auth')) {
      throw new Error('Ya existe una cuenta en este equipo. Inicia sesión.')
    }
    const cleanUsername = username.trim()
    if (!cleanUsername || password.length < 4) {
      throw new Error('Ingresa un usuario y una contraseña de al menos 4 caracteres.')
    }
    const salt = randomBytes(16).toString('hex')
    const hash = hashPassword(password, salt)
    store.set('auth', { username: cleanUsername, salt, hash })
    return { username: cleanUsername }
  })

  ipcMain.handle('auth:login', (_event, { username, password }: { username: string; password: string }) => {
    const record = store.get('auth')
    if (!record) {
      throw new Error('No existe ninguna cuenta todavía. Créala primero.')
    }
    const hash = hashPassword(password, record.salt)
    const a = Buffer.from(hash, 'hex')
    const b = Buffer.from(record.hash, 'hex')
    const matches = record.username === username.trim() && a.length === b.length && timingSafeEqual(a, b)
    if (!matches) {
      throw new Error('Usuario o contraseña incorrectos.')
    }
    return { username: record.username }
  })

  ipcMain.handle('auth:resetAccount', () => {
    store.set('auth', null)
    return true
  })
}
