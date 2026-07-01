import React, { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { Plus, Trash2, Calendar, FileText, Tag, DollarSign, AlertTriangle } from 'lucide-react'

export default function Transactions() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  // Form State
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Default Categories to use as mock/initial seeding
  const defaultCategories = [
    { id: 'cat-1', name: 'Makanan', type: 'expense' },
    { id: 'cat-2', name: 'Transportasi', type: 'expense' },
    { id: 'cat-3', name: 'Tagihan', type: 'expense' },
    { id: 'cat-4', name: 'Gaji', type: 'income' },
    { id: 'cat-5', name: 'Hiburan', type: 'expense' }
  ]

  // Default Mock Transactions
  const mockTransactions = [
    { id: '1', amount: 8500000, type: 'income', description: 'Gaji Bulanan', transaction_date: new Date().toISOString(), category_id: 'cat-4', categories: { name: 'Gaji', type: 'income' } },
    { id: '2', amount: 1200000, type: 'expense', description: 'Belanja Bulanan', transaction_date: new Date().toISOString(), category_id: 'cat-1', categories: { name: 'Makanan', type: 'expense' } },
    { id: '3', amount: 450000, type: 'expense', description: 'Bensin & Tol', transaction_date: new Date(Date.now() - 86400000).toISOString(), category_id: 'cat-2', categories: { name: 'Transportasi', type: 'expense' } },
  ]

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      setLoading(true)
      
      // Fetch Categories
      const { data: catData, error: catErr } = await supabase
        .from('categories')
        .select('*')
      
      let fetchedCategories = catData || []
      if (catErr || fetchedCategories.length === 0) {
        fetchedCategories = defaultCategories
      }
      setCategories(fetchedCategories)

      // Fetch Transactions
      const { data: transData, error: transErr } = await supabase
        .from('transactions')
        .select(`
          id,
          amount,
          description,
          transaction_date,
          category_id,
          categories (
            name,
            type
          )
        `)
        .order('transaction_date', { ascending: false })

      if (transErr) throw transErr

      if (!transData || transData.length === 0) {
        setTransactions(mockTransactions)
        setIsDemo(true)
      } else {
        const formatted = transData.map(t => ({
          ...t,
          amount: Number(t.amount),
          type: t.categories?.type || 'expense'
        }))
        setTransactions(formatted)
        setIsDemo(false)
      }
    } catch (err) {
      console.warn('Mengaktifkan mode simulasi karena:', err.message)
      setCategories(defaultCategories)
      setTransactions(mockTransactions)
      setIsDemo(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setFormError('Jumlah uang harus angka positif.')
      setSubmitting(false)
      return
    }

    if (!categoryId) {
      setFormError('Pilih kategori transaksi.')
      setSubmitting(false)
      return
    }

    const selectedCat = categories.find(c => c.id === categoryId)

    if (isDemo) {
      // Simulate CRUD in local state
      const newTransaction = {
        id: Date.now().toString(),
        amount: Number(amount),
        description: description || selectedCat.name,
        transaction_date: new Date(date).toISOString(),
        category_id: categoryId,
        type: selectedCat.type,
        categories: { name: selectedCat.name, type: selectedCat.type }
      }
      setTransactions([newTransaction, ...transactions])
      resetForm()
      setSubmitting(false)
      return
    }

    try {
      // PRD Fase 3: user_id is automatically added by Supabase trigger / RLS from JWT.
      // Do not pass user_id from frontend.
      const { data, error } = await supabase
        .from('transactions')
        .insert([
          {
            amount: Number(amount),
            description: description || selectedCat.name,
            transaction_date: new Date(date).toISOString(),
            category_id: categoryId
          }
        ])
        .select()

      if (error) throw error

      await fetchData()
      resetForm()
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan transaksi.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (isDemo) {
      setTransactions(transactions.filter(t => t.id !== id))
      return
    }

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchData()
    } catch (err) {
      alert('Gagal menghapus transaksi: ' + err.message)
    }
  }

  const resetForm = () => {
    setAmount('')
    setDescription('')
    setCategoryId('')
    setDate(new Date().toISOString().substring(0, 10))
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val)
  }

  return (
    <div style={containerStyle}>
      {isDemo && (
        <div style={demoBannerStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} />
            <span><strong>Mode Simulasi Aktif:</strong> Operasi Tambah/Hapus di bawah hanya akan diperbarui di memori browser. Silakan siapkan data tabel Supabase Anda untuk menyimpan data secara permanen.</span>
          </div>
        </div>
      )}

      <h1 style={titleStyle}>Kelola Transaksi</h1>
      <p style={subtitleStyle}>Catat dan pantau pengeluaran serta pemasukan di workspace Anda.</p>

      <div style={layoutGridStyle}>
        {/* Form panel */}
        <div className="glass-panel" style={formPanelStyle}>
          <h3 style={sectionTitleStyle}>Catat Transaksi Baru</h3>
          
          {formError && (
            <div style={errorContainerStyle}>
              <span style={{ fontSize: '0.85rem' }}>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="amount">Jumlah (IDR)</label>
              <div style={inputWrapperStyle}>
                <DollarSign size={18} style={iconStyle} />
                <input
                  id="amount"
                  type="number"
                  className="form-control"
                  placeholder="Contoh: 100000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="category">Kategori</label>
              <div style={inputWrapperStyle}>
                <Tag size={18} style={iconStyle} />
                <select
                  id="category"
                  className="form-control"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  style={{ ...inputStyle, appearance: 'none', backgroundPosition: 'right 1rem center' }}
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="date">Tanggal</label>
              <div style={inputWrapperStyle}>
                <Calendar size={18} style={iconStyle} />
                <input
                  id="date"
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Keterangan / Deskripsi</label>
              <div style={inputWrapperStyle}>
                <FileText size={18} style={iconStyle} />
                <input
                  id="description"
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Makan siang nasi goreng"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={submitBtnStyle}
            >
              <Plus size={18} />
              <span>{submitting ? 'Menyimpan...' : 'Simpan Transaksi'}</span>
            </button>
          </form>
        </div>

        {/* List panel */}
        <div className="glass-panel" style={listPanelStyle}>
          <h3 style={sectionTitleStyle}>Daftar Transaksi</h3>
          <p style={subtitleStyle}>Riwayat pengeluaran & pemasukan workspace Anda.</p>

          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <thead>
                <tr style={tableHeaderRowStyle}>
                  <th style={thStyle}>Transaksi</th>
                  <th style={thStyle}>Kategori</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Jumlah</th>
                  <th style={{ ...thStyle, width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} style={tableRowStyle}>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '600' }}>{t.description}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(t.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    </td>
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
                      fontWeight: '700',
                      color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-danger)'
                    }}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleDelete(t.id)}
                        style={deleteBtnStyle}
                        title="Hapus Transaksi"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ ...tdStyle, textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                      Belum ada transaksi tercatat. Mulai catat transaksi pertama Anda!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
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

const layoutGridStyle = {
  display: 'flex',
  gap: '2rem',
  flexWrap: 'wrap',
  marginTop: '2.5rem',
}

const formPanelStyle = {
  flex: 1,
  minWidth: '320px',
  height: 'fit-content',
}

const listPanelStyle = {
  flex: 2,
  minWidth: '320px',
}

const sectionTitleStyle = {
  fontSize: '1.3rem',
  fontFamily: 'Outfit, sans-serif',
  marginBottom: '0.25rem',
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
  marginTop: '1.5rem',
  width: '100%',
  height: '46px',
}

const errorContainerStyle = {
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  color: '#fca5a5',
  fontWeight: '500',
}

const tableContainerStyle = {
  marginTop: '1.5rem',
  overflowX: 'auto',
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
  padding: '0.75rem 1rem',
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: '600',
}

const tableRowStyle = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
}

const tdStyle = {
  padding: '1rem',
  fontSize: '0.95rem',
}

const categoryBadgeStyle = {
  padding: '0.2rem 0.5rem',
  borderRadius: '6px',
  fontSize: '0.75rem',
  fontWeight: '600',
}

const deleteBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#6b7280',
  cursor: 'pointer',
  padding: '0.25rem',
  borderRadius: '4px',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

// Inject hover styles
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.innerHTML = `
    button[title="Hapus Transaksi"]:hover {
      color: #ef4444 !important;
      background-color: rgba(239, 68, 68, 0.1) !important;
    }
  `
  document.head.appendChild(style)
}
