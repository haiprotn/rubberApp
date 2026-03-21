import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { hoChuaApi, thungSayApi, loSanXuatApi, phieuCanApi, sanPhamApi, hoaChatApi, baoCaoApi, vatTuCaApi, errMsg } from '../api'
import { T,Btn,Toolbar,Sep,DT,Modal,Grid,Fi,Fs,Fta,Tabs,Chip,fmt,fmtDate,fmtDT,InfoRow,d } from '../components/ui'
import { useVuSanXuatStore, getQuyTrinhLabel } from '../store/vuSanXuat'

const MUONG_LIST = Array.from({length:36},(_,i)=>`M${String(i+1).padStart(2,'0')}`)
const CA_OPTIONS = ['Ca 1','Ca 2','Ca 3']

/* ════ BANNER VỤ SX + QUY TRÌNH ══════════════════════ */
function VuQtBanner({ onChangeQt }) {
  const { activeSeason, selectedQuyTrinh } = useVuSanXuatStore()
  return (
    <div style={{ background:T.navy900, borderBottom:`1px solid ${T.navy700}`,
      padding:'6px 14px', display:'flex', alignItems:'center', gap:16, flexShrink:0, flexWrap:'wrap' }}>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontSize:11, color:'#64748b' }}>Vụ SX:</span>
        {activeSeason
          ? <span style={{ fontSize:12, fontWeight:700, color:T.teal400||T.teal600 }}>{activeSeason.ten_vu}</span>
          : <span style={{ fontSize:11, color:T.red400||T.red500 }}>⚠️ Chưa có vụ sản xuất active — vào Cài đặt → Vụ SX để thiết lập</span>
        }
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontSize:11, color:'#64748b' }}>Quy trình:</span>
        {selectedQuyTrinh
          ? <span style={{ fontSize:12, fontWeight:700, color:T.amber400||T.amber600,
              background:'rgba(251,191,36,.15)', borderRadius:4, padding:'2px 8px' }}>
              {getQuyTrinhLabel(selectedQuyTrinh)}
            </span>
          : <span style={{ fontSize:11, color:T.red400||T.red500, fontWeight:700 }}>
              ⚠️ Chưa chọn quy trình
            </span>
        }
        <button onClick={onChangeQt} style={{ fontSize:10, color:T.teal400||T.teal600, background:'transparent',
          border:`1px solid ${T.navy600}`, borderRadius:4, padding:'2px 8px', cursor:'pointer' }}>
          Đổi
        </button>
      </div>
    </div>
  )
}

/* ════ TAB HỒ CHỨA ════════════════════════════════════ */
function HoTab() {
  const [list,setList]       = useState([])
  const [loading,setLoading] = useState(false)
  const [sel,setSel]         = useState(null)
  const [modal,setModal]     = useState(null)
  const [form,setForm]       = useState({})
  const [saving,setSaving]   = useState(false)
  const [deleting,setDeleting] = useState(false)
  const [phieus,setPhieus]   = useState([])
  const [sanPhams,setSanPhams]   = useState([])
  const [hoaChats,setHoaChats]   = useState([])
  const [detailTab,setDetailTab] = useState('xe')
  const { activeSeason, selectedQuyTrinh } = useVuSanXuatStore()
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load = useCallback(async()=>{
    setLoading(true)
    try{ const {data}=await hoChuaApi.list(); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[])

  const loadPhieus = useCallback(()=>{
    phieuCanApi.list({}).then(r=>setPhieus(r.data.filter(p=>!p.ho_id))).catch(()=>{})
  },[])

  useEffect(()=>{ load() },[load])
  useEffect(()=>{
    loadPhieus()
    sanPhamApi.list().then(r=>setSanPhams(r.data)).catch(()=>{})
    hoaChatApi.list().then(r=>setHoaChats(r.data.filter(hc=>hc.is_active))).catch(()=>{})
  },[loadPhieus])

  const openNew = () => {
    const thuongDung = hoaChats
      .filter(hc => hc.thuong_su_dung)
      .map(hc => ({ ten_hc: hc.ten, ham_luong: '', so_luong: '', don_vi: hc.don_vi || 'lít' }))
    setForm({ ho_so:'', ngay:new Date().toISOString().slice(0,10), ca:'Ca 1', san_pham_du_kien:'',
      ds_muong:[], phieu_can_ids:[], hoa_chat_list: thuongDung,
      ham_luong_do:'', ph_do:'', ghi_chu:'' })
    setModal('create')
  }

  const openEdit = (ho) => {
    setForm({
      ca: ho.ca, san_pham_du_kien: ho.san_pham_du_kien,
      ds_muong: ho.ds_muong||[], ham_luong_do: ho.ham_luong_do||'',
      ph_do: ho.ph_do||'', ghi_chu: ho.ghi_chu||'',
      hoa_chat_list: (ho.hoa_chat_list||[]).map(hc=>({
        ten_hc:hc.ten_hc, ham_luong:hc.ham_luong, so_luong:hc.so_luong, don_vi:hc.don_vi
      })),
    })
    setModal('edit')
  }

  const save = async () => {
    if (modal === 'create') {
      if (!form.ngay) return toast.error('Chọn ngày')
      if (!form.ho_so) return toast.error('Nhập số hồ (hồ vật lý số mấy)')
      if (!selectedQuyTrinh) return toast.error('Chưa chọn quy trình sản xuất — nhấn nút "Đổi" ở trên')
    }
    setSaving(true)
    try {
      if (modal === 'create') {
        await hoChuaApi.create({
          ...form, ho_so:parseInt(form.ho_so)||null,
          ham_luong_do:+form.ham_luong_do||null, ph_do:+form.ph_do||null,
          vu_san_xuat_id: activeSeason?.id || null,
          quy_trinh: selectedQuyTrinh || null,
        })
        toast.success('Đã tạo hồ tiếp nhận')
      } else {
        await hoChuaApi.update(sel.id, {
          ca:form.ca, san_pham_du_kien:form.san_pham_du_kien,
          ds_muong:form.ds_muong,
          ham_luong_do:+form.ham_luong_do||null, ph_do:+form.ph_do||null,
          ghi_chu:form.ghi_chu,
        })
        // update hóa chất separately
        await hoChuaApi.setHoaChat(sel.id, form.hoa_chat_list||[])
        toast.success('Đã cập nhật hồ')
        setSel(null)
      }
      setModal(null); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const deleteHo = async () => {
    if (!window.confirm(`Xóa hồ ${sel.ma_ho}? Thao tác này không thể hoàn tác.`)) return
    setDeleting(true)
    try {
      await hoChuaApi.remove(sel.id)
      toast.success('Đã xóa hồ'); setSel(null); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setDeleting(false) }
  }

  const previewMaHo = form.ho_so && form.ngay
    ? `H${String(form.ho_so).padStart(2,'0')}-${form.ngay.slice(2).replace(/-/g,'')}`
    : ''

  const setStatus = async (ho, tt) => {
    try { await hoChuaApi.setStatus(ho.id, tt); toast.success('Đã cập nhật'); load() }
    catch(e) { toast.error(errMsg(e)) }
  }

  const assignPhieu = async (pc) => {
    try {
      const { data: updatedHo } = await hoChuaApi.scan(sel.id, pc.ma_phieu)
      toast.success(`Đã gán ${pc.ma_phieu} → ${sel.ma_ho}`)
      loadPhieus()
      load()
      setSel(updatedHo)
    } catch(e){ toast.error(errMsg(e)) }
  }

  const cols = [
    { k:'ma_ho', label:'Mã hồ', min:130, bold:true, fg:_=>T.navy700 },
    { k:'ho_so', label:'Hồ số', min:60, render:r=>r.ho_so!=null?<span style={{fontWeight:700,color:T.teal600}}>Hồ {r.ho_so}</span>:'—' },
    { k:'ngay', label:'Ngày', min:90, render:r=>fmtDate(r.ngay) },
    { k:'ca', label:'Ca', min:60 },
    { k:'san_pham_du_kien', label:'SP dự kiến', min:100 },
    { k:'_xe', label:'Số xe', min:60, render:r=><span style={{fontWeight:700,color:T.teal600}}>{r.phieu_can_list?.length||0}</span> },
    { k:'_muong', label:'Các mương', min:120, render:r=>(r.ds_muong||[]).join(', ') },
    { k:'ham_luong_do', label:'HL%', r:true, min:60, render:r=>r.ham_luong_do?<span style={{color:T.amber600,fontWeight:700}}>{r.ham_luong_do}%</span>:'—' },
    { k:'ph_do', label:'pH', r:true, min:50 },
    { k:'trang_thai', label:'TT', min:90, render:r=><Chip status={r.trang_thai}/> },
  ]

  // Sub-tabs in detail panel
  const DT_TABS = [{id:'xe',l:'🚛 Xe mủ'},{id:'hc',l:'🧪 Vật tư - HC'},{id:'muong',l:'🏊 Mương'}]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Tạo hồ tiếp nhận" v="success" onClick={openNew}/>
        {sel && (
          <>
            <Btn c="✏️ Sửa" v="flat" onClick={()=>openEdit(sel)}/>
            {sel.trang_thai!=='daxuly' && (
              <Btn c="✅ Hoàn thành" v="flat" onClick={()=>setStatus(sel,'daxuly')}/>
            )}
            <Btn c={deleting?'⏳...':'🗑️ Xóa'} v="ghost"
              onClick={deleteHo} disabled={deleting}
              style={{color:T.red500}}/>
          </>
        )}
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>
          Tổng: {list.length} hồ &nbsp;|&nbsp;
          Đang XL: <strong style={{color:T.amber600}}>{list.filter(h=>h.trang_thai==='dangxuly').length}</strong>
        </span>
      </Toolbar>

      <div style={{flex:1,overflow:'hidden',display:'flex'}}>
        <DT cols={cols} rows={list} selId={sel?.id} onSel={r=>{setSel(r);setDetailTab('xe')}} loading={loading}/>

        {sel && (
          <div style={{width:300,flexShrink:0,borderLeft:`2px solid ${T.navy700}`,background:T.white,display:'flex',flexDirection:'column'}}>
            {/* Panel header */}
            <div style={{background:T.navy800,padding:'8px 12px',color:T.white,fontSize:12,fontWeight:700,flexShrink:0}}>
              🛢️ {sel.ma_ho}
              <span style={{fontSize:10,fontWeight:400,marginLeft:8,opacity:.7}}>
                {sel.ca} | {sel.san_pham_du_kien}
              </span>
            </div>

            {/* Sub-tab bar */}
            <div style={{display:'flex',borderBottom:`1px solid ${T.gray200}`,flexShrink:0}}>
              {DT_TABS.map(t=>(
                <button key={t.id} onClick={()=>setDetailTab(t.id)}
                  style={{flex:1,padding:'6px 4px',fontSize:10,fontWeight:700,cursor:'pointer',border:'none',
                    background:detailTab===t.id?T.white:'transparent',
                    color:detailTab===t.id?T.navy700:T.gray400,
                    borderBottom:detailTab===t.id?`2px solid ${T.navy700}`:'2px solid transparent'}}>
                  {t.l}
                </button>
              ))}
              <button onClick={()=>setDetailTab('scan')}
                style={{flex:1,padding:'6px 4px',fontSize:10,fontWeight:700,cursor:'pointer',border:'none',
                  background:detailTab==='scan'?T.teal50||T.green50||'#f0fdf4':'transparent',
                  color:detailTab==='scan'?T.teal600:T.gray400,
                  borderBottom:detailTab==='scan'?`2px solid ${T.teal600}`:'2px solid transparent'}}>
                ＋ Gán xe
              </button>
            </div>

            {/* Panel content */}
            <div style={{flex:1,overflowY:'auto',padding:10}}>

              {/* Xe mủ */}
              {detailTab==='xe' && (
                <>
                  <div style={{fontSize:11,color:T.gray500,marginBottom:6}}>
                    <strong style={{color:T.teal600}}>{sel.phieu_can_list?.length||0}</strong> xe mủ
                    {' | '}tổng <strong style={{color:T.teal600}}>
                      {fmt((sel.phieu_can_list||[]).reduce((s,p)=>s+(+p.trong_luong||0),0))} kg
                    </strong>
                  </div>
                  {(sel.phieu_can_list||[]).map((xe,i)=>(
                    <div key={i} style={{background:T.gray50,border:`1px solid ${T.gray200}`,borderRadius:5,padding:'6px 10px',marginBottom:5}}>
                      <div style={{display:'flex',justifyContent:'space-between'}}>
                        <span style={{fontSize:12,fontWeight:700,color:T.navy700}}>{xe.so_xe}</span>
                        <span style={{fontSize:10,color:T.gray400,fontFamily:'monospace'}}>{xe.ma_phieu}</span>
                      </div>
                      <div style={{fontSize:11,color:T.gray600,marginTop:2}}>
                        <span style={{color:T.teal600,fontWeight:600}}>{fmt(xe.trong_luong)} kg</span>
                        {' | '}
                        <span style={{color:T.amber600,fontWeight:600}}>{xe.ham_luong}% DRC</span>
                      </div>
                    </div>
                  ))}
                  {!(sel.phieu_can_list?.length) && (
                    <div style={{fontSize:11,color:T.gray300,textAlign:'center',padding:16}}>Chưa có xe mủ nào</div>
                  )}
                </>
              )}

              {/* Hóa chất */}
              {detailTab==='hc' && (
                <>
                  {(sel.hoa_chat_list||[]).length===0 && (
                    <div style={{fontSize:11,color:T.gray300,textAlign:'center',padding:16}}>Chưa ghi nhận hóa chất</div>
                  )}
                  {(sel.hoa_chat_list||[]).map((hc,i)=>(
                    <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',
                      fontSize:11,padding:'5px 0',borderBottom:`1px solid ${T.gray100}`}}>
                      <div>
                        <span style={{color:T.navy700,fontWeight:600}}>{hc.ten_hc}</span>
                        {hc.ham_luong && <span style={{color:T.gray400,marginLeft:6}}>{hc.ham_luong}</span>}
                      </div>
                      <span style={{color:T.teal600,fontWeight:700}}>{hc.so_luong} {hc.don_vi}</span>
                    </div>
                  ))}
                  <div style={{marginTop:10}}>
                    <Btn c="✏️ Chỉnh sửa hóa chất" v="flat" sz="sm" onClick={()=>openEdit(sel)}/>
                  </div>
                </>
              )}

              {/* Mương */}
              {detailTab==='muong' && (
                <>
                  <div style={{fontSize:11,color:T.gray500,marginBottom:8}}>
                    Đã bơm xuống <strong>{(sel.ds_muong||[]).length}</strong> mương:
                  </div>
                  <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                    {(sel.ds_muong||[]).map(m=>(
                      <span key={m} style={{background:T.blue50,color:T.blue400,border:`1px solid ${T.blue100}`,
                        borderRadius:3,padding:'2px 8px',fontSize:11,fontWeight:700}}>{m}</span>
                    ))}
                    {!(sel.ds_muong?.length) && (
                      <span style={{fontSize:11,color:T.gray300}}>Chưa chọn mương</span>
                    )}
                  </div>
                  {sel.ham_luong_do && (
                    <div style={{marginTop:10,padding:'8px 10px',background:T.amber100,borderRadius:6,fontSize:11}}>
                      <div>HL đo được: <strong style={{color:T.amber600}}>{sel.ham_luong_do}%</strong></div>
                      {sel.ph_do && <div>pH: <strong style={{color:T.navy700}}>{sel.ph_do}</strong></div>}
                    </div>
                  )}
                  <div style={{marginTop:10}}>
                    <Btn c="✏️ Sửa thông số" v="flat" sz="sm" onClick={()=>openEdit(sel)}/>
                  </div>
                </>
              )}

              {/* Scan / gán xe */}
              {detailTab==='scan' && (
                <>
                  <div style={{fontSize:11,color:T.gray500,marginBottom:8}}>
                    Phiếu cân chưa gán ({phieus.length}):
                  </div>
                  {phieus.length===0 && (
                    <div style={{fontSize:11,color:T.gray300,textAlign:'center',padding:16}}>
                      Không có phiếu cân chưa gán
                    </div>
                  )}
                  {phieus.map(p=>(
                    <div key={p.id} style={{background:T.gray50,border:`1px solid ${T.gray200}`,
                      borderRadius:5,padding:'6px 10px',marginBottom:5}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div>
                          <div style={{fontSize:11,fontWeight:700,color:T.navy700,fontFamily:'monospace'}}>{p.ma_phieu}</div>
                          <div style={{fontSize:10,color:T.gray500}}>{p.so_xe} | <span style={{color:T.teal600}}>{fmt(p.trong_luong)} kg</span></div>
                        </div>
                        <button onClick={()=>assignPhieu(p)}
                          style={{background:T.teal600,color:T.white,border:'none',borderRadius:4,
                            padding:'3px 8px',fontSize:10,fontWeight:700,cursor:'pointer'}}>
                          ＋ Gán
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal title="🛢️ Chuẩn bị hồ tiếp nhận mủ" open={modal==='create'} onClose={()=>setModal(null)} w={640} accent={T.teal600}>
        <Grid cols={3} gap={10}>
          <Fi label="Hồ số *" type="number" req value={form.ho_so} onChange={v=>f('ho_so',v)} placeholder="1, 2, 3..."/>
          <Fi label="Ngày" type="date" req value={form.ngay} onChange={v=>f('ngay',v)}/>
          <Fs label="Ca sản xuất" value={form.ca} onChange={v=>f('ca',v)} options={CA_OPTIONS}/>
          <Fs label="SP dự kiến" value={form.san_pham_du_kien} onChange={v=>f('san_pham_du_kien',v)}
            options={sanPhams.map(s=>s.ten)}/>
          <Fi label="Hàm lượng DRC% (đo)" type="number" value={form.ham_luong_do} onChange={v=>f('ham_luong_do',v)}/>
          <Fi label="pH (đo)" type="number" value={form.ph_do} onChange={v=>f('ph_do',v)}/>
        </Grid>
        {previewMaHo && (
          <div style={{marginTop:8,padding:'6px 12px',background:T.blue50,borderRadius:5,
            border:`1px solid ${T.blue400}`,fontSize:12,color:T.navy700}}>
            Mã hồ sẽ tạo: <strong style={{fontSize:14,fontFamily:'monospace'}}>{previewMaHo}</strong>
          </div>
        )}

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.teal600}}>🚛 Thêm xe từ phiếu cân chưa gán</div>
        <div style={{background:T.gray50,borderRadius:6,border:`1px solid ${T.gray200}`,padding:10,maxHeight:140,overflowY:'auto'}}>
          {phieus.length===0 && <div style={{fontSize:11,color:T.gray400,textAlign:'center',padding:12}}>Không có phiếu cân chưa gán</div>}
          {phieus.map(p=>(
            <label key={p.id} style={{display:'flex',alignItems:'center',gap:8,padding:'4px 0',cursor:'pointer',borderBottom:`1px solid ${T.gray100}`}}>
              <input type="checkbox" checked={(form.phieu_can_ids||[]).includes(p.id)}
                onChange={e=>f('phieu_can_ids',e.target.checked?(form.phieu_can_ids||[]).concat(p.id):(form.phieu_can_ids||[]).filter(x=>x!==p.id))}/>
              <span style={{fontSize:11,fontFamily:'monospace',color:T.navy700}}>{p.ma_phieu}</span>
              <span style={{fontSize:11,color:T.gray600}}>{p.so_xe}</span>
              <span style={{fontSize:11,color:T.teal600,fontWeight:600}}>{fmt(p.trong_luong)}kg</span>
              <span style={{fontSize:11,color:T.amber600,fontWeight:600}}>{p.ham_luong}%</span>
            </label>
          ))}
        </div>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.navy700}}>🏊 Chọn mương bơm xuống</div>
        <div style={{display:'flex',gap:5,flexWrap:'wrap',background:T.gray50,borderRadius:6,border:`1px solid ${T.gray200}`,padding:8}}>
          {MUONG_LIST.map(m=>(
            <label key={m} style={{display:'flex',alignItems:'center',gap:3,cursor:'pointer'}}>
              <input type="checkbox" checked={(form.ds_muong||[]).includes(m)}
                onChange={e=>f('ds_muong',e.target.checked?(form.ds_muong||[]).concat(m):(form.ds_muong||[]).filter(x=>x!==m))}/>
              <span style={{fontSize:10,color:T.navy700,fontWeight:600}}>{m}</span>
            </label>
          ))}
        </div>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.navy700}}>🧪 Hóa chất pha trộn</div>
        {(form.hoa_chat_list||[]).map((hc,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr 24px',gap:6,marginBottom:6,alignItems:'end'}}>
            <Fi value={hc.ten_hc} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],ten_hc:v};f('hoa_chat_list',l)}} placeholder="Tên hóa chất"/>
            <Fi value={hc.ham_luong} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],ham_luong:v};f('hoa_chat_list',l)}} placeholder="Hàm lượng"/>
            <Fi type="number" value={hc.so_luong} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],so_luong:+v};f('hoa_chat_list',l)}} placeholder="SL"/>
            <Fs value={hc.don_vi} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],don_vi:v};f('hoa_chat_list',l)}} options={['lít','kg','g']}/>
            <button onClick={()=>f('hoa_chat_list',(form.hoa_chat_list||[]).filter((_,j)=>j!==i))}
              style={{background:T.red100,border:'none',color:T.red500,borderRadius:3,cursor:'pointer',height:30,width:24}}>✕</button>
          </div>
        ))}
        <Btn c="＋ Thêm hóa chất" v="flat" sz="sm"
          onClick={()=>f('hoa_chat_list',[...(form.hoa_chat_list||[]),{ten_hc:'',ham_luong:'',so_luong:'',don_vi:'lít'}])}/>
        <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} rows={2}/>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(null)}/>
          <Btn c={saving?'⏳...':'💾 Lưu hồ'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>

      {/* Edit modal */}
      <Modal title={`✏️ Chỉnh sửa ${sel?.ma_ho||'hồ'}`} open={modal==='edit'} onClose={()=>setModal(null)} w={620} accent={T.amber600}>
        <Grid cols={3} gap={10}>
          <Fs label="Ca sản xuất" value={form.ca} onChange={v=>f('ca',v)} options={CA_OPTIONS}/>
          <Fs label="SP dự kiến" value={form.san_pham_du_kien} onChange={v=>f('san_pham_du_kien',v)}
            options={sanPhams.map(s=>s.ten)}/>
          <div/>
          <Fi label="Hàm lượng DRC% (đo)" type="number" value={form.ham_luong_do} onChange={v=>f('ham_luong_do',v)}/>
          <Fi label="pH (đo)" type="number" value={form.ph_do} onChange={v=>f('ph_do',v)}/>
        </Grid>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.navy700}}>🏊 Các mương bơm xuống</div>
        <div style={{display:'flex',gap:5,flexWrap:'wrap',background:T.gray50,borderRadius:6,border:`1px solid ${T.gray200}`,padding:8}}>
          {MUONG_LIST.map(m=>(
            <label key={m} style={{display:'flex',alignItems:'center',gap:3,cursor:'pointer'}}>
              <input type="checkbox" checked={(form.ds_muong||[]).includes(m)}
                onChange={e=>f('ds_muong',e.target.checked?(form.ds_muong||[]).concat(m):(form.ds_muong||[]).filter(x=>x!==m))}/>
              <span style={{fontSize:10,color:T.navy700,fontWeight:600}}>{m}</span>
            </label>
          ))}
        </div>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.navy700}}>🧪 Hóa chất pha trộn</div>
        {(form.hoa_chat_list||[]).map((hc,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr 24px',gap:6,marginBottom:6,alignItems:'end'}}>
            <Fi value={hc.ten_hc} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],ten_hc:v};f('hoa_chat_list',l)}} placeholder="Tên hóa chất"/>
            <Fi value={hc.ham_luong} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],ham_luong:v};f('hoa_chat_list',l)}} placeholder="Hàm lượng"/>
            <Fi type="number" value={hc.so_luong} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],so_luong:+v};f('hoa_chat_list',l)}} placeholder="SL"/>
            <Fs value={hc.don_vi} onChange={v=>{const l=[...(form.hoa_chat_list||[])];l[i]={...l[i],don_vi:v};f('hoa_chat_list',l)}} options={['lít','kg','g']}/>
            <button onClick={()=>f('hoa_chat_list',(form.hoa_chat_list||[]).filter((_,j)=>j!==i))}
              style={{background:T.red100,border:'none',color:T.red500,borderRadius:3,cursor:'pointer',height:30,width:24}}>✕</button>
          </div>
        ))}
        <Btn c="＋ Thêm hóa chất" v="flat" sz="sm"
          onClick={()=>f('hoa_chat_list',[...(form.hoa_chat_list||[]),{ten_hc:'',ham_luong:'',so_luong:'',don_vi:'lít'}])}/>
        <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} rows={2}/>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(null)}/>
          <Btn c={saving?'⏳...':'💾 Lưu thay đổi'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

/* ════ TAB THÙNG SẤY ══════════════════════════════════ */
function ThungTab() {
  const [list,setList]   = useState([])
  const [loading,setLoading] = useState(false)
  const [sel,setSel]     = useState(null)
  const [modal,setModal] = useState(null)
  const [form,setForm]   = useState({})
  const [saving,setSaving] = useState(false)
  const [hoList,setHoList]     = useState([])
  const [sanPhams,setSanPhams] = useState([])
  const [hoaChats,setHoaChats] = useState([])
  const { activeSeason, selectedQuyTrinh } = useVuSanXuatStore()
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load = useCallback(async()=>{
    setLoading(true)
    try{ const {data}=await thungSayApi.list(); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[])

  useEffect(()=>{ load() },[load])
  useEffect(()=>{
    hoChuaApi.list().then(r=>setHoList(r.data)).catch(()=>{})
    sanPhamApi.list().then(r=>setSanPhams(r.data)).catch(()=>{})
    hoaChatApi.list().then(r=>setHoaChats(r.data.filter(hc=>hc.is_active))).catch(()=>{})
  },[])

  const save = async () => {
    if (!selectedQuyTrinh) return toast.error('Chưa chọn quy trình sản xuất')
    if (!form.san_pham_ten) return toast.error('Chọn loại sản phẩm')
    if (!(form.ho_list||[]).some(h=>h.ho_id)) return toast.error('Phải chọn ít nhất 1 hồ')
    setSaving(true)
    try {
      await thungSayApi.create({
        thung_so: form.thung_so ? +form.thung_so : null,
        san_pham_ten: form.san_pham_ten,
        ma_muong: form.ma_muong||[],
        thoi_gian_can: form.thoi_gian_can||null,
        thoi_gian_vao: form.thoi_gian_vao||null,
        thoi_gian_ra_lo: form.thoi_gian_ra_lo||null,
        nhi_do:   form.nhi_do   ? +form.nhi_do   : null,
        nhi_do_2: form.nhi_do_2 ? +form.nhi_do_2 : null,
        nhi_do_3: form.nhi_do_3 ? +form.nhi_do_3 : null,
        so_lo:  form.so_lo  ? +form.so_lo  : null,
        lo_sx:  form.lo_sx  || null,
        ca_sx: form.ca_sx, so_nguoi: +form.so_nguoi||0,
        vat_tu_phu: form.vat_tu_phu||[],
        ho_list: (form.ho_list||[]).filter(h=>h.ho_id),
        vu_san_xuat_id: activeSeason?.id || null,
        quy_trinh: selectedQuyTrinh || null,
        ghi_chu: form.ghi_chu,
      })
      toast.success('Đã tạo thùng sấy'); setModal(null); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const raLo = async () => {
    if (!form.san_pham_ten||!form.lo_sx||!form.so_lo) return toast.error('Điền đầy đủ: Sản phẩm, Lô SX, Số lô')
    setSaving(true)
    try {
      await thungSayApi.raLo(sel.id,{
        thoi_gian_ra_lo: form.thoi_gian_ra_lo||new Date().toISOString(),
        nhi_do:   form.nhi_do   ? +form.nhi_do   : null,
        nhi_do_2: form.nhi_do_2 ? +form.nhi_do_2 : null,
        nhi_do_3: form.nhi_do_3 ? +form.nhi_do_3 : null,
        san_pham_ten: form.san_pham_ten,
        lo_sx: form.lo_sx, so_lo: +form.so_lo,
      })
      toast.success('Đã ghi nhận ra lò'); setModal(null); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const cols = [
    { k:'ma_thung', label:'Mã thùng', min:80, bold:true, fg:_=>T.navy700 },
    { k:'thung_so', label:'Thùng số', min:65, r:true, render:r=>r.thung_so?<span style={{fontWeight:700,color:T.teal600}}>T{r.thung_so}</span>:'—' },
    { k:'_ho', label:'Hồ trong thùng', min:130, render:r=>(r.thung_ho_list||[]).map(h=>{ const ho=hoList.find(hh=>hh.id===h.ho_id); return ho?`${ho.ma_ho}${h.so_hoc?` (${h.so_hoc})`:''}` :`#${h.ho_id}` }).join(', ') },
    { k:'san_pham_ten', label:'Sản phẩm', min:90 },
    { k:'so_lo', label:'Số lô', min:60, r:true },
    { k:'lo_sx', label:'Lô SX', min:80 },
    { k:'thoi_gian_can', label:'Thời gian cán', min:120, render:r=>r.thoi_gian_can?fmtDT(r.thoi_gian_can):'—', fg:r=>r.thoi_gian_can?T.navy700:T.gray300 },
    { k:'thoi_gian_vao', label:'Vào lò', min:120, render:r=>r.thoi_gian_vao?fmtDT(r.thoi_gian_vao):'—' },
    { k:'thoi_gian_ra_lo', label:'Ra lò', min:120, render:r=>r.thoi_gian_ra_lo?fmtDT(r.thoi_gian_ra_lo):'—', fg:r=>r.thoi_gian_ra_lo?T.teal600:T.gray300 },
    { k:'_nhi_do', label:'Nhiệt độ 1/2/3', min:110, render:r=>[r.nhi_do,r.nhi_do_2,r.nhi_do_3].filter(v=>v!=null).map(v=>`${v}°`).join(' / ')||'—' },
    { k:'ca_sx', label:'Ca', min:60 },
    { k:'trang_thai', label:'TT', min:80, render:r=><Chip status={r.trang_thai}/> },
  ]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Tạo thùng sấy" v="success" onClick={()=>{
          const thuongDung = hoaChats.filter(hc=>hc.thuong_su_dung).map(hc=>({ten_hc:hc.ten,so_luong:'',don_vi:hc.don_vi||'lít'}))
          setForm({thung_so:'',san_pham_ten:'',ma_muong:[],ca_sx:'Ca 1',so_nguoi:8,
            thoi_gian_can:'',thoi_gian_vao:new Date().toISOString().slice(0,16),
            thoi_gian_ra_lo:'',nhi_do:'',nhi_do_2:'',nhi_do_3:'',
            so_lo:'',lo_sx:'',
            vat_tu_phu:thuongDung,ho_list:[{ho_id:'',so_hoc:''}],ghi_chu:''})
          setModal('thung')
        }}/>
        <Btn c="🏁 Ghi nhận ra lò" v="amber" disabled={!sel||sel.trang_thai==='ralo'}
          onClick={()=>{
            setForm({
              nhi_do: sel.nhi_do||'', nhi_do_2: sel.nhi_do_2||'', nhi_do_3: sel.nhi_do_3||'',
              san_pham_ten: sel.san_pham_ten||'',
              lo_sx: sel.lo_sx||'', so_lo: sel.so_lo||'',
              thoi_gian_ra_lo: sel.thoi_gian_ra_lo
                ? new Date(sel.thoi_gian_ra_lo).toISOString().slice(0,16)
                : new Date().toISOString().slice(0,16),
            })
            setModal('ralo')
          }}/>
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>
          Đang sấy: <strong style={{color:T.amber600}}>{list.filter(t=>t.trang_thai==='dangxay').length}</strong>
          &nbsp;| Ra lò: <strong style={{color:T.teal600}}>{list.filter(t=>t.trang_thai==='ralo').length}</strong>
        </span>
      </Toolbar>

      <DT cols={cols} rows={list} selId={sel?.id} onSel={setSel} loading={loading}/>

      {/* Modal tạo thùng */}
      <Modal title="🔥 Tạo thùng sấy" open={modal==='thung'} onClose={()=>setModal(null)} w={660} accent={T.amber600}>
        <Grid cols={3} gap={10}>
          <Fi label="Thùng số" type="number" value={form.thung_so} onChange={v=>f('thung_so',v)} placeholder="1, 2, 3..."/>
          <Fs label="Sản phẩm" value={form.san_pham_ten} onChange={v=>f('san_pham_ten',v)} options={sanPhams.map(s=>s.ten)} req span={2}/>
        </Grid>
        <div style={{marginTop:8}}><Grid cols={3} gap={10}>
          <Fi label="Thời gian cán" type="datetime-local" value={form.thoi_gian_can} onChange={v=>f('thoi_gian_can',v)}/>
          <Fi label="Thời gian vào lò" type="datetime-local" value={form.thoi_gian_vao} onChange={v=>f('thoi_gian_vao',v)}/>
          <Fi label="Thời gian ra lò" type="datetime-local" value={form.thoi_gian_ra_lo} onChange={v=>f('thoi_gian_ra_lo',v)}/>
        </Grid></div>
        <div style={{marginTop:8}}><Grid cols={3} gap={10}>
          <Fi label="Nhiệt độ đầu đốt 1 (°C)" type="number" value={form.nhi_do}   onChange={v=>f('nhi_do',v)}   placeholder="°C"/>
          <Fi label="Nhiệt độ đầu đốt 2 (°C)" type="number" value={form.nhi_do_2} onChange={v=>f('nhi_do_2',v)} placeholder="°C"/>
          <Fi label="Nhiệt độ đầu đốt 3 (°C)" type="number" value={form.nhi_do_3} onChange={v=>f('nhi_do_3',v)} placeholder="°C"/>
        </Grid></div>
        <div style={{marginTop:8}}><Grid cols={3} gap={10}>
          <Fi label="Số lô" type="number" value={form.so_lo} onChange={v=>f('so_lo',v)} placeholder="STT lô"/>
          <Fi label="Lô SX (mã)" value={form.lo_sx} onChange={v=>f('lo_sx',v)} placeholder="VD: L2026-001" span={2}/>
        </Grid></div>
        <div style={{marginTop:8}}><Grid cols={2} gap={10}>
          <Fs label="Ca SX" value={form.ca_sx} onChange={v=>f('ca_sx',v)} options={CA_OPTIONS}/>
          <Fi label="Số nhân công" type="number" value={form.so_nguoi} onChange={v=>f('so_nguoi',v)}/>
        </Grid></div>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.amber600}}>🏊 Hồ trong thùng</div>
        {(form.ho_list||[]).map((h,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'1fr 1fr 24px',gap:6,marginBottom:6,alignItems:'end'}}>
            <Fs value={String(h.ho_id||'')} onChange={v=>{const l=[...(form.ho_list||[])];l[i]={...l[i],ho_id:+v};f('ho_list',l)}}
              options={hoList.map(ho=>({v:String(ho.id),l:ho.ma_ho}))} label={i===0?'Mã hồ':undefined}/>
            <Fi value={h.so_hoc} onChange={v=>{const l=[...(form.ho_list||[])];l[i]={...l[i],so_hoc:v};f('ho_list',l)}}
              placeholder="Số hộc (VD: Hộc 1-18)" label={i===0?'Số hộc':undefined}/>
            <button onClick={()=>f('ho_list',(form.ho_list||[]).filter((_,j)=>j!==i))}
              style={{background:T.red100,border:'none',color:T.red500,borderRadius:3,cursor:'pointer',height:30,width:24,marginTop:i===0?18:0}}>✕</button>
          </div>
        ))}
        <Btn c="＋ Thêm hồ" v="flat" sz="sm" onClick={()=>f('ho_list',[...(form.ho_list||[]),{ho_id:'',so_hoc:''}])}/>

        <div style={{marginTop:12,marginBottom:6,fontSize:12,fontWeight:700,color:T.navy700}}>🧪 Vật tư / Hóa chất
          {hoaChats.filter(hc=>hc.thuong_su_dung).length>0 && (
            <span style={{fontSize:10,fontWeight:400,color:T.gray500,marginLeft:6}}>(⭐ thường dùng đã tự điền)</span>
          )}
        </div>
        {(form.vat_tu_phu||[]).map((v2,i)=>(
          <div key={i} style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 24px',gap:6,marginBottom:6,alignItems:'end'}}>
            <Fs value={v2.ten_hc||''} onChange={val=>{const l=[...(form.vat_tu_phu||[])];l[i]={...l[i],ten_hc:val};f('vat_tu_phu',l)}}
              options={hoaChats.map(hc=>({v:hc.ten,l:hc.ten}))} label={i===0?'Tên hóa chất':undefined}/>
            <Fi type="number" value={v2.so_luong} onChange={val=>{const l=[...(form.vat_tu_phu||[])];l[i]={...l[i],so_luong:val};f('vat_tu_phu',l)}}
              placeholder="Số lượng" label={i===0?'SL':undefined}/>
            <Fs value={v2.don_vi||'lít'} onChange={val=>{const l=[...(form.vat_tu_phu||[])];l[i]={...l[i],don_vi:val};f('vat_tu_phu',l)}}
              options={['lít','kg','g']} label={i===0?'ĐVT':undefined}/>
            <button onClick={()=>f('vat_tu_phu',(form.vat_tu_phu||[]).filter((_,j)=>j!==i))}
              style={{background:T.red100,border:'none',color:T.red500,borderRadius:3,cursor:'pointer',height:30,width:24,marginTop:i===0?18:0}}>✕</button>
          </div>
        ))}
        <Btn c="＋ Thêm hóa chất" v="flat" sz="sm" onClick={()=>f('vat_tu_phu',[...(form.vat_tu_phu||[]),{ten_hc:'',so_luong:'',don_vi:'lít'}])}/>

        <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} rows={2}/>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(null)}/>
          <Btn c={saving?'⏳...':'💾 Lưu thùng sấy'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>

      {/* Modal ra lò */}
      <Modal title="🏁 Ghi nhận ra lò" open={modal==='ralo'} onClose={()=>setModal(null)} w={520} accent={T.teal600}>
        <Grid cols={2} gap={12}>
          <Fi label="Thời gian ra lò" type="datetime-local" value={form.thoi_gian_ra_lo} onChange={v=>f('thoi_gian_ra_lo',v)} req span={2}/>
          <Fi label="Nhiệt độ đầu đốt 1 (°C)" type="number" value={form.nhi_do}   onChange={v=>f('nhi_do',v)}/>
          <Fi label="Nhiệt độ đầu đốt 2 (°C)" type="number" value={form.nhi_do_2} onChange={v=>f('nhi_do_2',v)}/>
          <Fi label="Nhiệt độ đầu đốt 3 (°C)" type="number" value={form.nhi_do_3} onChange={v=>f('nhi_do_3',v)}/>
          <Fs label="Loại sản phẩm" req value={form.san_pham_ten} onChange={v=>f('san_pham_ten',v)} options={sanPhams.map(s=>s.ten)}/>
          <Fi label="Lô SX (mã)" req value={form.lo_sx} onChange={v=>f('lo_sx',v)} placeholder="VD: L2026-001"/>
          <Fi label="Số lô (STT vụ)" type="number" req value={form.so_lo} onChange={v=>f('so_lo',v)}/>
        </Grid>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(null)}/>
          <Btn c={saving?'⏳...':'✅ Xác nhận ra lò'} v="success" onClick={raLo} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

/* ════ TAB LÔ / KIỆN ══════════════════════════════════ */
function LoKienTab() {
  const [list,setList]   = useState([])
  const [loading,setLoading] = useState(false)
  const [modal,setModal] = useState(false)
  const [form,setForm]   = useState({})
  const [saving,setSaving] = useState(false)
  const [thungs,setThungs] = useState([])
  const [sanPhams,setSanPhams] = useState([])
  const { activeSeason, selectedQuyTrinh } = useVuSanXuatStore()
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load = useCallback(async()=>{
    setLoading(true)
    try{ const {data}=await loSanXuatApi.list(); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[])

  useEffect(()=>{ load() },[load])
  useEffect(()=>{
    thungSayApi.list({trang_thai:'ralo'}).then(r=>setThungs(r.data)).catch(()=>{})
    sanPhamApi.list().then(r=>setSanPhams(r.data)).catch(()=>{})
  },[])

  const save = async () => {
    if (!form.san_pham_ten) return toast.error('Chọn sản phẩm')
    if (!selectedQuyTrinh) return toast.error('Chưa chọn quy trình sản xuất')
    const kien_list = ['A','B'].map(ab=>({
      kien_ab:ab,
      thung_id:+form[`thung_${ab}`],
      so_banh:+form[`banh_${ab}`]||36,
      trong_luong_banh:+form[`tl_${ab}`]||33.33,
      vat_tu_dong_goi:[],
    })).filter(k=>k.thung_id)
    if (kien_list.length === 0) return toast.error('Phải chọn thùng sấy cho ít nhất 1 kiện')
    setSaving(true)
    try {
      await loSanXuatApi.create({
        san_pham_ten:form.san_pham_ten, kien_list,
        ngay_sx:new Date().toISOString(),
        vu_san_xuat_id: activeSeason?.id || null,
        quy_trinh: selectedQuyTrinh || null,
      })
      toast.success('Đã tạo lô thành phẩm'); setModal(false); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const cols = [
    { k:'ma_lo', label:'Mã lô', min:120, bold:true, fg:_=>T.navy700 },
    { k:'so_lo', label:'Số lô', min:60, r:true },
    { k:'san_pham_ten', label:'Sản phẩm', min:90 },
    { k:'_kien', label:'Số kiện', min:70, render:r=><span style={{fontWeight:700,color:T.teal600}}>{r.kien_list?.length||0} kiện</span> },
    { k:'_tong', label:'Tổng kg', min:90, r:true, render:r=><span style={{color:T.green600,fontWeight:700}}>{fmt(r.kien_list?.reduce((s,k)=>s+k.tong_kg,0)||0)} kg</span> },
    { k:'ngay_sx', label:'Ngày SX', min:90, render:r=>fmtDate(r.ngay_sx) },
    { k:'trang_thai', label:'TT', min:80, render:r=><Chip status={r.trang_thai} text={r.trang_thai}/> },
  ]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Tạo lô thành phẩm" v="success" onClick={()=>{
          setForm({san_pham_ten:'',thung_A:'',banh_A:18,tl_A:33.33,thung_B:'',banh_B:18,tl_B:33.33})
          setModal(true)
        }}/>
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>
          {list.length} lô | Tổng: <strong style={{color:T.teal600}}>
            {fmt(list.reduce((s,l)=>s+(l.kien_list?.reduce((ss,k)=>ss+k.tong_kg,0)||0),0))} kg
          </strong>
        </span>
      </Toolbar>
      <DT cols={cols} rows={list} loading={loading}/>

      <Modal title="📦 Tạo lô thành phẩm" open={modal} onClose={()=>setModal(false)} w={580}>
        <Fs label="Sản phẩm" req value={form.san_pham_ten} onChange={v=>f('san_pham_ten',v)} options={sanPhams.map(s=>s.ten)} span={2}/>
        <div style={{marginTop:12,background:T.gray50,borderRadius:6,border:`1px solid ${T.gray200}`,padding:12}}>
          <div style={{fontSize:12,fontWeight:700,color:T.navy700,marginBottom:10}}>
            📋 1 Lô = 2 kiện (A + B) — mỗi kiện 36 bành × 33.33 kg = 1,200 kg/kiện
          </div>
          {['A','B'].map(ab=>(
            <div key={ab} style={{marginBottom:10,border:`1px solid ${ab==='A'?T.blue100:T.teal100}`,borderRadius:5,padding:10}}>
              <div style={{fontSize:12,fontWeight:700,color:ab==='A'?T.blue400:T.teal500,marginBottom:8}}>Kiện {ab}</div>
              <Grid cols={3} gap={8}>
                <Fs label="Từ thùng" value={String(form[`thung_${ab}`]||'')} onChange={v=>f(`thung_${ab}`,v)}
                  options={thungs.map(t=>({v:String(t.id),l:t.ma_thung}))}/>
                <Fi label="Số bành" type="number" value={form[`banh_${ab}`]} onChange={v=>f(`banh_${ab}`,v)}/>
                <Fi label="KL bành (kg)" type="number" value={form[`tl_${ab}`]} onChange={v=>f(`tl_${ab}`,v)}/>
              </Grid>
            </div>
          ))}
        </div>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳...':'💾 Tạo lô'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

/* ════ BÁOCÁO SX ══════════════════════════════════════ */
function BaoCaoTab() {
  const [rows,setRows]   = useState([])
  const [loading,setLoading] = useState(false)
  const [tu,setTu]       = useState(new Date().toISOString().slice(0,10).replace(/\d{2}$/,'01'))
  const [den,setDen]     = useState(new Date().toISOString().slice(0,10))


  const load = async () => {
    setLoading(true)
    try {
      const {data} = await baoCaoApi.sanXuat({tu_ngay:tu, den_ngay:den})
      setRows(data.rows||[])
    } catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  }

  useEffect(()=>{ load() },[])

  return (
    <div style={{height:'100%',overflowY:'auto',padding:16}}>
      <div style={{display:'flex',gap:12,alignItems:'flex-end',marginBottom:16,flexWrap:'wrap'}}>
        <Fi label="Từ ngày" type="date" value={tu} onChange={setTu}/>
        <Fi label="Đến ngày" type="date" value={den} onChange={setDen}/>
        <Btn c="🔍 Xem báo cáo" v="primary" onClick={load}/>
        <Btn c="🖨️ In" v="flat"/>
      </div>
      <div style={{background:T.white,borderRadius:8,border:`1px solid ${T.gray200}`,overflow:'hidden'}}>
        <div style={{background:T.navy800,padding:'8px 14px',color:T.white,fontSize:13,fontWeight:700}}>
          IV. Sản lượng từng hồ — {tu} đến {den}
        </div>
        {loading ? <div style={{textAlign:'center',padding:32,color:T.gray400}}>⏳ Đang tải...</div> : (
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
            <thead>
              <tr style={{background:T.navy700}}>
                {['Ngày tiếp nhận','Hồ pha trộn','Tên hàng','Số xe NL','Tổng NL (kg)','Số bành','Loại (kg/bành)','Số kg TP'].map(h=>(
                  <th key={h} style={{padding:'7px 12px',color:T.white,fontWeight:700,fontSize:11,textAlign:h.includes('kg')||h.includes('bành')||h.includes('xe')?'right':'left'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r,i)=>(
                <tr key={i} style={{background:i%2===0?T.white:T.gray50,borderBottom:`1px solid ${T.gray200}`}}>
                  <td style={{padding:'7px 12px'}}>{r.ngay}</td>
                  <td style={{padding:'7px 12px',fontWeight:700,color:T.navy700}}>{r.ma_ho}</td>
                  <td style={{padding:'7px 12px'}}>{r.san_pham}</td>
                  <td style={{padding:'7px 12px',textAlign:'right'}}>{r.tong_xe}</td>
                  <td style={{padding:'7px 12px',textAlign:'right',color:T.teal600,fontWeight:600}}>{fmt(r.tong_nguyen_lieu_kg)}</td>
                  <td style={{padding:'7px 12px',textAlign:'right',fontWeight:700}}>{r.so_banh}</td>
                  <td style={{padding:'7px 12px',textAlign:'right'}}>{r.loai_banh}</td>
                  <td style={{padding:'7px 12px',textAlign:'right',color:T.green600,fontWeight:700}}>{fmt(r.so_kg_tp)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} style={{textAlign:'center',padding:24,color:T.gray400,fontStyle:'italic'}}>Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

/* ════ TAB VẬT TƯ THEO CA ══════════════════════════════ */
function VatTuCaTab() {
  const { activeSeason, selectedQuyTrinh } = useVuSanXuatStore()
  const [list, setList]       = useState([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState({})
  const [editId, setEditId]   = useState(null)
  const [saving, setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [hoaChats, setHoaChats] = useState([])
  const f = (k,v) => setForm(p=>({...p,[k]:v}))

  const load = useCallback(async () => {
    setLoading(true)
    try { const {data} = await vatTuCaApi.list(); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[])

  useEffect(()=>{ load() },[load])
  useEffect(()=>{ hoaChatApi.list().then(r=>setHoaChats(r.data)).catch(()=>{}) },[])

  const today = new Date().toISOString().slice(0,10)

  const openNew = () => {
    setEditId(null)
    setForm({
      ngay: today, ca:'Ca 1',
      vat_tu_ten:'', vat_tu_don_vi:'lít', so_luong:'', so_nhan_cong:'',
      vu_san_xuat_id: activeSeason?.id || null,
      quy_trinh: selectedQuyTrinh || null,
      ghi_chu:'',
    })
    setModal(true)
  }
  const openEdit = (row) => {
    setEditId(row.id)
    setForm({...row, ngay: row.ngay ? row.ngay.slice(0,10) : today})
    setModal(true)
  }

  const save = async () => {
    if(!form.vat_tu_ten) return toast.error('Chọn vật tư')
    if(!form.ngay)       return toast.error('Nhập ngày')
    setSaving(true)
    try {
      const payload = {
        ...form,
        ngay: new Date(form.ngay).toISOString(),
        so_luong: form.so_luong ? +form.so_luong : null,
        so_nhan_cong: form.so_nhan_cong ? +form.so_nhan_cong : null,
      }
      if(editId) { await vatTuCaApi.update(editId, payload); toast.success('Đã cập nhật') }
      else       { await vatTuCaApi.create(payload);          toast.success('Đã thêm')     }
      setModal(false); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const remove = async (row) => {
    if(!window.confirm(`Xóa bản ghi vật tư "${row.vat_tu_ten}"?`)) return
    setDeleting(row.id)
    try { await vatTuCaApi.remove(row.id); toast.success('Đã xóa'); load() }
    catch(e){ toast.error(errMsg(e)) } finally{ setDeleting(null) }
  }

  const hcOptions = hoaChats.map(h=>h.ten)

  const cols = [
    { k:'ngay', label:'Ngày', min:100, render:r=>fmtDate(r.ngay) },
    { k:'ca', label:'Ca', min:70 },
    { k:'vat_tu_ten', label:'Vật tư / Hóa chất', min:160, bold:true, fg:_=>T.navy700 },
    { k:'so_luong', label:'Số lượng', min:90, r:true, render:r=>r.so_luong!=null?<span style={{color:T.teal600,fontWeight:600}}>{r.so_luong} {r.vat_tu_don_vi}</span>:'—' },
    { k:'so_nhan_cong', label:'Nhân công', min:90, r:true, render:r=>r.so_nhan_cong!=null?<span style={{fontWeight:600}}>{r.so_nhan_cong} người</span>:'—' },
    { k:'ghi_chu', label:'Ghi chú', min:140 },
    { k:'_act', label:'', min:110, render:r=>(
      <div style={{display:'flex',gap:4}} onClick={e=>e.stopPropagation()}>
        <button onClick={()=>openEdit(r)}
          style={{background:T.blue50,color:T.blue400,border:`1px solid ${T.blue100}`,borderRadius:4,padding:'2px 8px',fontSize:10,cursor:'pointer',fontWeight:600}}>
          ✏️ Sửa
        </button>
        <button onClick={()=>remove(r)} disabled={deleting===r.id}
          style={{background:T.red100,color:T.red500,border:'none',borderRadius:4,padding:'2px 8px',fontSize:10,cursor:'pointer',fontWeight:600}}>
          {deleting===r.id?'⏳':'🗑️ Xóa'}
        </button>
      </div>
    )},
  ]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar><Btn c="＋ Thêm bản ghi" v="success" onClick={openNew}/></Toolbar>
      <DT cols={cols} rows={list} loading={loading}/>

      <Modal title={editId?'✏️ Sửa vật tư ca':'＋ Thêm vật tư theo ca'} open={modal} onClose={()=>setModal(false)} w={500}>
        <Grid cols={2} gap={12}>
          <Fi label="Ngày" type="date" req value={form.ngay} onChange={v=>f('ngay',v)}/>
          <Fs label="Ca" req value={form.ca} onChange={v=>f('ca',v)} options={CA_OPTIONS}/>
          <Fs label="Vật tư / Hóa chất" req value={form.vat_tu_ten} onChange={v=>{
            f('vat_tu_ten',v)
            const hc = hoaChats.find(h=>h.ten===v)
            if(hc) f('vat_tu_don_vi', hc.don_vi)
          }} options={hcOptions} span={2}/>
          <Fi label="Số lượng" type="number" value={form.so_luong} onChange={v=>f('so_luong',v)}/>
          <Fs label="Đơn vị" value={form.vat_tu_don_vi} onChange={v=>f('vat_tu_don_vi',v)} options={['lít','kg','g','chai','gói']}/>
          <Fi label="Số nhân công ca" type="number" value={form.so_nhan_cong} onChange={v=>f('so_nhan_cong',v)} span={2}/>
          <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} span={2} rows={2}/>
        </Grid>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳...':'💾 Lưu'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

/* ════ MAIN PAGE ══════════════════════════════════════ */
const SX_TABS = [
  { id:'ho',     label:'Hồ tiếp nhận',  icon:'🏊' },
  { id:'thung',  label:'Thùng sấy',     icon:'🔥' },
  { id:'lo',     label:'Lô / Kiện TP',  icon:'📦' },
  { id:'vattu',  label:'Vật tư ca',     icon:'🧴' },
  { id:'baocao', label:'Báo cáo SX',    icon:'📊' },
]

const QUY_TRINH_LABELS = {
  COM_MU_NUOC: 'Cốm từ mủ nước',
  MU_TO:       'Mủ tờ (RSS)',
  MU_LY_TAM:  'Mủ ly tâm',
}

export default function SanXuatPage() {
  const [tab, setTab] = useState('ho')
  const [showQtPicker, setShowQtPicker] = useState(false)
  const { activeSeason, selectedQuyTrinh, setQuyTrinh } = useVuSanXuatStore()
  const PAGE = { ho:<HoTab/>, thung:<ThungTab/>, lo:<LoKienTab/>, vattu:<VatTuCaTab/>, baocao:<BaoCaoTab/> }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      {/* Banner vụ sản xuất + quy trình */}
      <VuQtBanner onChangeQt={()=>setShowQtPicker(true)}/>
      <Tabs tabs={SX_TABS} active={tab} onChange={setTab}/>
      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>{PAGE[tab]}</div>

      {/* Quy trình picker modal */}
      {showQtPicker && (
        <div style={{position:'fixed',inset:0,zIndex:900,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,.5)'}} onClick={()=>setShowQtPicker(false)}/>
          <div style={{position:'relative',background:T.white,borderRadius:10,padding:24,width:440,
            boxShadow:'0 20px 60px rgba(0,0,0,.3)',zIndex:1}}>
            <div style={{fontSize:16,fontWeight:800,color:T.navy800,marginBottom:6}}>⚙️ Chọn Quy trình sản xuất</div>
            {!activeSeason && (
              <div style={{background:T.red50||'#fef2f2',border:`1px solid ${T.red200||'#fca5a5'}`,
                borderRadius:6,padding:'8px 12px',fontSize:12,color:T.red600||'#dc2626',marginBottom:12}}>
                ⚠️ Chưa có vụ sản xuất đang hoạt động. Vào <strong>Cài đặt → Vụ sản xuất</strong> để thiết lập.
              </div>
            )}
            <div style={{fontSize:12,color:T.gray500,marginBottom:16}}>
              Vụ SX: <strong style={{color:T.navy700}}>{activeSeason?.ten_vu||'—'}</strong>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {Object.entries(QUY_TRINH_LABELS).map(([v,l])=>(
                <button key={v} onClick={()=>{setQuyTrinh(v);setShowQtPicker(false)}}
                  style={{padding:'12px 16px',borderRadius:8,
                    border:`2px solid ${selectedQuyTrinh===v?T.teal600:T.gray200}`,
                    background:selectedQuyTrinh===v?(T.teal50||'#f0fdfa'):T.white,
                    color:selectedQuyTrinh===v?T.teal700||T.teal600:T.navy700,
                    cursor:'pointer',textAlign:'left',fontWeight:700,fontSize:13,
                    display:'flex',alignItems:'center',gap:10}}>
                  <span style={{fontSize:20}}>
                    {v==='COM_MU_NUOC'?'🧱':v==='MU_TO'?'📄':'🧪'}
                  </span>
                  {l}
                  {selectedQuyTrinh===v && <span style={{marginLeft:'auto',color:T.teal600}}>✓</span>}
                </button>
              ))}
            </div>
            <button onClick={()=>setShowQtPicker(false)} style={{
              marginTop:14,width:'100%',padding:'8px',borderRadius:6,
              background:T.gray100,border:'none',cursor:'pointer',fontSize:12,color:T.gray500}}>Đóng</button>
          </div>
        </div>
      )}
    </div>
  )
}
