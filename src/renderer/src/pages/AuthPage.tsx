import { useState } from 'react'
import { useStore } from '../state/store'

export function AuthPage(): JSX.Element {
  const auth = useStore((s) => s.auth)
  const register = useStore((s) => s.register)
  const login = useStore((s) => s.login)
  const resetAccount = useStore((s) => s.resetAccount)

  const isRegister = auth.status === 'needsRegister'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)

    if (isRegister && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    try {
      if (isRegister) {
        await register(username, password)
      } else {
        await login(username, password)
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPassword = async (): Promise<void> => {
    const confirmed = window.confirm(
      'Esto borrará la cuenta guardada en este equipo y tendrás que crear una nueva. ¿Continuar?'
    )
    if (confirmed) await resetAccount()
  }

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="brand">PulseKey</div>
        <h1>{isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
        <p className="hint">
          {isRegister
            ? 'Tu usuario y contraseña se guardan solo en este equipo, protegidos con hash y salt.'
            : 'Ingresa con el usuario y contraseña que creaste en este equipo.'}
        </p>

        <label className="field-label">Usuario</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
          required
        />

        <label className="field-label">Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={isRegister ? 4 : undefined}
          required
        />

        {isRegister && (
          <>
            <label className="field-label">Confirmar contraseña</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </>
        )}

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Entrar'}
        </button>

        {!isRegister && (
          <button type="button" className="link-btn" onClick={handleForgotPassword}>
            Olvidé mi contraseña
          </button>
        )}
      </form>
    </div>
  )
}
