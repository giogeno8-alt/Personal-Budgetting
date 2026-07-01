import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LogOut, PieChart, Landmark, ListChecks } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch (err) {
      console.error('Gagal keluar:', err.message)
    }
  }

  return (
    <header style={headerStyle}>
      <div style={containerStyle}>
        <Link to="/" style={logoLinkStyle}>
          <Landmark size={24} color="#6366f1" />
          <span style={logoTextStyle}>FinSaaS</span>
          <span style={badgeStyle}>Tenant MVP</span>
        </Link>

        <nav style={navStyle}>
          <Link to="/" style={linkStyle}>
            <PieChart size={16} />
            Dashboard
          </Link>
          <Link to="/transactions" style={linkStyle}>
            <ListChecks size={16} />
            Transaksi
          </Link>
        </nav>

        <div style={userSectionStyle}>
          <div style={userInfoStyle}>
            <span style={userNameStyle}>{user?.user_metadata?.full_name || user?.email}</span>
            <span style={userEmailStyle}>{user?.email}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary" style={logoutBtnStyle} title="Keluar">
            <LogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  )
}

const headerStyle = {
  background: 'rgba(19, 27, 46, 0.8)',
  backdropFilter: 'blur(12px)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  position: 'sticky',
  top: 0,
  zIndex: 100,
}

const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0.8rem 1.5rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1rem',
}

const logoLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  textDecoration: 'none',
}

const logoTextStyle = {
  fontFamily: 'Outfit, sans-serif',
  fontWeight: '800',
  fontSize: '1.4rem',
  background: 'linear-gradient(135deg, #fff, #9ca3af)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
}

const badgeStyle = {
  fontSize: '0.7rem',
  backgroundColor: 'rgba(99, 102, 241, 0.15)',
  color: '#6366f1',
  border: '1px solid rgba(99, 102, 241, 0.3)',
  padding: '0.1rem 0.5rem',
  borderRadius: '12px',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const navStyle = {
  display: 'flex',
  gap: '1.5rem',
}

const linkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  color: '#9ca3af',
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: '500',
  transition: 'color 0.2s ease',
  fontFamily: 'Outfit, sans-serif',
}

const userSectionStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
}

const userInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  textAlign: 'right',
}

const userNameStyle = {
  fontSize: '0.9rem',
  fontWeight: '600',
  color: '#f3f4f6',
}

const userEmailStyle = {
  fontSize: '0.75rem',
  color: '#6b7280',
}

const logoutBtnStyle = {
  padding: '0.5rem 0.8rem',
  fontSize: '0.85rem',
}

// Inject hover styles
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.innerHTML = `
    header nav a:hover {
      color: #6366f1 !important;
    }
  `
  document.head.appendChild(style)
}
