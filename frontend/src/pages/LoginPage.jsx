import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authApi } from '../api'
import { useAuthStore } from '../store/auth'
import { T } from '../components/ui'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const login = useAuthStore(s => s.login)
  const nav = useNavigate()

  const submit = async e => {
    e.preventDefault()
    if (!form.username || !form.password) return toast.error('Nhập tài khoản và mật khẩu')
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      login({ id: data.user_id, username: data.username, role: data.role, ho_ten: data.ho_ten }, data.access_token)
      toast.success(`Chào mừng, ${data.ho_ten}!`)
      nav('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', background:`linear-gradient(135deg,${T.navy950} 0%,${T.navy700} 100%)`,
      display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div style={{ width:400, background:T.white, borderRadius:14,
        boxShadow:'0 32px 80px rgba(0,0,0,.5)', overflow:'hidden' }}>
        {/* Header */}
        <div style={{ background:T.navy900, padding:'28px 32px', textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:8 }}>🎩</div>
          <div style={{ color:T.white, fontWeight:900, fontSize:22, letterSpacing:.5 }}>HHH RUBBER</div>
          <div style={{ color:'#475569', fontSize:12, letterSpacing:2, marginTop:4 }}>
            QUẢN LÝ SẢN XUẤT MỦ CAO SU
          </div>
        </div>
        {/* Form */}
        <form onSubmit={submit} style={{ padding:'28px 32px' }}>
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, fontWeight:700, color:T.gray600, display:'block', marginBottom:6 }}>
              Tài khoản
            </label>
            <input
              value={form.username}
              onChange={e => setForm(p => ({...p, username: e.target.value}))}
              placeholder="Nhập username..."
              autoFocus
              style={{ width:'100%', border:`1px solid ${T.gray300}`, borderRadius:6,
                padding:'10px 12px', fontSize:13, outline:'none', boxSizing:'border-box' }}
            />
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={{ fontSize:12, fontWeight:700, color:T.gray600, display:'block', marginBottom:6 }}>
              Mật khẩu
            </label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm(p => ({...p, password: e.target.value}))}
              placeholder="Nhập mật khẩu..."
              style={{ width:'100%', border:`1px solid ${T.gray300}`, borderRadius:6,
                padding:'10px 12px', fontSize:13, outline:'none', boxSizing:'border-box' }}
            />
          </div>
          <button type="submit" disabled={loading} style={{
            width:'100%', padding:'11px', background:loading?T.gray300:T.navy700,
            color:T.white, border:'none', borderRadius:6, fontSize:13, fontWeight:700,
            cursor:loading?'not-allowed':'pointer', letterSpacing:.5,
          }}>
            {loading ? '⏳ Đang đăng nhập...' : '🔐 Đăng nhập'}
          </button>
        </form>
        <div style={{ textAlign:'center', padding:'0 0 20px', color:T.gray400, fontSize:11 }}>
          Demo: admin / admin@2026
        </div>
      </div>
    </div>
  )
}
