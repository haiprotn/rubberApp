import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { hopDongApi, sanPhamApi, quiCachApi, khachHangApi } from '../api'
import { T, Btn, Toolbar, Sep, DT, Modal, Grid, Fi, Fs, Fta, Chip, fmt, fmtUSD, fmtDate, d } from '../components/ui'

const LOAI_HD = [
  { id:'XK',     label:'Xuất khẩu',   c:T.navy700 },
  { id:'NK',     label:'Nhập khẩu',   c:T.teal600 },
  { id:'ND-BAN', label:'Nội địa Bán', c:T.amber600 },
  { id:'ND-MUA', label:'Nội địa Mua', c:T.gray500 },
]
const TT_OPTIONS = [
  { v:'choduyet',    l:'Chờ duyệt' },
  { v:'dangsanxuat', l:'Đang SX' },
  { v:'hoanthanh',   l:'Hoàn thành' },
]

export default function HopDongPage() {
  const [list, setList]         = useState([])
  const [loading, setLoading]   = useState(false)
  const [loai, setLoai]         = useState('XK')
  const [search, setSearch]     = useState('')
  const [sel, setSel]           = useState(null)
  const [modal, setModal]       = useState(false)
  const [isNew, setIsNew]       = useState(true)
  const [form, setForm]         = useState({})
  const [saving, setSaving]     = useState(false)
  const [sanPhams, setSanPhams] = useState([])
  const [quiCachs, setQuiCachs] = useState([])
  const [khachHangs, setKhachHangs] = useState([])

  const loadList = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await hopDongApi.list({ loai, search: search||undefined })
      setList(data)
    } catch { toast.error('Lỗi tải dữ liệu') } finally { setLoading(false) }
  }, [loai, search])

  useEffect(() => { loadList() }, [loadList])
  useEffect(() => {
    sanPhamApi.list().then(r => setSanPhams(r.data)).catch(()=>{})
    quiCachApi.list().then(r => setQuiCachs(r.data)).catch(()=>{})
    khachHangApi.list().then(r => setKhachHangs(r.data)).catch(()=>{})
  }, [])

  const f = (k, v) => setForm(p => {
    const n = { ...p, [k]: v }
    if (['so_luong','don_gia_usd'].includes(k)) n.gia_tri_usd = (+n.so_luong||0) * (+n.don_gia_usd||0)
    if (['so_luong','don_gia_vnd'].includes(k)) n.gia_tri_vnd = (+n.so_luong||0) * (+n.don_gia_vnd||0)
    return n
  })

  const openNew = () => {
    setForm({ loai, so_hd:'', ngay_hd:'', khach_hang_ten:'', san_pham_ten:'', qui_cach_ma:'',
      so_luong:0, don_gia_usd:0, gia_tri_usd:0, don_gia_vnd:0, gia_tri_vnd:0,
      tg_giao_tu:'', tg_giao_den:'', pt_giao_hang:'', trang_thai:'choduyet', ghi_chu:'' })
    setIsNew(true); setModal(true)
  }
  const openEdit = () => { setForm({...sel}); setIsNew(false); setModal(true) }

  const save = async () => {
    if (!form.so_hd || !form.khach_hang_ten) return toast.error('Nhập Số HĐ và Khách hàng')
    setSaving(true)
    try {
      const payload = { ...form, so_luong:+form.so_luong, don_gia_usd:+form.don_gia_usd,
        gia_tri_usd:+form.gia_tri_usd, don_gia_vnd:+form.don_gia_vnd, gia_tri_vnd:+form.gia_tri_vnd }
      if (isNew) await hopDongApi.create(payload)
      else await hopDongApi.update(sel.id, payload)
      toast.success(isNew ? 'Đã thêm hợp đồng' : 'Đã cập nhật')
      setModal(false); setSel(null); loadList()
    } catch (e) { toast.error(e.response?.data?.detail || 'Lỗi lưu dữ liệu') } finally { setSaving(false) }
  }

  const del = async () => {
    if (!sel || !window.confirm(`Xóa HĐ ${sel.so_hd}?`)) return
    try { await hopDongApi.remove(sel.id); toast.success('Đã xóa'); setSel(null); loadList() }
    catch { toast.error('Lỗi xóa') }
  }

  const isXK = ['XK','NK'].includes(loai)
  const totUSD = list.reduce((s,r) => s+(+r.gia_tri_usd||0), 0)
  const totVND = list.reduce((s,r) => s+(+r.gia_tri_vnd||0), 0)

  const cols = [
    { k:'so_hd', label:'Số HĐ', min:130, bold:true, fg:_=>T.navy700 },
    { k:'ngay_hd', label:'Ngày HĐ', min:90, render:r=>fmtDate(r.ngay_hd) },
    { k:'khach_hang_ten', label:'Khách hàng', min:150 },
    { k:'san_pham_ten', label:'Sản phẩm', min:90 },
    { k:'qui_cach_ma', label:'Qui cách', min:70 },
    { k:'so_luong', label:'SL (tấn)', r:true, min:70 },
    ...(isXK
      ? [{ k:'gia_tri_usd', label:'Giá trị USD', r:true, min:120,
           render:r=><span style={{color:T.teal600,fontWeight:700}}>${fmtUSD(r.gia_tri_usd)}</span> }]
      : [{ k:'gia_tri_vnd', label:'Giá trị VND', r:true, min:130,
           render:r=><span style={{color:T.teal600,fontWeight:700}}>{fmt(r.gia_tri_vnd)}₫</span> }]
    ),
    { k:'tg_giao_tu', label:'Giao từ', min:90, render:r=>fmtDate(r.tg_giao_tu) },
    { k:'tg_giao_den', label:'Giao đến', min:90, render:r=>fmtDate(r.tg_giao_den) },
    { k:'trang_thai', label:'TT', min:90, render:r=><Chip status={r.trang_thai}/> },
  ]

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Toolbar */}
      <Toolbar>
        <Btn c="＋ Thêm HĐ" v="success" onClick={openNew}/>
        <Btn c="✎ Sửa" v="ghost" disabled={!sel} onClick={openEdit}/>
        <Btn c="✕ Xóa" v="danger" disabled={!sel} onClick={del}/>
        <Sep/>
        {LOAI_HD.map(l => (
          <button key={l.id} onClick={()=>{setLoai(l.id);setSel(null)}} style={{
            padding:'5px 12px', borderRadius:5,
            border:`1px solid ${loai===l.id?l.c:T.gray300}`,
            background:loai===l.id?l.c:'transparent',
            color:loai===l.id?T.white:T.gray600, fontSize:11.5, fontWeight:600,
            cursor:'pointer', fontFamily:'inherit',
          }}>{l.label}</button>
        ))}
        <Sep/>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="🔍 Tìm kiếm..."
          style={{ width:200, border:`1px solid ${T.gray300}`, borderRadius:5,
            padding:'5px 10px', fontSize:12, outline:'none' }}/>
      </Toolbar>

      {/* Summary bar */}
      <div style={{ background:T.navy900, padding:'4px 14px', display:'flex',
        gap:16, flexShrink:0, alignItems:'center' }}>
        <span style={{ fontSize:11, color:'#64748b' }}>{list.length} hợp đồng</span>
        {isXK
          ? <span style={{ fontSize:11, color:T.teal500, fontWeight:700 }}>Tổng USD: ${fmtUSD(totUSD)}</span>
          : <span style={{ fontSize:11, color:T.amber500, fontWeight:700 }}>Tổng VND: {fmt(totVND)}₫</span>
        }
      </div>

      {/* Table */}
      <div style={{ flex:1, overflow:'hidden', display:'flex', flexDirection:'column' }}>
        <DT cols={cols} rows={list} selId={sel?.id} onSel={setSel} loading={loading}/>
      </div>

      {/* Selected detail strip */}
      {sel && (
        <div style={{ background:T.navy900, padding:'7px 16px', borderTop:`2px solid ${T.navy600}`,
          flexShrink:0, display:'flex', gap:20, flexWrap:'wrap' }}>
          {[
            ['Khách hàng', sel.khach_hang_ten, T.blue300],
            ['Sản phẩm', sel.san_pham_ten, T.white],
            ['SL', `${sel.so_luong} tấn`, T.amber500],
            isXK ? ['Giá trị', `$${fmtUSD(sel.gia_tri_usd)}`, T.teal500]
                 : ['Giá trị', `${fmt(sel.gia_tri_vnd)}₫`, T.teal500],
            ['Giao từ→đến', `${fmtDate(sel.tg_giao_tu)} → ${fmtDate(sel.tg_giao_den)}`, T.gray400],
            ['TT', null, null],
          ].map(([l,v,c]) => v !== null ? (
            <div key={l}><div style={{ fontSize:10, color:'#4a5568' }}>{l}</div>
              <div style={{ fontSize:12, color:c, fontWeight:700 }}>{d(v)}</div></div>
          ) : (
            <div key={l}><div style={{ fontSize:10, color:'#4a5568' }}>{l}</div>
              <Chip status={sel.trang_thai}/></div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal title={isNew?'Thêm hợp đồng':'Chỉnh sửa hợp đồng'} open={modal}
        onClose={()=>setModal(false)} w={640}>
        <Grid cols={2} gap={12}>
          <Fs label="Loại HĐ" req value={form.loai} onChange={v=>f('loai',v)}
            options={LOAI_HD.map(l=>({v:l.id,l:l.label}))}/>
          <Fi label="Số HĐ" req value={form.so_hd} onChange={v=>f('so_hd',v)}/>
          <Fi label="Ngày HĐ" type="date" value={form.ngay_hd?.slice?.(0,10)||''} onChange={v=>f('ngay_hd',v)}/>
          <Fs label="Khách hàng" req value={form.khach_hang_ten} onChange={v=>f('khach_hang_ten',v)}
            options={khachHangs.map(k=>({v:k.ten,l:k.ten}))}/>
          <Fs label="Sản phẩm" req value={form.san_pham_ten} onChange={v=>f('san_pham_ten',v)}
            options={sanPhams.map(s=>({v:s.ten,l:s.ten}))}/>
          <Fs label="Qui cách" value={form.qui_cach_ma} onChange={v=>f('qui_cach_ma',v)}
            options={quiCachs.map(q=>({v:q.ma,l:q.ma}))}/>
          <Fi label="Số lượng (tấn)" type="number" value={form.so_luong} onChange={v=>f('so_luong',v)}/>
          <Fs label="Trạng thái" value={form.trang_thai} onChange={v=>f('trang_thai',v)} options={TT_OPTIONS}/>
          {['XK','NK'].includes(form.loai) ? <>
            <Fi label="Đơn giá USD/tấn" type="number" value={form.don_gia_usd} onChange={v=>f('don_gia_usd',v)}/>
            <Fi label="Giá trị USD (tự tính)" value={`$${fmtUSD(form.gia_tri_usd)}`} ro/>
          </> : <>
            <Fi label="Đơn giá VND/kg" type="number" value={form.don_gia_vnd} onChange={v=>f('don_gia_vnd',v)}/>
            <Fi label="Giá trị VND (tự tính)" value={`${fmt(form.gia_tri_vnd)}₫`} ro/>
          </>}
          <Fi label="Giao từ" type="date" value={form.tg_giao_tu?.slice?.(0,10)||''} onChange={v=>f('tg_giao_tu',v)}/>
          <Fi label="Giao đến" type="date" value={form.tg_giao_den?.slice?.(0,10)||''} onChange={v=>f('tg_giao_den',v)}/>
          <Fs label="PT giao hàng" value={form.pt_giao_hang} onChange={v=>f('pt_giao_hang',v)} span={2}
            options={['FOB HCM','FOB Cát Lái','CIF','CFR','EXW','DAP']}/>
          <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} span={2} rows={2}/>
        </Grid>
        <div style={{ display:'flex', justifyContent:'flex-end', gap:8,
          marginTop:16, paddingTop:12, borderTop:`1px solid ${T.gray200}` }}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳ Đang lưu...':'💾 Lưu'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}
