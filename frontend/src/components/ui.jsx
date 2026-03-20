import { useState } from 'react'

/* ── DESIGN TOKENS ─────────────────────────────────── */
export const T = {
  bg:'#f0f3f8', white:'#ffffff',
  navy950:'#060d1a', navy900:'#0d1b2e', navy800:'#132340',
  navy700:'#1a3058', navy600:'#234070', navy500:'#2d5496',
  blue400:'#3b82f6', blue100:'#dbeafe', blue50:'#eff6ff',
  teal600:'#0f766e', teal500:'#14b8a6', teal100:'#ccfbf1',
  green600:'#16a34a', green500:'#22c55e', green100:'#dcfce7',
  amber600:'#d97706', amber500:'#f59e0b', amber100:'#fef3c7',
  red600:'#dc2626', red500:'#ef4444', red100:'#fee2e2',
  purple500:'#a855f7', purple100:'#f3e8ff',
  gray50:'#f8fafc', gray100:'#f1f5f9', gray200:'#e2e8f0',
  gray300:'#cbd5e1', gray400:'#94a3b8', gray500:'#64748b',
  gray600:'#475569', gray700:'#334155', gray800:'#1e293b',
}

export const STS_MAP = {
  dangsanxuat: {label:'Đang SX',    bg:T.amber100,  fg:T.amber600},
  choduyet:    {label:'Chờ duyệt',  bg:T.gray100,   fg:T.gray500},
  hoanthanh:   {label:'Hoàn thành', bg:T.green100,  fg:T.green600},
  dagannhan:   {label:'Đã gán',     bg:T.blue100,   fg:T.blue400},
  tiepnhan:    {label:'Tiếp nhận',  bg:T.blue100,   fg:T.blue400},
  daxuly:      {label:'Đã xử lý',   bg:T.green100,  fg:T.green600},
  dangxuly:    {label:'Đang XL',    bg:T.amber100,  fg:T.amber600},
  ralo:        {label:'Ra lò ✓',    bg:T.teal100,   fg:T.teal600},
  dangxay:     {label:'Đang sấy',   bg:T.blue100,   fg:T.blue400},
  nhapkho:     {label:'Nhập kho',   bg:T.teal100,   fg:T.teal600},
  xuat:        {label:'Đã xuất',    bg:T.purple100, fg:T.purple500},
  dang:        {label:'Đang TH',    bg:T.amber100,  fg:T.amber600},
  hoan:        {label:'Hoàn tất',   bg:T.green100,  fg:T.green600},
}

export const fmt    = n => n != null ? Number(n).toLocaleString('vi-VN') : '0'
export const fmtUSD = n => n != null ? Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) : '0.00'
export const d      = v => v ?? '—'
export const fmtDate = s => s ? new Date(s).toLocaleDateString('vi-VN') : '—'
export const fmtDT   = s => s ? new Date(s).toLocaleString('vi-VN') : '—'

/* ── CHIP ───────────────────────────────────────────── */
export function Chip({ status, text }) {
  const s = STS_MAP[status] || { label: text || status, bg: T.gray100, fg: T.gray500 }
  return (
    <span style={{ background:s.bg, color:s.fg, borderRadius:4, padding:'2px 8px',
      fontSize:10.5, fontWeight:700, whiteSpace:'nowrap', display:'inline-block' }}>
      {s.label}
    </span>
  )
}

/* ── BUTTON ─────────────────────────────────────────── */
export function Btn({ c, onClick, v='primary', sz='md', disabled, icon, full, type='button' }) {
  const vs = {
    primary: {bg:T.navy700,  fg:T.white,  bd:T.navy700},
    success: {bg:T.green600, fg:T.white,  bd:T.green600},
    danger:  {bg:T.red500,   fg:T.white,  bd:T.red500},
    ghost:   {bg:'transparent',fg:T.navy700,bd:T.gray300},
    teal:    {bg:T.teal600,  fg:T.white,  bd:T.teal600},
    amber:   {bg:T.amber500, fg:T.white,  bd:T.amber500},
    flat:    {bg:T.gray100,  fg:T.gray700,bd:T.gray200},
  }
  const pad = sz==='sm'?'3px 10px':sz==='lg'?'9px 22px':'6px 16px'
  const fs  = sz==='sm'?11:12
  const x   = vs[v]||vs.primary
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      background:disabled?'#e2e8f0':x.bg, color:disabled?T.gray400:x.fg,
      border:`1px solid ${disabled?T.gray300:x.bd}`, borderRadius:5,
      padding:pad, fontSize:fs, fontWeight:600, cursor:disabled?'not-allowed':'pointer',
      display:'inline-flex', alignItems:'center', gap:5, fontFamily:'inherit',
      whiteSpace:'nowrap', width:full?'100%':undefined, justifyContent:full?'center':undefined,
    }}>{icon&&<span style={{fontSize:fs+1}}>{icon}</span>}{c}</button>
  )
}

/* ── FORM FIELDS ────────────────────────────────────── */
const iSty = (ro, err) => ({
  width:'100%', border:`1px solid ${err?T.red500:ro?T.gray200:T.gray300}`,
  borderRadius:4, padding:'6px 9px', fontSize:12,
  background:ro?'#f8fafc':T.white, color:T.gray900,
  boxSizing:'border-box', fontFamily:'inherit', outline:'none',
})

export function Fi({ label, value, onChange, type='text', ro, req, span, placeholder, err, min, max }) {
  return (
    <div style={{ gridColumn:`span ${span||1}` }}>
      {label && <div style={{ fontSize:11, color:T.gray500, fontWeight:600, marginBottom:3 }}>
        {label}{req && <span style={{ color:T.red500 }}> *</span>}
      </div>}
      <input type={type} value={value??''} onChange={e=>onChange&&onChange(e.target.value)}
        readOnly={ro} placeholder={placeholder||''} min={min} max={max}
        style={iSty(ro, err)} />
      {err && <div style={{ fontSize:10, color:T.red500, marginTop:2 }}>{err}</div>}
    </div>
  )
}

export function Fs({ label, value, onChange, options, ro, req, span }) {
  if (ro) return <Fi label={label} value={value} ro span={span} />
  return (
    <div style={{ gridColumn:`span ${span||1}` }}>
      {label && <div style={{ fontSize:11, color:T.gray500, fontWeight:600, marginBottom:3 }}>
        {label}{req && <span style={{ color:T.red500 }}> *</span>}
      </div>}
      <select value={value??''} onChange={e=>onChange(e.target.value)} style={iSty(false)}>
        <option value=''>— Chọn —</option>
        {options.map(o => <option key={o.v??o} value={o.v??o}>{o.l??o}</option>)}
      </select>
    </div>
  )
}

export function Fta({ label, value, onChange, ro, span, rows=3 }) {
  return (
    <div style={{ gridColumn:`span ${span||1}` }}>
      {label && <div style={{ fontSize:11, color:T.gray500, fontWeight:600, marginBottom:3 }}>{label}</div>}
      <textarea value={value??''} onChange={e=>onChange&&onChange(e.target.value)}
        readOnly={ro} rows={rows} style={{ ...iSty(ro), resize:'vertical', minHeight:rows*22 }} />
    </div>
  )
}

/* ── DATA TABLE ─────────────────────────────────────── */
export function DT({ cols, rows, selId, onSel, rk='id', compact, maxH, loading }) {
  return (
    <div style={{ overflowX:'auto', overflowY:'auto', flex:1, maxHeight:maxH }}>
      {loading && (
        <div style={{ textAlign:'center', padding:32, color:T.gray400 }}>
          ⏳ Đang tải...
        </div>
      )}
      {!loading && (
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11.5 }}>
          <thead style={{ position:'sticky', top:0, zIndex:2 }}>
            <tr>{cols.map(c => (
              <th key={c.k} style={{
                padding:compact?'4px 8px':'6px 10px', textAlign:c.r?'right':'left',
                background:T.navy800, color:T.white, fontWeight:700, fontSize:11,
                whiteSpace:'nowrap', borderRight:`1px solid ${T.navy600}`, minWidth:c.min||60,
              }}>{c.label}</th>
            ))}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const sel = row[rk] === selId
              return (
                <tr key={row[rk]??i} onClick={() => onSel&&onSel(sel?null:row)}
                  style={{ background:sel?'#bfdbfe':i%2===0?T.white:T.gray50,
                    borderBottom:`1px solid ${T.gray200}`, cursor:onSel?'pointer':'default' }}
                  onMouseEnter={e=>{ if(!sel) e.currentTarget.style.background='#dbeafe88' }}
                  onMouseLeave={e=>{ e.currentTarget.style.background=sel?'#bfdbfe':i%2===0?T.white:T.gray50 }}>
                  {cols.map(c => (
                    <td key={c.k} style={{
                      padding:compact?'3px 8px':'5px 10px', whiteSpace:'nowrap',
                      textAlign:c.r?'right':'left',
                      color:c.fg?c.fg(row):T.gray700, fontWeight:c.bold?600:400,
                    }}>
                      {c.render ? c.render(row,i) : d(row[c.k])}
                    </td>
                  ))}
                </tr>
              )
            })}
            {!rows.length && !loading && (
              <tr><td colSpan={cols.length} style={{ padding:24, textAlign:'center',
                color:T.gray400, fontSize:12, fontStyle:'italic' }}>
                Không có dữ liệu
              </td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}

/* ── MODAL ──────────────────────────────────────────── */
export function Modal({ title, open, onClose, children, w=520, accent=T.navy800 }) {
  if (!open) return null
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:1000,
      display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}
      onClick={e=>{ if(e.target===e.currentTarget) onClose() }}>
      <div style={{ background:T.white, borderRadius:10, width:w, maxWidth:'96vw',
        maxHeight:'92vh', display:'flex', flexDirection:'column',
        boxShadow:'0 24px 80px rgba(0,0,0,.35)' }}>
        <div style={{ background:accent, borderRadius:'10px 10px 0 0', padding:'10px 16px',
          display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
          <span style={{ color:T.white, fontWeight:700, fontSize:13 }}>{title}</span>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,.15)', border:'none',
            color:T.white, width:24, height:24, borderRadius:'50%', cursor:'pointer',
            fontSize:13, display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:20 }}>{children}</div>
      </div>
    </div>
  )
}

/* ── TABS ───────────────────────────────────────────── */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display:'flex', borderBottom:`2px solid ${T.gray200}`,
      background:T.gray50, flexShrink:0, flexWrap:'wrap' }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          padding:'8px 16px', border:'none', background:'none',
          borderBottom:`2px solid ${active===t.id?T.navy700:'transparent'}`, marginBottom:-2,
          color:active===t.id?T.navy700:T.gray500, fontWeight:active===t.id?700:400,
          fontSize:12, cursor:'pointer', fontFamily:'inherit',
          display:'flex', alignItems:'center', gap:4, whiteSpace:'nowrap',
        }}>
          {t.icon&&<span>{t.icon}</span>}
          {t.label}
          {t.badge != null && <span style={{ background:T.red500, color:'#fff',
            borderRadius:10, padding:'0 5px', fontSize:9, fontWeight:700 }}>{t.badge}</span>}
        </button>
      ))}
    </div>
  )
}

/* ── TOOLBAR ────────────────────────────────────────── */
export function Toolbar({ children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 12px',
      background:T.gray50, borderBottom:`1px solid ${T.gray200}`, flexShrink:0, flexWrap:'wrap' }}>
      {children}
    </div>
  )
}

export function Sep() {
  return <div style={{ width:1, height:20, background:T.gray300 }} />
}

/* ── CARD ───────────────────────────────────────────── */
export function Card({ title, accent=T.navy700, children, action, noPad }) {
  return (
    <div style={{ background:T.white, borderRadius:8, border:`1px solid ${T.gray200}`,
      overflow:'hidden', boxShadow:'0 1px 3px rgba(0,0,0,.06)' }}>
      <div style={{ background:accent, padding:'7px 14px', display:'flex',
        justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ color:T.white, fontWeight:700, fontSize:12, letterSpacing:.3 }}>{title}</span>
        {action}
      </div>
      <div style={noPad?{}:{padding:14}}>{children}</div>
    </div>
  )
}

/* ── GRID ───────────────────────────────────────────── */
export function Grid({ cols=2, gap=12, children }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap }}>
      {children}
    </div>
  )
}

/* ── INFO ROW ───────────────────────────────────────── */
export function InfoRow({ label, value, color }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
      padding:'5px 0', borderBottom:`1px solid ${T.gray100}` }}>
      <span style={{ fontSize:11, color:T.gray500 }}>{label}</span>
      <span style={{ fontSize:12, fontWeight:600, color:color||T.gray800 }}>{d(value)}</span>
    </div>
  )
}

/* ── LOADING SPINNER ────────────────────────────────── */
export function Spinner() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:48 }}>
      <div style={{ width:36, height:36, border:`3px solid ${T.gray200}`,
        borderTopColor:T.navy700, borderRadius:'50%', animation:'spin .8s linear infinite' }}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

/* ── CONFIRM DELETE HOOK ────────────────────────────── */
export function useConfirm() {
  return (msg) => window.confirm(msg || 'Xác nhận xóa?')
}
