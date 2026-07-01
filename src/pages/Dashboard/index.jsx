import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { TrendingUp, TrendingDown, Wallet, AlertTriangle, HelpCircle, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  // Budget configuration
  const budgetLimit = 5000000 // 5 Million IDR

  // Mock data to show if Supabase isn't connected or empty
  const mockTransactions = [
    { id: '1', amount: 8500000, type: 'income', description: 'Gaji Bulanan', transaction_date: new Date().toISOString(), categories: { name: 'Gaji', type: 'income' } },
    { id: '2', amount: 1200000, type: 'expense', description: 'Belanja Bulanan', transaction_date: new Date().toISOString(), categories: { name: 'Makanan', type: 'expense' } },
    { id: '3', amount: 450000, type: 'expense', description: 'Bensin & Tol', transaction_date: new Date(Date.now() - 86400000).toISOString(), categories: { name: 'Transportasi', type: 'expense' } },
    { id: '4', amount: 1500000, type: 'expense', description: 'Tagihan Listrik & WiFi', transaction_date: new Date(Date.now() - 172800000).toISOString(), categories: { name: 'Tagihan', type: 'expense' } },
    { id: '5', amount: 350000, type: 'expense', description: 'Makan Malam Bersama', transaction_date: new Date(Date.now() - 259200000).toISOString(), categories: { name: 'Makanan', type: 'expense' } },
  ]

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('transactions')
          .select(`
            id,
            amount,
            description,
            transaction_date,
            categories (
              name,
              type
            )
          `)
          .order('transaction_date', { ascending: false })

        if (error) {
          throw error
        }

        if (!data || data.length === 0) {
          // Fallback to demo data if DB is empty
          setTransactions(mockTransactions)
          setIsDemo(true)
        } else {
          // format supabase data to match structure
          const formatted = data.map(t => ({
            ...t,
            amount: Number(t.amount),
            type: t.categories?.type || 'expense'
          }))
          setTransactions(formatted)
          setIsDemo(false)
        }
      } catch (err) {
        console.warn('Menggunakan data simulasi karena kegagalan koneksi database:', err.message)
        setTransactions(mockTransactions)
        setIsDemo(true)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Calculations
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const netBalance = totalIncome - totalExpense
  const budgetUsagePercent = Math.min((totalExpense / budgetLimit) * 100, 100)

  // Category Aggregation for Chart
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense' && t.categories)
    .reduce((acc, t) => {
      const catName = t.categories.name
      acc[catName] = (acc[catName] || 0) + Number(t.amount)
      return acc
    }, {})

  const categoryColors = {
    'Makanan': '#ff7849',
    'Transportasi': '#3b82f6',
    'Tagihan': '#f59e0b',
    'Hiburan': '#ec4899',
    'Lainnya': '#8b5cf6'
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val)
  }

  const getBudgetColor = (percent) => {
    if (percent >= 90) return 'var(--color-danger)'
    if (percent >= 70) return 'var(--color-warning)'
    return 'var(--color-success)'
  }

  return (
    <div style={containerStyle}>
      {/* Demo Warning Banner */}
      {isDemo && (
        <div style={demoBannerStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} />
            <span><strong>Mode Simulasi Aktif:</strong> Tampilan di bawah menggunakan data simulasi. Hubungkan kredensial Supabase Anda di berkas <code>.env</code> untuk menyinkronkan database asli.</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>Dashboard Finansial</h1>
          <p style={subtitleStyle}>Halo, {user?.user_metadata?.full_name || 'Pengguna'}! Berikut ringkasan arus kas Anda bulan ini.</p>
        </div>
        <Link to="/transactions" className="btn btn-primary" style={{ height: 'fit-content' }}>
          <Plus size={18} />
          Catat Transaksi
        </Link>
      </div>

      {/* Summary Cards */}
      <div style={gridCardsStyle}>
        <div className="glass-panel" style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardLabelStyle}>Total Pemasukan</span>
            <div style={{ ...iconBgStyle, backgroundColor: 'var(--color-success-glow)' }}>
              <TrendingUp size={20} color="var(--color-success)" />
            </div>
          </div>
          <h2 style={cardValueStyle}>{formatCurrency(totalIncome)}</h2>
          <div style={cardFooterStyle}>
            <span style={{ color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: '500' }}>Bulan Berjalan</span>
          </div>
        </div>

        <div className="glass-panel" style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardLabelStyle}>Total Pengeluaran</span>
            <div style={{ ...iconBgStyle, backgroundColor: 'var(--color-danger-glow)' }}>
              <TrendingDown size={20} color="var(--color-danger)" />
            </div>
          </div>
          <h2 style={cardValueStyle}>{formatCurrency(totalExpense)}</h2>
          <div style={cardFooterStyle}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Batas: {formatCurrency(budgetLimit)}</span>
          </div>
        </div>

        <div className="glass-panel" style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={cardLabelStyle}>Saldo Bersih</span>
            <div style={{ ...iconBgStyle, backgroundColor: 'var(--color-brand-glow)' }}>
              <Wallet size={20} color="var(--color-brand)" />
            </div>
          </div>
          <h2 style={{ ...cardValueStyle, color: netBalance >= 0 ? 'var(--text-primary)' : 'var(--color-danger)' }}>
            {formatCurrency(netBalance)}
          </h2>
          <div style={cardFooterStyle}>
            <span style={{ color: netBalance >= 0 ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '0.85rem', fontWeight: '500' }}>
              {netBalance >= 0 ? 'Surplus Finansial' : 'Defisit Finansial'}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Row */}
      <div style={analyticsRowStyle}>
        {/* Budget Limit Tracker */}
        <div className="glass-panel" style={{ flex: 1.5, minWidth: '320px' }}>
          <h3 style={sectionTitleStyle}>Indikator Batas Anggaran</h3>
          <p style={subtitleStyle}>Memantau total pengeluaran Anda terhadap batas anggaran bulanan.</p>

          <div style={budgetIndicatorContainerStyle}>
            <div style={budgetHeaderInfoStyle}>
              <span style={{ fontWeight: '600' }}>Penggunaan Anggaran</span>
              <span style={{ fontWeight: '700', color: getBudgetColor(budgetUsagePercent) }}>
                {budgetUsagePercent.toFixed(1)}%
              </span>
            </div>
            
            <div style={progressOuterStyle}>
              <div style={{
                ...progressInnerStyle,
                width: `${budgetUsagePercent}%`,
                backgroundColor: getBudgetColor(budgetUsagePercent)
              }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>Rp 0</span>
              <span>Batas: {formatCurrency(budgetLimit)}</span>
            </div>

            {budgetUsagePercent >= 90 && (
              <div style={alertLimitStyle}>
                <AlertTriangle size={18} color="var(--color-danger)" />
                <span>Peringatan: Pengeluaran Anda hampir atau telah melampaui limit bulanan!</span>
              </div>
            )}
          </div>
        </div>

        {/* Expenses Category Chart */}
        <div className="glass-panel" style={{ flex: 1, minWidth: '320px' }}>
          <h3 style={sectionTitleStyle}>Alokasi Pengeluaran</h3>
          <p style={subtitleStyle}>Breakdown pengeluaran berdasarkan kategori.</p>

          <div style={chartContainerStyle}>
            {Object.keys(expenseByCategory).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                {Object.entries(expenseByCategory).map(([catName, amount]) => {
                  const percent = (amount / totalExpense) * 100
                  const color = categoryColors[catName] || '#8b5cf6'
                  return (
                    <div key={catName} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <span style={{ fontWeight: '500' }}>{catName}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{formatCurrency(amount)} ({percent.toFixed(0)}%)</span>
                      </div>
                      <div style={{ height: '8px', backgroundColor: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${percent}%`, backgroundColor: color, borderRadius: '4px' }}></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div style={emptyChartStyle}>
                <HelpCircle size={40} color="var(--text-muted)" />
                <p>Belum ada data pengeluaran dicatat.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="glass-panel" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={sectionTitleStyle}>Aktivitas Transaksi Terakhir</h3>
          <Link to="/transactions" style={viewAllLinkStyle}>Lihat Semua</Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={tableHeaderRowStyle}>
                <th style={thStyle}>Tanggal</th>
                <th style={thStyle}>Deskripsi</th>
                <th style={thStyle}>Kategori</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((t) => (
                <tr key={t.id} style={tableRowStyle}>
                  <td style={tdStyle}>{new Date(t.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td style={{ ...tdStyle, fontWeight: '500' }}>{t.description}</td>
                  <td style={tdStyle}>
                    <span style={{
                      ...categoryBadgeStyle,
                      backgroundColor: t.type === 'income' ? 'var(--color-success-glow)' : 'var(--color-brand-glow)',
                      color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-brand)'
                    }}>
                      {t.categories?.name || 'Uncategorized'}
                    </span>
                  </td>
                  <td style={{
                    ...tdStyle,
                    textAlign: 'right',
                    fontWeight: '600',
                    color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-danger)'
                  }}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    Belum ada riwayat transaksi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const containerStyle = {
  maxWidth: '1200px',
  margin: '2rem auto',
  padding: '0 1.5rem 3rem',
}

const demoBannerStyle = {
  backgroundColor: 'rgba(245, 158, 11, 0.1)',
  border: '1px solid rgba(245, 158, 11, 0.25)',
  borderRadius: '12px',
  padding: '1rem 1.5rem',
  marginBottom: '2rem',
  color: '#fef3c7',
  fontSize: '0.9rem',
  lineHeight: '1.4',
}

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1rem',
  marginBottom: '2.5rem',
}

const titleStyle = {
  fontSize: '2.2rem',
  fontWeight: '800',
  fontFamily: 'Outfit, sans-serif',
  background: 'linear-gradient(135deg, #ffffff, #9ca3af)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  marginBottom: '0.25rem',
}

const subtitleStyle = {
  color: '#9ca3af',
  fontSize: '0.95rem',
}

const gridCardsStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2.5rem',
}

const cardStyle = {
  padding: '1.8rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
}

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}

const cardLabelStyle = {
  fontSize: '0.9rem',
  fontWeight: '500',
  color: '#9ca3af',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const iconBgStyle = {
  width: '42px',
  height: '42px',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const cardValueStyle = {
  fontSize: '2.2rem',
  fontWeight: '800',
  fontFamily: 'Outfit, sans-serif',
}

const cardFooterStyle = {
  borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  paddingTop: '0.75rem',
}

const analyticsRowStyle = {
  display: 'flex',
  gap: '1.5rem',
  flexWrap: 'wrap',
}

const sectionTitleStyle = {
  fontSize: '1.3rem',
  fontFamily: 'Outfit, sans-serif',
  marginBottom: '0.25rem',
}

const budgetIndicatorContainerStyle = {
  marginTop: '2rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
}

const budgetHeaderInfoStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.95rem',
}

const progressOuterStyle = {
  height: '14px',
  backgroundColor: 'var(--bg-primary)',
  borderRadius: '7px',
  overflow: 'hidden',
  border: '1px solid rgba(255, 255, 255, 0.05)',
}

const progressInnerStyle = {
  height: '100%',
  borderRadius: '7px',
  transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
}

const alertLimitStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  marginTop: '1rem',
  color: '#fca5a5',
  fontSize: '0.85rem',
  fontWeight: '500',
}

const chartContainerStyle = {
  minHeight: '200px',
}

const emptyChartStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1rem',
  height: '200px',
  color: 'var(--text-muted)',
  fontSize: '0.9rem',
}

const viewAllLinkStyle = {
  color: 'var(--color-brand)',
  textDecoration: 'none',
  fontSize: '0.9rem',
  fontWeight: '600',
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
}

const tableHeaderRowStyle = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
}

const thStyle = {
  padding: '1rem',
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: '600',
}

const tableRowStyle = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
  transition: 'background 0.2s',
}

const tdStyle = {
  padding: '1.2rem 1rem',
  fontSize: '0.95rem',
  color: 'var(--text-primary)',
}

const categoryBadgeStyle = {
  padding: '0.2rem 0.6rem',
  borderRadius: '6px',
  fontSize: '0.8rem',
  fontWeight: '600',
}
