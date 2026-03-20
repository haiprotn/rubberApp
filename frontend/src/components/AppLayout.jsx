import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { useVuSanXuatStore, QUY_TRINH_OPTIONS, getQuyTrinhLabel } from '../store/vuSanXuat'
import { T } from '../components/ui'

const NAV = [
  { to:'/',         label:'Tổng quan',     icon:'⬛' },
  { to:'/phieu-can',label:'Phiếu cân',     icon:'⚖️' },
  { to:'/san-xuat', label:'Sản xuất',      icon:'🏭' },
  { to:'/hop-dong', label:'Hợp đồng',      icon:'📋' },
  { to:'/lich-hang',label:'Lịch hàng',     icon:'🚢' },
  { to:'/kho',      label:'Kho',           icon:'🏪' },
  { to:'/danh-muc', label:'Danh mục',      icon:'📁' },
  { to:'/bao-cao',  label:'Báo cáo',       icon:'📊' },
  { to:'/cai-dat',  label:'Cài đặt',       icon:'⚙️' },
]

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const nav = useNavigate()
  const [collapsed,   setCollapsed]   = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [qtModal,     setQtModal]     = useState(false)

  const { activeSeason, selectedQuyTrinh, loadActiveSeason, setQuyTrinh } = useVuSanXuatStore()

  useEffect(() => { loadActiveSeason() }, [loadActiveSeason])

  const doLogout = () => { logout(); nav('/login') }
  const closeMobile = () => setMobileOpen(false)

  return (
    <div style={{ display:'flex', height:'100vh', fontFamily:"'Segoe UI',system-ui,sans-serif", background:T.bg }}>
      <style>{`
        *{box-sizing:border-box}
        input:focus,select:focus,textarea:focus{outline:2px solid ${T.navy500};outline-offset:1px}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
        @keyframes spin{to{transform:rotate(360deg)}}

        .nav-link{
          display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;
          text-decoration:none;color:#94a3b8;font-size:12px;font-weight:500;
          transition:all .15s;margin-bottom:2px;white-space:nowrap;overflow:hidden
        }
        .nav-link:hover{background:rgba(255,255,255,.08);color:#e2e8f0}
        .nav-link.active{background:${T.navy600};color:${T.white};font-weight:700}

        /* ── Mobile nav link: bigger touch target ── */
        .nav-link-mob{
          display:flex;align-items:center;gap:12px;
          padding:12px 16px;
          text-decoration:none;color:#94a3b8;font-size:14px;font-weight:500;
          border-bottom:1px solid ${T.navy800};
          transition:background .1s;
        }
        .nav-link-mob:hover{background:rgba(255,255,255,.06);color:#e2e8f0}
        .nav-link-mob.active{background:${T.navy600};color:${T.white};font-weight:700}

        /* ── Sidebar: hidden on mobile by default ── */
        .app-sidebar { display:flex; }
        .mob-overlay  { display:none; }
        .mob-topbar   { display:none; }

        @media(max-width:700px){
          /* hide desktop sidebar */
          .app-sidebar { display:none !important; }

          /* mobile top bar */
          .mob-topbar {
            display:flex !important;
            align-items:center; gap:10px;
            padding:0 12px; height:48px; flex-shrink:0;
            background:${T.navy950};
            border-bottom:1px solid ${T.navy800};
          }

          /* drawer overlay */
          .mob-overlay {
            display:block;
            position:fixed; inset:0; z-index:200;
          }
          .mob-drawer {
            position:absolute; top:0; left:0; bottom:0;
            width:260px; background:${T.navy950};
            display:flex; flex-direction:column;
            box-shadow:4px 0 24px rgba(0,0,0,.5);
            overflow-y:auto;
          }
          .mob-backdrop {
            position:absolute; inset:0;
            background:rgba(0,0,0,.5);
          }

          /* hide desktop topbar on mobile */
          .desktop-topbar { display:none !important; }
        }
      `}</style>

      {/* ── DESKTOP SIDEBAR ─────────────────────────────── */}
      <aside className="app-sidebar" style={{
        width: collapsed ? 52 : 200, flexShrink:0,
        background:T.navy950, flexDirection:'column',
        transition:'width .2s', overflow:'hidden',
        boxShadow:'2px 0 12px rgba(0,0,0,.4)',
      }}>
        {/* Logo */}
        <div style={{ padding:'14px 10px', borderBottom:`1px solid ${T.navy700}`, flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:32, height:32, background:T.teal600, borderRadius:6,
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>🎩</div>
            {!collapsed && (
              <div>
                <div style={{ fontSize:11, fontWeight:900, color:T.white, letterSpacing:.5 }}>HHH RUBBER</div>
                <div style={{ fontSize:8, color:'#475569', letterSpacing:1.5 }}>MỦ CAO SU</div>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'8px 6px', overflowY:'auto', overflowX:'hidden' }}>
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to==='/'} className="nav-link">
              <span style={{ fontSize:16, flexShrink:0 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User & collapse */}
        <div style={{ padding:'8px 6px', borderTop:`1px solid ${T.navy800}`, flexShrink:0 }}>
          {!collapsed && (
            <div style={{ padding:'6px 8px', marginBottom:6 }}>
              <div style={{ fontSize:11, fontWeight:700, color:T.white }}>{user?.ho_ten}</div>
              <div style={{ fontSize:10, color:'#64748b', marginTop:1 }}>{user?.role}</div>
            </div>
          )}
          <button onClick={doLogout} style={{ width:'100%', background:'transparent',
            border:'none', color:'#64748b', padding:'6px 8px', borderRadius:4,
            cursor:'pointer', fontSize:11, textAlign:'left', display:'flex', alignItems:'center', gap:6 }}>
            <span>🚪</span>{!collapsed && 'Đăng xuất'}
          </button>
          <button onClick={() => setCollapsed(p=>!p)} style={{ width:'100%', background:'transparent',
            border:'none', color:'#475569', padding:'6px 8px', borderRadius:4,
            cursor:'pointer', fontSize:11, textAlign:'left', marginTop:2,
            display:'flex', alignItems:'center', gap:6 }}>
            <span>{collapsed?'▶':'◀'}</span>{!collapsed && 'Thu gọn'}
          </button>
        </div>
      </aside>

      {/* ── MOBILE DRAWER ───────────────────────────────── */}
      {mobileOpen && (
        <div className="mob-overlay">
          <div className="mob-backdrop" onClick={closeMobile} />
          <div className="mob-drawer">
            {/* Header */}
            <div style={{ padding:'16px', borderBottom:`1px solid ${T.navy800}`,
              display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
              <div style={{ width:32, height:32, background:T.teal600, borderRadius:6,
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🎩</div>
              <div>
                <div style={{ fontSize:12, fontWeight:900, color:T.white }}>HHH RUBBER</div>
                <div style={{ fontSize:9, color:'#475569', letterSpacing:1 }}>MỦ CAO SU</div>
              </div>
              <button onClick={closeMobile} style={{ marginLeft:'auto', background:'transparent',
                border:'none', color:'#64748b', fontSize:20, cursor:'pointer', lineHeight:1 }}>✕</button>
            </div>

            {/* Links */}
            <nav style={{ flex:1, overflowY:'auto' }}>
              {NAV.map(item => (
                <NavLink key={item.to} to={item.to} end={item.to==='/'} className="nav-link-mob"
                  onClick={closeMobile}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* User */}
            <div style={{ padding:'12px 16px', borderTop:`1px solid ${T.navy800}`, flexShrink:0 }}>
              <div style={{ fontSize:13, fontWeight:700, color:T.white, marginBottom:2 }}>{user?.ho_ten}</div>
              <div style={{ fontSize:11, color:'#64748b', marginBottom:10 }}>{user?.role}</div>
              <button onClick={doLogout} style={{ background:'transparent', border:`1px solid ${T.navy700}`,
                color:'#94a3b8', padding:'8px 14px', borderRadius:6, cursor:'pointer',
                fontSize:12, width:'100%', textAlign:'left', display:'flex', alignItems:'center', gap:8 }}>
                <span>🚪</span> Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN ────────────────────────────────────────── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>

        {/* Mobile top bar */}
        <div className="mob-topbar">
          <button onClick={() => setMobileOpen(true)} style={{ background:'transparent', border:'none',
            color:T.white, fontSize:22, cursor:'pointer', padding:'4px', lineHeight:1, flexShrink:0 }}>
            ☰
          </button>
          <div style={{ width:24, height:24, background:T.teal600, borderRadius:5,
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, flexShrink:0 }}>🎩</div>
          <span style={{ fontSize:13, fontWeight:800, color:T.white }}>HHH Rubber</span>
          <div style={{ marginLeft:'auto', fontSize:10, color:'#64748b' }}>
            {new Date().toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'2-digit' })}
          </div>
        </div>

        {/* Desktop top bar */}
        <header className="desktop-topbar" style={{ background:T.white, borderBottom:`1px solid ${T.gray200}`,
          padding:'0 16px', height:36, display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background:T.green500, animation:'pulse 2s infinite' }}/>
          <span style={{ fontSize:10, color:T.gray400 }}>Online</span>
          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
            {/* Vụ sản xuất */}
            <span style={{ fontSize:11, color:T.navy700, fontWeight:700 }}>
              🌿 Vụ SX: {activeSeason ? activeSeason.ten_vu : <span style={{color:T.red500}}>Chưa chọn</span>}
            </span>
            {/* Quy trình selector */}
            <button onClick={()=>setQtModal(true)} style={{
              fontSize:10, padding:'2px 8px', borderRadius:4,
              background: selectedQuyTrinh ? T.teal600 : T.amber600,
              color: T.white, border:'none', cursor:'pointer', fontWeight:700
            }}>
              ⚙️ {selectedQuyTrinh ? getQuyTrinhLabel(selectedQuyTrinh) : 'Chọn quy trình'}
            </button>
            <span style={{ fontSize:10, color:T.gray400 }}>
              {new Date().toLocaleDateString('vi-VN', { weekday:'short', day:'2-digit', month:'2-digit', year:'numeric' })}
            </span>
          </div>
        </header>

        {/* Quy trình modal */}
        {qtModal && (
          <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.5)' }} onClick={()=>setQtModal(false)}/>
            <div style={{ position:'relative', background:T.white, borderRadius:10, padding:24, width:460,
              boxShadow:'0 20px 60px rgba(0,0,0,.3)', zIndex:1 }}>
              <div style={{ fontSize:16, fontWeight:800, color:T.navy800, marginBottom:6 }}>⚙️ Chọn Quy trình sản xuất</div>
              <div style={{ fontSize:12, color:T.gray500, marginBottom:18 }}>
                Vụ sản xuất: <strong style={{color:T.navy700}}>{activeSeason?.ten_vu || 'Chưa có vụ active'}</strong><br/>
                Mỗi lần nhập liệu phải chọn đúng quy trình đang thực hiện.
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {QUY_TRINH_OPTIONS.map(qt => (
                  <button key={qt.v} onClick={()=>{ setQuyTrinh(qt.v); setQtModal(false) }}
                    style={{
                      padding:'12px 16px', borderRadius:8, border:`2px solid ${selectedQuyTrinh===qt.v?T.teal600:T.gray200}`,
                      background: selectedQuyTrinh===qt.v ? T.teal50||'#f0fdfa' : T.white,
                      color: selectedQuyTrinh===qt.v ? T.teal700||T.teal600 : T.navy700,
                      cursor:'pointer', textAlign:'left', fontWeight:700, fontSize:13,
                      display:'flex', alignItems:'center', gap:12,
                      transition:'all .15s',
                    }}>
                    <span style={{ fontSize:22 }}>
                      {qt.v==='COM_MU_NUOC'?'🧱':qt.v==='MU_TO'?'📄':'🧪'}
                    </span>
                    <div>
                      <div>{qt.l}</div>
                      <div style={{ fontSize:11, fontWeight:400, color:T.gray500, marginTop:2 }}>
                        {qt.v==='COM_MU_NUOC'?'Mủ nước → Hồ tiếp nhận → Thùng sấy → Cốm':
                         qt.v==='MU_TO'?'Mủ nước → Cán → Sấy khô → Tờ mủ':
                         'Ly tâm → Tách nước → Cô đặc → Mủ latex'}
                      </div>
                    </div>
                    {selectedQuyTrinh===qt.v && <span style={{ marginLeft:'auto', color:T.teal600, fontSize:18 }}>✓</span>}
                  </button>
                ))}
              </div>
              <button onClick={()=>setQtModal(false)} style={{
                marginTop:16, width:'100%', padding:'8px', borderRadius:6,
                background:T.gray100, border:'none', cursor:'pointer', fontSize:12, color:T.gray500
              }}>Đóng</button>
            </div>
          </div>
        )}

        {/* Page content */}
        <main style={{ flex:1, overflow:'hidden', display:'flex', flexDirection:'column' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
