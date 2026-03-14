import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import LoginPage from './components/LoginPage'
import Sidebar from './components/Sidebar'
import KPICards from './components/KPICards'
import BarChart from './components/BarChart'
import DonutChart from './components/DonutChart'
import TransactionTable from './components/TransactionTable'
import TransactionModal from './components/TransactionModal'
import './App.css'

export default function App() {
  const [user,    setUser]    = useState(null)
  const [txs,     setTxs]     = useState([])
  const [modal,   setModal]   = useState(false)
  const [editTx,  setEditTx]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [page,    setPage]    = useState('dashboard')
  const [theme,   setTheme]   = useState('dark')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => { if (user) loadTxs() }, [user])
  useEffect(() => { document.body.setAttribute('data-theme', theme) }, [theme])

  const loadTxs = async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
    if (!error) setTxs(data || [])
  }

  const addTx = async (tx) => {
    await supabase.from('transactions').insert([{ ...tx, user_id: user.id }])
    loadTxs()
  }

  const updateTx = async (id, tx) => {
    await supabase.from('transactions').update(tx).eq('id', id)
    loadTxs()
  }

  const deleteTx = async (id) => {
    await supabase.from('transactions').delete().eq('id', id)
    loadTxs()
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setTxs([])
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f0f0e' }}>
      <div style={{ color: '#9a968e', fontSize: 14 }}>Loading…</div>
    </div>
  )

  if (!user) return <LoginPage onLogin={setUser} />

  const now = new Date()
  const dateStr = now.toLocaleString('default', { month: 'long', year: 'numeric' }) +
    ' · Fiscal Q' + Math.ceil((now.getMonth() + 1) / 3)

  return (
    <div className="layout">
      <Sidebar page={page} onNavigate={setPage} user={user} onLogout={logout} />
      <main className="main">
        <div className="page-header">
          <div>
            <div className="page-title">Financial Overview</div>
            <div className="page-sub">{dateStr}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
            </button>
            <button className="btn btn-primary" onClick={() => { setEditTx(null); setModal(true) }}>
              + New Transaction
            </button>
          </div>
        </div>
        <KPICards txs={txs} />
        <div className="charts-row">
          <BarChart txs={txs} />
          <DonutChart txs={txs} />
        </div>
        <TransactionTable txs={txs} onDelete={deleteTx} onEdit={(tx) => { setEditTx(tx); setModal(true) }} />
      </main>
      {modal && (
        <TransactionModal
          tx={editTx}
          onClose={() => { setModal(false); setEditTx(null) }}
          onSave={(tx) => {
            if (editTx) updateTx(editTx.id, tx)
            else addTx(tx)
            setModal(false); setEditTx(null)
          }}
        />
      )}
    </div>
  )
}
