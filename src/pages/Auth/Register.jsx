import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Landmark, User, Mail, Lock, UserPlus, AlertCircle, CheckCircle } from 'lucide-react'

export default function Register() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { signUp, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      await signUp(email, password, fullName)
      if (!isSupabaseConfigured) {
        setSuccess('Registrasi simulasi berhasil! Mengarahkan ke Dashboard...')
        setTimeout(() => {
          navigate('/')
        }, 1500)
      } else {
        setSuccess('Registrasi berhasil! Silakan periksa email Anda untuk link konfirmasi atau langsung masuk.')
      }
      setFullName('')
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err.message || 'Pendaftaran gagal. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={pageStyle}>
      <div className="glass-panel" style={cardStyle}>
        <div style={logoContainerStyle}>
          <div style={logoCircleStyle}>
            <Landmark size={32} color="#6366f1" />
          </div>
          <h1 style={titleStyle}>Buat Akun</h1>
          <p style={subtitleStyle}>Mulai kelola keuangan multi-tenant Anda</p>
        </div>

        {!isSupabaseConfigured && (
          <div style={simulatedWarningContainerStyle}>
            <AlertCircle size={18} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={simulatedWarningTitleStyle}>Mode Simulasi Lokal Aktif</span>
              <span style={simulatedWarningTextStyle}>
                Supabase belum terkonfigurasi di file <code>.env</code>. Anda dapat membuat akun simulasi offline secara lokal di browser ini.
              </span>
            </div>
          </div>
        )}

        {error && (
          <div style={errorContainerStyle}>
            <AlertCircle size={18} color="#ef4444" />
            <span style={errorTextStyle}>{error}</span>
          </div>
        )}

        {success && (
          <div style={successContainerStyle}>
            <CheckCircle size={18} color="#10b981" />
            <span style={successTextStyle}>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">Nama Lengkap</label>
            <div style={inputWrapperStyle}>
              <User size={18} style={iconStyle} />
              <input
                id="fullName"
                type="text"
                className="form-control"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Alamat Email</label>
            <div style={inputWrapperStyle}>
              <Mail size={18} style={iconStyle} />
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Kata Sandi</label>
            <div style={inputWrapperStyle}>
              <Lock size={18} style={iconStyle} />
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={submitBtnStyle}
          >
            <span>{submitting ? 'Mendaftarkan...' : 'Daftar Akun Baru'}</span>
            <UserPlus size={18} />
          </button>
        </form>

        <div style={footerStyle}>
          <p style={footerTextStyle}>
            Sudah memiliki akun?{' '}
            <Link to="/login" style={linkStyle}>
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const pageStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  backgroundColor: '#0a0e1a',
  background: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent), radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.05), transparent), #0a0e1a',
  padding: '1.5rem',
}

const cardStyle = {
  width: '100%',
  maxWidth: '440px',
  padding: '2.5rem',
  border: '1px solid rgba(255, 255, 255, 0.08)',
}

const logoContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  marginBottom: '2rem',
  textAlign: 'center',
}

const logoCircleStyle = {
  width: '64px',
  height: '64px',
  borderRadius: '50%',
  backgroundColor: 'rgba(99, 102, 241, 0.1)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '1rem',
  border: '1px solid rgba(99, 102, 241, 0.2)',
  boxShadow: '0 0 20px 0 rgba(99, 102, 241, 0.1)',
}

const titleStyle = {
  fontSize: '2rem',
  fontWeight: '800',
  marginBottom: '0.25rem',
  fontFamily: 'Outfit, sans-serif',
  background: 'linear-gradient(135deg, #ffffff, #9ca3af)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
}

const subtitleStyle = {
  fontSize: '0.9rem',
  color: '#9ca3af',
}

const errorContainerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  marginBottom: '1.5rem',
}

const errorTextStyle = {
  fontSize: '0.85rem',
  color: '#fca5a5',
  fontWeight: '500',
}

const successContainerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  backgroundColor: 'rgba(16, 185, 129, 0.1)',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  marginBottom: '1.5rem',
}

const successTextStyle = {
  fontSize: '0.85rem',
  color: '#a7f3d0',
  fontWeight: '500',
}

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
}

const inputWrapperStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
}

const iconStyle = {
  position: 'absolute',
  left: '1rem',
  color: '#6b7280',
}

const inputStyle = {
  width: '100%',
  paddingLeft: '2.75rem',
}

const submitBtnStyle = {
  marginTop: '1rem',
  width: '100%',
  height: '48px',
  gap: '0.75rem',
}

const footerStyle = {
  marginTop: '2rem',
  textAlign: 'center',
}

const footerTextStyle = {
  fontSize: '0.9rem',
  color: '#9ca3af',
}

const linkStyle = {
  color: '#6366f1',
  textDecoration: 'none',
  fontWeight: '600',
  transition: 'color 0.2s',
}

const simulatedWarningContainerStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.75rem',
  backgroundColor: 'rgba(245, 158, 11, 0.08)',
  border: '1px solid rgba(245, 158, 11, 0.25)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  marginBottom: '1.5rem',
  textAlign: 'left',
}

const simulatedWarningTitleStyle = {
  fontSize: '0.85rem',
  color: '#fbbf24',
  fontWeight: '600',
}

const simulatedWarningTextStyle = {
  fontSize: '0.8rem',
  color: '#fef3c7',
  lineHeight: '1.4',
}
