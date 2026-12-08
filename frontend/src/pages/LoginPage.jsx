import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import { useAuth } from '../context/useAuth'
import { getRoleHomePath } from '../context/rolePaths'
import { getApiErrorMessage } from '../services/api'
import { loginCustomer } from '../services/authService'

function LoginPage({ audience = 'customer' }) {
  const isStaffLogin = audience === 'staff'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const registrationMessage = location.state?.message
  const returnPath = location.state?.from?.pathname

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await loginCustomer({ email, password })
      if (!result.token || !result.customer) {
        throw new Error('The server response did not include a valid login session.')
      }
      const allowedRoles = isStaffLogin ? ['agent', 'admin'] : ['customer']
      if (!allowedRoles.includes(result.customer.role)) {
        setError(
          isStaffLogin
            ? 'This account does not have staff access. Use the customer sign-in instead.'
            : 'This account does not have customer access. Use the agent or admin sign-in instead.',
        )
        return
      }

      signIn({ token: result.token, customer: result.customer })
      const roleHome = getRoleHomePath(result.customer.role)
      const allowedPrefix = isStaffLogin ? roleHome : '/dashboard'
      const destination =
        returnPath === allowedPrefix ||
        returnPath?.startsWith(`${allowedPrefix}/`)
          ? returnPath
          : roleHome
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-aside">
          <span className="auth-aside-mark">
            <Icon name="box" size={27} />
          </span>
          <div className="eyebrow eyebrow-light">Your delivery desk</div>
          <h1>{isStaffLogin ? 'Welcome to your staff workspace.' : 'Good to have you back.'}</h1>
          <p>
            {isStaffLogin
              ? 'Sign in to review bookings and keep parcel deliveries moving.'
              : 'Sign in to pick up right where your delivery journey left off.'}
          </p>
          <div className="auth-aside-note">
            <Icon name="shield" size={19} />
            <span>
              {isStaffLogin
                ? 'Staff access is limited to agent and admin accounts.'
                : 'Your account details are protected.'}
            </span>
          </div>
          <span aria-hidden="true" className="auth-decoration decoration-one" />
          <span aria-hidden="true" className="auth-decoration decoration-two" />
        </div>
        <div className="auth-form-panel">
          <div className="auth-form-heading">
            <span className="eyebrow">Welcome back</span>
            <h2>{isStaffLogin ? 'Agent and admin sign in' : 'Customer sign in'}</h2>
            <p>Enter your account details to continue.</p>
          </div>
          {registrationMessage && (
            <Notice tone="success">{registrationMessage}</Notice>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </label>
            <label className="form-field">
              <span>Password</span>
              <input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type="password"
                value={password}
              />
            </label>
            <button className="button button-primary form-submit" disabled={loading} type="submit">
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <Icon name="arrow" size={17} />}
            </button>
          </form>
          {isStaffLogin ? (
            <p className="auth-switch">
              Signing in as a customer? <Link to="/login">Customer sign in</Link>
            </p>
          ) : (
            <p className="auth-switch">
              New to SwiftParcel? <Link to="/register">Create an account</Link>
            </p>
          )}
          <p className="auth-footnote">
            {isStaffLogin
              ? 'Agent and admin accounts are provided by your SwiftParcel administrator.'
              : 'Customer sign in connects to the SwiftParcel authentication service.'}
          </p>
        </div>
      </div>
    </main>
  )
}

export default LoginPage
