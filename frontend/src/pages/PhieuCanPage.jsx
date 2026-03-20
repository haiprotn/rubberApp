import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { phieuCanApi, hoChuaApi } from '../api'
import { T, Btn, Toolbar, Sep, DT, Modal, Grid, Fi, Fta, Chip, fmt, fmtDT, InfoRow } from '../components/ui'

export default function PhieuCanPage() {
  const [list, setList]       = useState([])
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [sel, setSel]         = useState(null)
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState({})
  const [saving, setSaving]   = useState(false)
  const [hoList, setHoList]   = useState([])   // hồ đang tiếp nhận
  const [assigning, setAssigning] = useState(null)  // phieu id being assigned
  const f = (k,v) => setForm(p=>({...p,[k]:v}))

  const load = useCallback(async () => {
    setLoading(true)
    try { const {data} = await phieuCanApi.list(); setList(data) }
    catch { toast.error('Lỗi tải phiếu cân') } finally { setLoading(false) }
  }, [])

  const loadHo = useCallback(async () => {
    try {
      const {data} = await hoChuaApi.list({ trang_thai:'tiepnhan' })
      setHoList(data)
    } catch {}
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => { loadHo() }, [loadHo])

  const syncAPI = async () => {
    setSyncing(true)
    try {
      const { data } = await phieuCanApi.syncApi()
      toast.success(`Đồng bộ thành công: +${data.length} phiếu mới`)
      load()
    } catch (e) { toast.error(e.response?.data?.detail || 'Lỗi kết nối API cân xe') }
    finally { setSyncing(false) }
  }

  const assignToHo = async (pc, hoId) => {
    if (!hoId) return
    setAssigning(pc.id)
    try {
      await hoChuaApi.scan(hoId, pc.ma_phieu)
      toast.success(`Đã gán ${pc.ma_phieu} → ${hoList.find(h=>h.id===+hoId)?.ma_ho}`)
      load()
      loadHo()
    } catch (e) { toast.error(e.response?.data?.detail || 'Lỗi gán hồ') }
    finally { setAssigning(null) }
  }

  const saveManual = async () => {
    if (!form.so_xe || !form.trong_luong) return toast.error('Nhập số xe và trọng lượng')
    setSaving(true)
    try {
      await phieuCanApi.create({ ...form, trong_luong:+form.trong_luong, ham_luong:+form.ham_luong||0 })
      toast.success('Đã tạo phiếu cân thủ công'); setModal(false); load()
    } catch (e) { toast.error(e.response?.data?.detail || 'Lỗi') } finally { setSaving(false) }
  }

  // Hồ options for dropdown
  const hoOptions = hoList.map(h => ({
    value: h.id,
    label: `${h.ma_ho}${h.ho_so != null ? ` (Hồ ${h.ho_so})` : ''} — ${h.ca}`,
  }))

  const cols = [
    { k:'ma_phieu', label:'Mã phiếu', min:140, bold:true, fg:_=>T.navy700 },
    { k:'so_xe', label:'Số xe', min:90 },
    { k:'trong_luong', label:'KL (kg)', r:true, min:100,
      render:r=><span style={{fontWeight:700,color:T.teal600}}>{fmt(r.trong_luong)}</span> },
    { k:'ham_luong', label:'HL%', r:true, min:70,
      render:r=><span style={{color:T.amber600,fontWeight:700}}>{r.ham_luong}%</span> },
    { k:'thoi_gian', label:'Thời gian', min:130, render:r=>fmtDT(r.thoi_gian) },
    { k:'nguon', label:'Nguồn', min:80,
      render:r=><span style={{background:r.nguon==='api'?T.blue100:T.gray100,
        color:r.nguon==='api'?T.blue400:T.gray500,
        borderRadius:3,padding:'1px 6px',fontSize:10,fontWeight:700}}>
        {r.nguon==='api'?'🔗 API':'✍️ Thủ công'}
      </span> },
    { k:'trang_thai', label:'TT', min:100, render:r=><Chip status={r.trang_thai}/> },
    // Cột gán hồ — chỉ hiện khi chưa gán và có hồ đang chờ
    { k:'_ho', label:'Gán vào hồ', min:200,
      render:r => {
        if (r.ho_id) {
          // Đã gán rồi
          return <span style={{fontSize:11,color:T.gray400,fontStyle:'italic'}}>Đã gán hồ</span>
        }
        if (hoOptions.length === 0) {
          return <span style={{fontSize:11,color:T.gray300}}>—</span>
        }
        return (
          <div style={{display:'flex',gap:4,alignItems:'center'}} onClick={e=>e.stopPropagation()}>
            <select
              style={{fontSize:11,padding:'3px 6px',borderRadius:4,border:`1px solid ${T.gray300}`,
                color:T.navy700,background:T.white,cursor:'pointer',maxWidth:160}}
              defaultValue=""
              onChange={e => assignToHo(r, e.target.value)}
              disabled={assigning === r.id}
            >
              <option value="" disabled>Chọn hồ...</option>
              {hoOptions.map(h => (
                <option key={h.value} value={h.value}>{h.label}</option>
              ))}
            </select>
            {assigning === r.id && <span style={{fontSize:11,color:T.gray400}}>⏳</span>}
          </div>
        )
      }
    },
  ]

  const pending  = list.filter(p=>p.trang_thai==='choduyet').length
  const chuaGan  = list.filter(p=>!p.ho_id).length

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Header bar */}
      <div style={{ background:T.navy900, padding:'6px 14px', display:'flex',
        alignItems:'center', gap:12, flexShrink:0, flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:T.green500,
            animation:'pulse 2s infinite' }}/>
          <span style={{ fontSize:11, color:'#94a3b8' }}>API cân xe</span>
        </div>

        {/* Hồ đang chờ tiếp nhận */}
        {hoList.length > 0 && (
          <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
            <span style={{ fontSize:11, color:'#64748b' }}>Hồ đang chờ:</span>
            {hoList.map(h => (
              <span key={h.id} style={{
                background:T.teal600, color:T.white, borderRadius:4,
                padding:'1px 8px', fontSize:11, fontWeight:700,
              }}>
                {h.ma_ho}{h.ho_so != null ? ` (Hồ ${h.ho_so})` : ''}
              </span>
            ))}
          </div>
        )}
        {hoList.length === 0 && (
          <span style={{ fontSize:11, color:T.amber600 }}>
            ⚠️ Chưa có hồ nào đang tiếp nhận — vào <strong>Sản xuất</strong> để tạo hồ trước
          </span>
        )}
      </div>

      <Toolbar>
        <Btn c={syncing?'⏳ Đang đồng bộ...':'🔄 Đồng bộ API'} v="teal"
          onClick={syncAPI} disabled={syncing}/>
        <Btn c="✍️ Nhập thủ công" v="ghost" onClick={()=>{
          setForm({ so_xe:'', trong_luong:'', ham_luong:'', ghi_chu:'' }); setModal(true)
        }}/>
        <Btn c="↻ Tải lại hồ" v="flat" sz="sm" onClick={loadHo}/>
        <Sep/>
        <span style={{ fontSize:11, color:T.gray500 }}>
          📋 {list.length} phiếu &nbsp;|&nbsp;
          Chờ gán: <strong style={{ color:T.amber600 }}>{chuaGan}</strong>
          {pending > 0 && <> &nbsp;|&nbsp; Chờ duyệt: <strong style={{ color:T.red600||'#dc2626' }}>{pending}</strong></>}
        </span>
      </Toolbar>

      <div style={{ flex:1, overflow:'hidden', display:'flex' }}>
        <DT cols={cols} rows={list} selId={sel?.id} onSel={setSel} loading={loading}/>

        {sel && (
          <div style={{ width:260, flexShrink:0, borderLeft:`2px solid ${T.navy700}`,
            background:T.white, display:'flex', flexDirection:'column' }}>
            <div style={{ background:T.navy800, padding:'8px 12px', color:T.white, fontSize:12, fontWeight:700 }}>
              📄 Chi tiết phiếu cân
            </div>
            {/* Barcode visual */}
            <div style={{ padding:12, borderBottom:`1px solid ${T.gray200}`, textAlign:'center' }}>
              <div style={{ background:T.white, border:`1px solid ${T.gray300}`, borderRadius:4,
                padding:'8px 12px', display:'inline-block' }}>
                <div style={{ display:'flex', gap:1.5, justifyContent:'center' }}>
                  {(sel.ma_phieu||'').replace(/[^A-Z0-9]/g,'').split('').map((c,i) => {
                    const w = (c.charCodeAt(0)%3)+1
                    return <div key={i} style={{ width:w*2, height:32, background:T.gray900, borderRadius:.5 }}/>
                  })}
                </div>
                <div style={{ fontSize:8, color:T.gray900, textAlign:'center', marginTop:3,
                  fontFamily:'monospace', letterSpacing:.5 }}>{sel.ma_phieu}</div>
              </div>
            </div>
            <div style={{ padding:12, flex:1, overflowY:'auto' }}>
              <InfoRow label="Mã phiếu" value={sel.ma_phieu} color={T.navy700}/>
              <InfoRow label="Số xe" value={sel.so_xe}/>
              <InfoRow label="Trọng lượng" value={`${fmt(sel.trong_luong)} kg`} color={T.teal600}/>
              <InfoRow label="Hàm lượng DRC" value={`${sel.ham_luong}%`} color={T.amber600}/>
              <InfoRow label="Thời gian" value={fmtDT(sel.thoi_gian)}/>
              <InfoRow label="Nguồn" value={sel.nguon==='api'?'API tự động':'Thủ công'}/>
              <InfoRow label="Trạng thái" value={sel.ho_id ? '✅ Đã gán hồ' : '⏳ Chờ gán hồ'}/>
              {sel.ghi_chu && (
                <div style={{ marginTop:8, background:T.amber100, borderRadius:4,
                  padding:'6px 10px', fontSize:11, color:T.amber600 }}>📝 {sel.ghi_chu}</div>
              )}

              {/* Gán hồ từ detail panel */}
              {!sel.ho_id && hoOptions.length > 0 && (
                <div style={{ marginTop:12 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:T.gray600, marginBottom:6 }}>
                    Gán vào hồ:
                  </div>
                  {hoOptions.map(h => (
                    <button key={h.value}
                      onClick={() => { assignToHo(sel, h.value); setSel(null) }}
                      disabled={assigning === sel.id}
                      style={{ display:'block', width:'100%', marginBottom:6,
                        padding:'7px 10px', background:T.navy700, color:T.white,
                        border:'none', borderRadius:6, cursor:'pointer',
                        fontSize:12, fontWeight:700, textAlign:'left' }}>
                      🛢️ {h.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal title="✍️ Nhập phiếu cân thủ công" open={modal} onClose={()=>setModal(false)} w={420}>
        <Grid cols={2} gap={12}>
          <Fi label="Số xe" req value={form.so_xe} onChange={v=>f('so_xe',v)} placeholder="52H-12345"/>
          <Fi label="Trọng lượng (kg)" type="number" req value={form.trong_luong} onChange={v=>f('trong_luong',v)}/>
          <Fi label="Hàm lượng DRC (%)" type="number" value={form.ham_luong} onChange={v=>f('ham_luong',v)}/>
          <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} span={2} rows={2}/>
        </Grid>
        <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:16,
          paddingTop:12, borderTop:`1px solid ${T.gray200}` }}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳...':'💾 Lưu phiếu'} v="success" onClick={saveManual} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}
