import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registerUser, loginUser, getMe } from '../api'
import toast from 'react-hot-toast'
import './Auth.css'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await registerUser(form)
      const res = await loginUser({ email: form.email, password: form.password })
      const me = await getMe()
      login(res.data.access_token, me.data)
      toast.success(`Welcome to PinVault, ${me.data.username}! ✦`)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card">
        <div className="auth-logo">
          <span>✦</span>
          <h1>PinVault</h1>
        </div>
        <h2 className="auth-title">Create account</h2>
        <p className="auth-sub">Start building your vault</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field-row">
            <div className="field-group">
              <label>Username</label>
              <input name="username" placeholder="agwin_jino" value={form.username} onChange={handleChange} required />
            </div>
            <div className="field-group">
              <label>Full Name</label>
              <input name="full_name" placeholder="Agwin Jino" value={form.full_name} onChange={handleChange} />
            </div>
          </div>
          <div className="field-group">
            <label>Email</label>
            <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <div className="spinner" /> : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
