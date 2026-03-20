import { useEffect, useState } from 'react'
import { dashApi } from '../api'
import { T, fmt, fmtUSD, Card, Spinner } from '../components/ui'

const FLOW = [
  { step:'1', label:'Tiếp nhận\nmủ vào hồ', icon:'🏊', c:T.teal600 },
  { step:'2', label:'Pha trộn\nhóa chất',   icon:'🧪', c:T.navy700 },
  { step:'3', label:'Đánh đông\n→ Mương',   icon:'💧', c:T.blue400 },
  { step:'4', label:'Cán',                   icon:'⚙️', c:T.amber600 },
  { step:'5', label:'Băm',                   icon:'🔪', c:T.amber600 },
  { step:'6', label:'Sấy',                   icon:'🔥', c:T.red500 },
  { step:'7', label:'Đóng gói\nKiện/Lô',    icon:'📦', c:T.green600 },
]

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashApi.stats().then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  const cards = [
    { label:'HĐ đang SX',       val: stats?.hd_dang_sx ?? 0,     icon:'📋', c:T.navy700,  sub:'hợp đồng' },
    { label:'Hồ đang xử lý',    val: stats?.ho_dang_xl ?? 0,     icon:'🏊', c:T.teal600,  sub:'hồ chứa' },
    { label:'Thùng đang sấy',   val: stats?.thung_dang_say ?? 0, icon:'🔥', c:T.amber600, sub:'thùng sấy' },
    { label:'Kiện nhập kho',    val: stats?.kien_nhap_kho ?? 0,  icon:'📦', c:T.green600, sub:'kiện TP' },
    { label:'Phiếu cân chờ',    val: stats?.phieu_can_cho_duyet ?? 0, icon:'⚖️', c:T.red500, sub:'chờ gán nhận' },
    { label:'Tổng USD hợp đồng',val:`$${fmtUSD(stats?.tong_gia_tri_usd??0)}`, icon:'💵', c:T.teal500, sub:'giá trị XK' },
  ]

  return (
    <div style={{ padding:16, overflowY:'auto', height:'100%' }}>
      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10, marginBottom:16 }}>
        {cards.map(s => (
          <div key={s.label} style={{ background:T.white, border:`1px solid ${T.gray200}`,
            borderTop:`3px solid ${s.c}`, borderRadius:8, padding:'12px 14px',
            boxShadow:'0 1px 4px rgba(0,0,0,.06)' }}>
            <div style={{ fontSize:22, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:900, color:s.c }}>{s.val}</div>
            <div style={{ fontSize:11, color:T.gray700, fontWeight:600 }}>{s.label}</div>
            <div style={{ fontSize:10, color:T.gray400, marginTop:1 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Production flow diagram */}
      <div style={{ background:T.white, border:`1px solid ${T.gray200}`, borderRadius:8,
        padding:'12px 16px', marginBottom:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:T.navy800, marginBottom:12 }}>
          🏭 QUI TRÌNH SẢN XUẤT MỦ CỐM — SVR 3L / CV50 / CV60
        </div>
        <div style={{ display:'flex', alignItems:'center', overflowX:'auto', gap:0 }}>
          {FLOW.map((s, i) => (
            <div key={s.step} style={{ display:'flex', alignItems:'center', flex:1, minWidth:80 }}>
              <div style={{ textAlign:'center', flex:1 }}>
                <div style={{ width:42, height:42, borderRadius:'50%', background:s.c,
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:18,
                  margin:'0 auto 5px', boxShadow:`0 2px 8px ${s.c}44` }}>{s.icon}</div>
                <div style={{ fontSize:9.5, color:s.c, fontWeight:700,
                  whiteSpace:'pre-line', lineHeight:1.3 }}>{s.label}</div>
              </div>
              {i < FLOW.length-1 && <div style={{ fontSize:18, color:T.gray300, flexShrink:0 }}>→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Quick info */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
        <Card title="📋 Tài khoản mặc định" accent={T.navy700}>
          {[['admin','admin@2026','Quản trị'],['qlsx','qlsx@2026','QL SX'],['kinhdoanh','kd@2026','Kinh doanh'],
            ['thukho','kho@2026','Thủ kho'],['canxe','can@2026','Cân xe']].map(([u,p,r])=>(
            <div key={u} style={{ display:'flex', justifyContent:'space-between', fontSize:11,
              padding:'4px 0', borderBottom:`1px solid ${T.gray100}` }}>
              <span style={{ fontFamily:'monospace', color:T.navy700, fontWeight:700 }}>{u}</span>
              <span style={{ color:T.gray500 }}>{p}</span>
              <span style={{ color:T.teal600, fontWeight:600 }}>{r}</span>
            </div>
          ))}
        </Card>
        <Card title="🔗 API Endpoints" accent={T.teal600}>
          {['/api/docs','Swagger UI','/api/phieu-can','Phiếu cân','/api/ho-chua','Hồ chứa','/api/thung-say','Thùng sấy'].reduce((a,_,i,arr)=>i%2===0?[...a,[arr[i],arr[i+1]]]:a,[]).map(([ep,label])=>(
            <div key={ep} style={{ display:'flex', justifyContent:'space-between', fontSize:11,
              padding:'4px 0', borderBottom:`1px solid ${T.gray100}` }}>
              <span style={{ fontFamily:'monospace', color:T.teal600, fontSize:10 }}>{ep}</span>
              <span style={{ color:T.gray500 }}>{label}</span>
            </div>
          ))}
        </Card>
        <Card title="📦 Cấu trúc Lô thành phẩm" accent={T.amber600}>
          <div style={{ fontSize:11, color:T.gray600, lineHeight:1.8 }}>
            <div>📦 <strong>1 Lô</strong> = 2 Kiện (A + B)</div>
            <div>📋 <strong>1 Kiện</strong> = 36 Bành</div>
            <div>⚖️ <strong>1 Bành</strong> = 33.33 kg</div>
            <div>🧮 <strong>1 Lô</strong> = 72 bành = 2,400 kg</div>
            <div style={{ marginTop:8, color:T.amber600, fontWeight:600 }}>
              1 Kiện có thể từ 1–2 thùng khác nhau
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
