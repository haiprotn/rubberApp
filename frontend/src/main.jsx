import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/auth'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import HopDongPage from './pages/HopDongPage'
import PhieuCanPage from './pages/PhieuCanPage'
import SanXuatPage from './pages/SanXuatPage'
import { LichHangPage } from './pages/LichHangPage'
import { KhoPage, DanhMucPage, CaiDatPage, BaoCaoPage } from './pages/OtherPages'

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(e) { return { error: e } }
  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] caught:', error, info.componentStack)
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{padding:32,fontFamily:'monospace'}}>
          <h2 style={{color:'#dc2626',marginBottom:12}}>⚠️ Lỗi trang</h2>
          <pre style={{background:'#fef2f2',border:'1px solid #fca5a5',borderRadius:8,padding:16,fontSize:12,whiteSpace:'pre-wrap',wordBreak:'break-all',color:'#991b1b',maxHeight:400,overflow:'auto'}}>
            {this.state.error.message}{'\n\n'}{this.state.error.stack}
          </pre>
          <button onClick={()=>this.setState({error:null})}
            style={{marginTop:16,padding:'8px 16px',background:'#1e3a5f',color:'#fff',border:'none',borderRadius:6,cursor:'pointer',fontSize:13}}>
            🔄 Thử lại
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function PrivateRoute({ children }) {
  const token = useAuthStore(s => s.token)
  return token ? children : <Navigate to="/login" replace />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { fontSize: 13, maxWidth: 400 },
        success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
        error:   { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
      }}/>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index          element={<ErrorBoundary><DashboardPage /></ErrorBoundary>} />
          <Route path="phieu-can" element={<ErrorBoundary><PhieuCanPage /></ErrorBoundary>} />
          <Route path="san-xuat"  element={<ErrorBoundary><SanXuatPage /></ErrorBoundary>} />
          <Route path="hop-dong"  element={<ErrorBoundary><HopDongPage /></ErrorBoundary>} />
          <Route path="lich-hang" element={<ErrorBoundary><LichHangPage /></ErrorBoundary>} />
          <Route path="kho"       element={<ErrorBoundary><KhoPage /></ErrorBoundary>} />
          <Route path="danh-muc"  element={<ErrorBoundary><DanhMucPage /></ErrorBoundary>} />
          <Route path="bao-cao"   element={<ErrorBoundary><BaoCaoPage /></ErrorBoundary>} />
          <Route path="cai-dat"   element={<ErrorBoundary><CaiDatPage /></ErrorBoundary>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
