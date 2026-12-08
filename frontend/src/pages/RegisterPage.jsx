import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import { getApiErrorMessage } from '../services/api'
import { registerCustomer } from '../services/authService'

function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await registerCustomer(form)
      navigate('/login', {
        replace: true,
        state: { message: result.message || 'Your account has been created. You can now sign in.' },
      })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card auth-card-register">
        <div className="auth-aside">
          <span className="auth-aside-mark">
            <Icon name="box" size={27} />
          </span>
          <div className="eyebrow eyebrow-light">Make sending simple</div>
          <h1>Your next delivery starts here.</h1>
          <p>Create an account to keep your SwiftParcel journey in one friendly place.</p>
          <div className="auth-aside-note">
            <Icon name="spark" size={19} />
            <span>One account. A more thoughtful way to send.</span>
          </div>
          <span aria-hidden="true" className="auth-decoration decoration-one" />
          <span aria-hidden="true" className="auth-decoration decoration-two" />
        </div>
        <div className="auth-form-panel">
          <div className="auth-form-heading">
            <span className="eyebrow">Get started</span>
            <h2>Create your account</h2>
            <p>Tell us a little about yourself.</p>
          </div>
          {error && <Notice tone="error">{error}</Notice>}
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                maxLength={100}
                minLength={2}
                name="name"
                onChange={updateField}
                placeholder="Your name"
                required
                value={form.name}
              />
            </label>
            <label className="form-field">
              <span>Email address</span>
              <input
                autoComplete="email"
                name="email"
                onChange={updateField}
                placeholder="you@example.com"
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="form-field">
              <span>Phone number</span>
              <input
                autoComplete="tel"
                maxLength={20}
                name="phone"
                onChange={updateField}
                placeholder="Your contact number"
                required
                type="tel"
                value={form.phone}
              />
            </label>
            <label className="form-field">
              <span>Password</span>
              <input
                autoComplete="new-password"
                minLength={8}
                name="password"
                onChange={updateField}
                placeholder="At least 8 characters"
                required
                type="password"
                value={form.password}
              />
            </label>
            <p className="form-hint">
              Your password is securely hashed by the SwiftParcel backend.
            </p>
            <button className="button button-primary form-submit" disabled={loading} type="submit">
              {loading ? 'Creating account…' : 'Create account'}
              {!loading && <Icon name="arrow" size={17} />}
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  )
}

export default RegisterPage
