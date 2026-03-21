// ════════════════════════════════════════════════════════
// LichHangPage.jsx
// ════════════════════════════════════════════════════════
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { lichHangApi, errMsg } from '../api'
import { T,Btn,Toolbar,Sep,DT,Modal,Grid,Fi,Fs,Fta,Tabs,Chip,fmt,fmtUSD,fmtDate,fmtDT,d } from '../components/ui'

const PT_TT = ['TT','LC','CAD','DP']
const LH_TABS = [
  { id:'si',  label:'Thông tin SI',  icon:'🚢' },
  { id:'tau', label:'Lịch tàu',      icon:'📅' },
  { id:'xuat',label:'Xuất hàng',     icon:'📦' },
  { id:'tt',  label:'Thanh toán',    icon:'💵' },
  { id:'cpl', label:'Complaint',     icon:'⚠️' },
]

export function LichHangPage() {
  const [list,setList]     = useState([])
  const [loading,setLoading] = useState(false)
  const [loai,setLoai]     = useState('XK')
  const [ttFilter,setTtFilter] = useState('')
  const [sel,setSel]       = useState(null)
  const [tab,setTab]       = useState('si')
  const [modal,setModal]   = useState(false)
  const [isNew,setIsNew]   = useState(true)
  const [form,setForm]     = useState({})
  const [saving,setSaving] = useState(false)
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load = useCallback(async()=>{
    setLoading(true)
    try { const {data}=await lichHangApi.list({loai,trang_thai:ttFilter||undefined}); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[loai,ttFilter])

  useEffect(()=>{ load() },[load])

  const openNew = ()=>{ setForm({loai,so_hd:'',khach_hang_ten:'',san_pham_ten:'',sl_ke_hoach:0,trang_thai:'dang'}); setIsNew(true); setModal(true) }
  const openEdit = ()=>{ setForm({...sel}); setIsNew(false); setModal(true) }

  const save = async ()=>{
    setSaving(true)
    try {
      if(isNew) await lichHangApi.create(form)
      else await lichHangApi.update(sel.id,form)
      toast.success('Đã lưu'); setModal(false); setSel(null); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const del = async ()=>{
    if(!sel||!window.confirm('Xóa lịch hàng?')) return
    try{ await lichHangApi.remove(sel.id); toast.success('Đã xóa'); setSel(null); load() }
    catch(e){ toast.error(errMsg(e)) }
  }

  const cols = [
    { k:'so_hd', label:'Số HĐ', min:120, bold:true, fg:_=>T.navy700 },
    { k:'khach_hang_ten', label:'Khách hàng', min:140 },
    { k:'san_pham_ten', label:'Sản phẩm', min:90 },
    { k:'booking', label:'Booking', min:100 },
    { k:'sl_ke_hoach', label:'SL kế hoạch', r:true, min:90 },
    { k:'ngay_tau_chay', label:'Tàu chạy', min:90, render:r=>fmtDate(r.ngay_tau_chay) },
    { k:'cang_dich', label:'Cảng đích', min:100 },
    { k:'so_invoice', label:'Invoice', min:100 },
    { k:'trang_thai', label:'TT', min:80, render:r=><Chip status={r.trang_thai}/> },
  ]

  // Detail panel based on active tab
  const renderDetail = ()=>{
    if(!sel) return null
    const panelSty={padding:14,fontSize:12}
    const lbl=(l,v,c)=>(
      <div style={{display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:`1px solid ${T.gray100}`}}>
        <span style={{color:T.gray500}}>{l}</span>
        <span style={{fontWeight:600,color:c||T.gray800}}>{d(v)}</span>
      </div>
    )
    if(tab==='si') return <div style={panelSty}>
      {lbl('Số booking',sel.booking)}
      {lbl('Cảng đích',sel.cang_dich)}
      {lbl('Thị trường',sel.thi_truong)}
      {lbl('Cắt máng SI',fmtDT(sel.cat_mang_si))}
      {lbl('Cắt máng tại cảng',fmtDT(sel.cat_mang_cang))}
      {lbl('Ngày tàu chạy',fmtDate(sel.ngay_tau_chay),T.teal600)}
    </div>
    if(tab==='tau') return <div style={panelSty}>
      {lbl('Ngày tàu chạy',fmtDate(sel.ngay_tau_chay),T.teal600)}
      {lbl('Cảng đích',sel.cang_dich)}
    </div>
    if(tab==='xuat') return <div style={panelSty}>
      {lbl('Kho đóng hàng',sel.kho)}
      {lbl('Số xe',sel.so_xe)}
      {lbl('Cont / Seal',sel.cont_seal)}
      {lbl('Ngày đóng hàng',fmtDate(sel.ngay_dong_hang))}
      {lbl('Giá trị USD',sel.gia_tri_usd?`$${fmtUSD(sel.gia_tri_usd)}`:null,T.teal600)}
    </div>
    if(tab==='tt') return <div style={panelSty}>
      {lbl('PT thanh toán',sel.pt_tt)}
      {lbl('Số tờ khai',sel.so_to_khai)}
      {lbl('Số invoice',sel.so_invoice)}
      {lbl('Đơn giá',sel.don_gia?`$${fmtUSD(sel.don_gia)}`:null)}
      {lbl('Thành tiền',sel.thanh_tien?`$${fmtUSD(sel.thanh_tien)}`:null,T.teal600)}
      {lbl('Tiền cọc',sel.tien_coc?`$${fmtUSD(sel.tien_coc)}`:null)}
      {lbl('Tiền còn lại',sel.tien_con_lai?`$${fmtUSD(sel.tien_con_lai)}`:null,T.amber600)}
      {lbl('Ngân hàng',sel.ngan_hang)}
      {lbl('Số DHL/FedEx',sel.so_dhl)}
      {lbl('Ngày tiền về',fmtDate(sel.ngay_tien_ve),T.green600)}
    </div>
    if(tab==='cpl') return <div style={panelSty}>
      {sel.complaint ? <div style={{background:T.red100,borderRadius:6,padding:10,color:T.red600}}>{sel.complaint}</div>
        : <div style={{color:T.gray400,fontStyle:'italic'}}>Không có complaint</div>}
    </div>
    return null
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Thêm" v="success" onClick={openNew}/>
        <Btn c="✎ Sửa" v="ghost" disabled={!sel} onClick={openEdit}/>
        <Btn c="✕ Xóa" v="danger" disabled={!sel} onClick={del}/>
        <Sep/>
        {['XK','ND'].map(l=>(
          <button key={l} onClick={()=>{setLoai(l);setSel(null)}} style={{
            padding:'5px 12px',borderRadius:5,border:`1px solid ${loai===l?T.navy700:T.gray300}`,
            background:loai===l?T.navy700:'transparent',color:loai===l?T.white:T.gray600,
            fontSize:11.5,fontWeight:600,cursor:'pointer',fontFamily:'inherit'
          }}>{l==='XK'?'Xuất khẩu':'Nội địa'}</button>
        ))}
        <Sep/>
        {[{v:'',l:'Tất cả'},{v:'dang',l:'Đang TH'},{v:'hoan',l:'Hoàn tất'}].map(o=>(
          <button key={o.v} onClick={()=>setTtFilter(o.v)} style={{
            padding:'4px 10px',borderRadius:4,border:`1px solid ${ttFilter===o.v?T.teal600:T.gray200}`,
            background:ttFilter===o.v?T.teal100:'transparent',color:T.gray600,fontSize:11,cursor:'pointer'
          }}>{o.l}</button>
        ))}
      </Toolbar>

      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        <DT cols={cols} rows={list} selId={sel?.id} onSel={r=>{setSel(r);setTab('si')}} loading={loading}/>
        {sel && (
          <div style={{height:220,flexShrink:0,borderTop:`2px solid ${T.navy700}`,background:T.white,display:'flex',flexDirection:'column'}}>
            <div style={{display:'flex',alignItems:'center',gap:0,background:T.navy900,padding:'0 12px',flexShrink:0}}>
              <span style={{fontSize:11,color:'#64748b',padding:'6px 12px'}}>{sel.so_hd} — {sel.khach_hang_ten}</span>
              <div style={{marginLeft:'auto',display:'flex'}}>
                {LH_TABS.map(t=>(
                  <button key={t.id} onClick={()=>setTab(t.id)} style={{
                    padding:'6px 12px',border:'none',background:tab===t.id?T.navy700:'transparent',
                    borderBottom:`2px solid ${tab===t.id?T.teal500:'transparent'}`,
                    color:tab===t.id?T.white:'#64748b',fontSize:11,fontWeight:tab===t.id?700:400,
                    cursor:'pointer',display:'flex',alignItems:'center',gap:4,fontFamily:'inherit',
                  }}>{t.icon} {t.label}</button>
                ))}
              </div>
            </div>
            <div style={{flex:1,overflowY:'auto'}}>{renderDetail()}</div>
          </div>
        )}
      </div>

      <Modal title={isNew?'Thêm lịch hàng':'Sửa lịch hàng'} open={modal} onClose={()=>setModal(false)} w={700}>
        <Tabs tabs={LH_TABS} active={tab} onChange={setTab}/>
        <div style={{padding:'14px 0'}}>
          {tab==='si' && <Grid cols={3} gap={10}>
            <Fi label="Số HĐ" value={form.so_hd} onChange={v=>f('so_hd',v)}/>
            <Fi label="Khách hàng" value={form.khach_hang_ten} onChange={v=>f('khach_hang_ten',v)}/>
            <Fi label="Sản phẩm" value={form.san_pham_ten} onChange={v=>f('san_pham_ten',v)}/>
            <Fi label="Số booking" value={form.booking} onChange={v=>f('booking',v)}/>
            <Fi label="SL kế hoạch (tấn)" type="number" value={form.sl_ke_hoach} onChange={v=>f('sl_ke_hoach',v)}/>
            <Fi label="Cảng đích" value={form.cang_dich} onChange={v=>f('cang_dich',v)}/>
            <Fi label="Thị trường" value={form.thi_truong} onChange={v=>f('thi_truong',v)}/>
            <Fi label="Cắt máng SI" type="datetime-local" value={form.cat_mang_si?.slice(0,16)||''} onChange={v=>f('cat_mang_si',v)}/>
            <Fi label="Ngày tàu chạy" type="date" value={form.ngay_tau_chay?.slice(0,10)||''} onChange={v=>f('ngay_tau_chay',v)}/>
          </Grid>}
          {tab==='xuat' && <Grid cols={3} gap={10}>
            <Fi label="Kho đóng hàng" value={form.kho} onChange={v=>f('kho',v)}/>
            <Fi label="Số xe" value={form.so_xe} onChange={v=>f('so_xe',v)}/>
            <Fi label="Cont / Seal" value={form.cont_seal} onChange={v=>f('cont_seal',v)}/>
            <Fi label="Ngày đóng hàng" type="date" value={form.ngay_dong_hang?.slice(0,10)||''} onChange={v=>f('ngay_dong_hang',v)}/>
            <Fi label="Giá trị USD" type="number" value={form.gia_tri_usd} onChange={v=>f('gia_tri_usd',v)}/>
          </Grid>}
          {tab==='tt' && <Grid cols={3} gap={10}>
            <Fs label="PT thanh toán" value={form.pt_tt} onChange={v=>f('pt_tt',v)} options={PT_TT}/>
            <Fi label="Số tờ khai" value={form.so_to_khai} onChange={v=>f('so_to_khai',v)}/>
            <Fi label="Số invoice" value={form.so_invoice} onChange={v=>f('so_invoice',v)}/>
            <Fi label="Đơn giá" type="number" value={form.don_gia} onChange={v=>f('don_gia',v)}/>
            <Fi label="Thành tiền" type="number" value={form.thanh_tien} onChange={v=>f('thanh_tien',v)}/>
            <Fi label="Tiền cọc" type="number" value={form.tien_coc} onChange={v=>f('tien_coc',v)}/>
            <Fi label="Ngân hàng" value={form.ngan_hang} onChange={v=>f('ngan_hang',v)}/>
            <Fi label="Số DHL/FedEx" value={form.so_dhl} onChange={v=>f('so_dhl',v)}/>
            <Fi label="Ngày tiền về" type="date" value={form.ngay_tien_ve?.slice(0,10)||''} onChange={v=>f('ngay_tien_ve',v)}/>
          </Grid>}
          {tab==='cpl' && <Fta label="Nội dung complaint" value={form.complaint} onChange={v=>f('complaint',v)} rows={4}/>}
          {!['si','xuat','tt','cpl'].includes(tab) && <div style={{color:T.gray400,textAlign:'center',padding:20}}>Chọn tab để nhập thông tin</div>}
        </div>
        <div style={{display:'flex',justifyContent:'space-between',gap:8,marginTop:8,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Fs label="" value={form.trang_thai||'dang'} onChange={v=>f('trang_thai',v)} options={[{v:'dang',l:'Đang thực hiện'},{v:'hoan',l:'Hoàn tất'}]}/>
          <div style={{display:'flex',gap:8,alignItems:'flex-end'}}>
            <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
            <Btn c={saving?'⏳...':'💾 Lưu'} v="success" onClick={save} disabled={saving}/>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default LichHangPage
