import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import {
  khoApi,
  sanPhamApi,
  quiCachApi,
  hoaChatApi,
  khachHangApi,
  settingsApi,
  usersApi,
  baoCaoApi,
  vuSanXuatApi,
  vatTuCaApi,
  errMsg,
} from '../api'
import { T,Btn,Toolbar,Sep,DT,Modal,Grid,Fi,Fs,Fta,fmt,fmtDate,Tabs } from '../components/ui'
import { useVuSanXuatStore } from '../store/vuSanXuat'

// ════════════════════════════════════════════════════════
// KhoPage
// ════════════════════════════════════════════════════════
export function KhoPage() {
  const [list,setList]     = useState([])
  const [loading,setLoading] = useState(false)
  const [loaiFilter,setLoaiFilter] = useState('')
  const [modal,setModal]   = useState(false)
  const [form,setForm]     = useState({})
  const [saving,setSaving] = useState(false)
  const [sanPhams,setSanPhams] = useState([])
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load = useCallback(async()=>{
    setLoading(true)
    try { const {data}=await khoApi.list({loai:loaiFilter||undefined}); setList(data) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[loaiFilter])

  useEffect(()=>{ load() },[load])
  useEffect(()=>{ sanPhamApi.list().then(r=>setSanPhams(r.data)).catch(()=>{}) },[])

  const save = async ()=>{
    if(!form.sl_kg) return toast.error('Nhập số lượng')
    setSaving(true)
    try{
      await khoApi.create({...form, sl_kg:+form.sl_kg, ngay:form.ngay||new Date().toISOString()})
      toast.success('Đã tạo phiếu kho'); setModal(false); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const cols = [
    { k:'ma_phieu', label:'Mã phiếu', min:140, bold:true, fg:_=>T.navy700 },
    { k:'loai', label:'Loại', min:80, render:r=><span style={{background:r.loai==='nhap'?T.green100:T.amber100,color:r.loai==='nhap'?T.green600:T.amber600,borderRadius:4,padding:'2px 8px',fontSize:10,fontWeight:700}}>{r.loai==='nhap'?'📥 NHẬP':'📤 XUẤT'}</span> },
    { k:'san_pham', label:'Sản phẩm', min:100 },
    { k:'sl_kg', label:'Số lượng (kg)', r:true, min:110, render:r=><span style={{fontWeight:700,color:T.teal600}}>{fmt(r.sl_kg)}</span> },
    { k:'so_hd', label:'Số HĐ', min:100 },
    { k:'ngay', label:'Ngày', min:90, render:r=>fmtDate(r.ngay) },
    { k:'ghi_chu', label:'Ghi chú', min:150 },
  ]

  const tongNhap = list.filter(p=>p.loai==='nhap').reduce((s,p)=>s+(+p.sl_kg||0),0)
  const tongXuat = list.filter(p=>p.loai==='xuat').reduce((s,p)=>s+(+p.sl_kg||0),0)

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="📥 Nhập kho" v="success" onClick={()=>{setForm({loai:'nhap',san_pham:'',sl_kg:'',so_hd:'',ngay:new Date().toISOString().slice(0,10),ghi_chu:''});setModal(true)}}/>
        <Btn c="📤 Xuất kho" v="amber"   onClick={()=>{setForm({loai:'xuat',san_pham:'',sl_kg:'',so_hd:'',ngay:new Date().toISOString().slice(0,10),ghi_chu:''});setModal(true)}}/>
        <Sep/>
        {[{v:'',l:'Tất cả'},{v:'nhap',l:'Nhập'},{v:'xuat',l:'Xuất'}].map(o=>(
          <button key={o.v} onClick={()=>setLoaiFilter(o.v)} style={{padding:'4px 10px',borderRadius:4,border:`1px solid ${loaiFilter===o.v?T.navy700:T.gray200}`,background:loaiFilter===o.v?T.navy700:'transparent',color:loaiFilter===o.v?T.white:T.gray600,fontSize:11,cursor:'pointer'}}>{o.l}</button>
        ))}
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>
          Nhập: <strong style={{color:T.green600}}>{fmt(tongNhap)} kg</strong> &nbsp;|&nbsp;
          Xuất: <strong style={{color:T.amber600}}>{fmt(tongXuat)} kg</strong> &nbsp;|&nbsp;
          Tồn: <strong style={{color:T.navy700}}>{fmt(tongNhap-tongXuat)} kg</strong>
        </span>
      </Toolbar>
      <DT cols={cols} rows={list} loading={loading}/>

      <Modal title={`${form.loai==='nhap'?'📥 Nhập kho':'📤 Xuất kho'}`} open={modal} onClose={()=>setModal(false)} w={480}>
        <Grid cols={2} gap={12}>
          <Fs label="Sản phẩm" req value={form.san_pham} onChange={v=>f('san_pham',v)} options={sanPhams.map(s=>s.ten)}/>
          <Fi label="Số lượng (kg)" type="number" req value={form.sl_kg} onChange={v=>f('sl_kg',v)}/>
          <Fi label="Số HĐ liên quan" value={form.so_hd} onChange={v=>f('so_hd',v)}/>
          <Fi label="Ngày" type="date" value={form.ngay} onChange={v=>f('ngay',v)}/>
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

// ════════════════════════════════════════════════════════
// DanhMucPage — sub-components at module scope
// ════════════════════════════════════════════════════════
function ListPage({title,api,cols,renderForm,emptyForm,w=480}) {
  const [list,setList]     = useState([])
  const [loading,setLoading] = useState(false)
  const [modal,setModal]   = useState(false)
  const [form,setForm]     = useState({})
  const [editId,setEditId] = useState(null)
  const [saving,setSaving] = useState(false)
  const [deleting,setDeleting] = useState(null)
  const f = (k,v)=>setForm(p=>({...p,[k]:v}))

  const load=useCallback(async()=>{ setLoading(true); try{ const{data}=await api.list(); setList(data) } catch{} finally{ setLoading(false) } },[api])
  useEffect(()=>{ load() },[load])

  const openNew  = () => { setEditId(null); setForm(emptyForm); setModal(true) }
  const openEdit = (row) => { setEditId(row.id); setForm({...row}); setModal(true) }

  const save = async () => {
    setSaving(true)
    try {
      if (editId) { await api.update(editId, form); toast.success('Đã cập nhật') }
      else        { await api.create(form);          toast.success('Đã thêm')     }
      setModal(false); load()
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }

  const remove = async (row) => {
    if (!window.confirm(`Xóa "${row.ten||row.ma||row.id}"?`)) return
    setDeleting(row.id)
    try { await api.remove(row.id); toast.success('Đã xóa'); load() }
    catch(e){ toast.error(errMsg(e)) } finally{ setDeleting(null) }
  }

  const actionCols = [
    ...cols,
    { k:'_act', label:'', min:110, render: r => (
      <div style={{display:'flex',gap:4}} onClick={e=>e.stopPropagation()}>
        <button onClick={()=>openEdit(r)}
          style={{background:T.blue50,color:T.blue400,border:`1px solid ${T.blue100}`,borderRadius:4,padding:'2px 8px',fontSize:10,cursor:'pointer',fontWeight:600}}>
          ✏️ Sửa
        </button>
        {api.remove && (
          <button onClick={()=>remove(r)} disabled={deleting===r.id}
            style={{background:T.red100,color:T.red500,border:'none',borderRadius:4,padding:'2px 8px',fontSize:10,cursor:'pointer',fontWeight:600}}>
            {deleting===r.id?'⏳':'🗑️ Xóa'}
          </button>
        )}
      </div>
    )},
  ]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar><Btn c={`＋ Thêm ${title}`} v="success" onClick={openNew}/></Toolbar>
      <DT cols={actionCols} rows={list} loading={loading}/>
      <Modal title={`${editId?'✏️ Sửa':'＋ Thêm'} ${title}`} open={modal} onClose={()=>setModal(false)} w={w}>
        {renderForm(form, f)}
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳...':'💾 Lưu'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

const SP_COLS = [{k:'ma',label:'Mã SP',min:80,bold:true,fg:_=>T.navy700},{k:'ten',label:'Tên',min:120},{k:'loai',label:'Loại',min:70,render:r=><span style={{background:r.loai==='com'?T.amber100:T.teal100,color:r.loai==='com'?T.amber600:T.teal600,borderRadius:3,padding:'1px 6px',fontSize:10,fontWeight:700}}>{r.loai==='com'?'Cốm':'Latex'}</span>},{k:'nhom',label:'Nhóm',min:70},{k:'don_vi',label:'ĐVT',min:50},{k:'mo_ta',label:'Mô tả',min:150}]
const SP_EMPTY = {ma:'',ten:'',loai:'com',nhom:'SVR',don_vi:'kg',mo_ta:''}
const renderSpForm = (form,f) => <Grid cols={2} gap={12}><Fi label="Mã SP" req value={form.ma} onChange={v=>f('ma',v)}/><Fi label="Tên sản phẩm" req value={form.ten} onChange={v=>f('ten',v)}/><Fs label="Loại" value={form.loai} onChange={v=>f('loai',v)} options={[{v:'com',l:'Mủ cốm'},{v:'latex',l:'Latex'}]}/><Fs label="Nhóm" value={form.nhom} onChange={v=>f('nhom',v)} options={['SVR','TSR','CVR','Latex','MIX']}/><Fi label="Đơn vị" value={form.don_vi} onChange={v=>f('don_vi',v)}/><Fta label="Mô tả" value={form.mo_ta} onChange={v=>f('mo_ta',v)} span={2} rows={2}/></Grid>
function SpPage() { return <ListPage title="Sản phẩm" api={sanPhamApi} emptyForm={SP_EMPTY} cols={SP_COLS} renderForm={renderSpForm}/> }

const QC_COLS = [{k:'ma',label:'Mã',min:70,bold:true,fg:_=>T.navy700},{k:'ten',label:'Tên',min:100},{k:'loai',label:'Áp dụng',min:80},{k:'mo_ta',label:'Mô tả',min:150}]
const QC_EMPTY = {ma:'',ten:'',loai:'xuat',mo_ta:''}
const renderQcForm = (form,f) => <Grid cols={2} gap={12}><Fi label="Mã" req value={form.ma} onChange={v=>f('ma',v)}/><Fi label="Tên qui cách" req value={form.ten} onChange={v=>f('ten',v)}/><Fs label="Áp dụng" value={form.loai} onChange={v=>f('loai',v)} options={[{v:'xuat',l:'Xuất khẩu'},{v:'noidiia',l:'Nội địa'},{v:'latex',l:'Latex'}]} span={2}/><Fta label="Mô tả" value={form.mo_ta} onChange={v=>f('mo_ta',v)} span={2} rows={2}/></Grid>
function QcPage() { return <ListPage title="Qui cách" api={quiCachApi} emptyForm={QC_EMPTY} cols={QC_COLS} renderForm={renderQcForm}/> }

const HC_COLS = [
  {k:'ten',label:'Tên vật tư',min:130,bold:true,fg:_=>T.navy700},
  {k:'nhom',label:'Nhóm',min:90},
  {k:'don_vi',label:'ĐVT',min:60},
  {k:'ty_trong',label:'Tỷ trọng',min:80},
  {k:'thuong_su_dung',label:'Thường dùng',min:90,render:r=>r.thuong_su_dung
    ?<span style={{color:T.green600,fontWeight:700,fontSize:13}}>✓</span>
    :<span style={{color:T.gray300}}>—</span>},
  {k:'ghi_chu',label:'Ghi chú',min:140},
]
const HC_EMPTY = {ten:'',nhom:'dongtu',don_vi:'lít',ty_trong:'',ghi_chu:'',thuong_su_dung:false}
const renderHcForm = (form,f) => (
  <Grid cols={2} gap={12}>
    <Fi label="Tên vật tư - hóa chất" req value={form.ten} onChange={v=>f('ten',v)}/>
    <Fs label="Nhóm" value={form.nhom} onChange={v=>f('nhom',v)} options={['chongdong','dongtu','cv','vattu']}/>
    <Fi label="Đơn vị" value={form.don_vi} onChange={v=>f('don_vi',v)}/>
    <Fi label="Tỷ trọng" value={form.ty_trong} onChange={v=>f('ty_trong',v)}/>
    <div style={{gridColumn:'span 2',display:'flex',alignItems:'center',gap:8,padding:'6px 0'}}>
      <input type="checkbox" id="thuong_su_dung" checked={!!form.thuong_su_dung}
        onChange={e=>f('thuong_su_dung',e.target.checked)}
        style={{width:15,height:15,accentColor:T.green600,cursor:'pointer'}}/>
      <label htmlFor="thuong_su_dung" style={{fontSize:12,color:T.gray700,cursor:'pointer',fontWeight:600}}>
        ⭐ Thường sử dụng — tự động hiển thị trong form tạo hồ / thùng
      </label>
    </div>
    <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} span={2} rows={2}/>
  </Grid>
)
function HcPage() { return <ListPage title="Vật tư - Hóa chất" api={hoaChatApi} emptyForm={HC_EMPTY} cols={HC_COLS} renderForm={renderHcForm}/> }

const KH_COLS = [{k:'ma',label:'Mã KH',min:70,bold:true,fg:_=>T.navy700},{k:'ten',label:'Tên KH',min:160},{k:'quoc_gia',label:'Quốc gia',min:90},{k:'nhom',label:'Nhóm',min:70,render:r=><span style={{background:r.nhom==='XK'?T.blue50:T.amber100,color:r.nhom==='XK'?T.blue400:T.amber600,borderRadius:3,padding:'1px 6px',fontSize:10,fontWeight:700}}>{r.nhom}</span>},{k:'email',label:'Email',min:150},{k:'phone',label:'SĐT',min:100}]
const KH_EMPTY = {ma:'',ten:'',quoc_gia:'Việt Nam',nhom:'XK',email:'',phone:'',dia_chi:''}
const renderKhForm = (form,f) => <Grid cols={2} gap={12}><Fi label="Mã KH" req value={form.ma} onChange={v=>f('ma',v)}/><Fi label="Tên khách hàng" req value={form.ten} onChange={v=>f('ten',v)}/><Fi label="Quốc gia" value={form.quoc_gia} onChange={v=>f('quoc_gia',v)}/><Fs label="Nhóm KH" value={form.nhom} onChange={v=>f('nhom',v)} options={[{v:'XK',l:'Xuất khẩu'},{v:'ND',l:'Nội địa'},{v:'NK',l:'Nhập khẩu'}]}/><Fi label="Email" type="email" value={form.email} onChange={v=>f('email',v)}/><Fi label="Điện thoại" value={form.phone} onChange={v=>f('phone',v)}/><Fta label="Địa chỉ" value={form.dia_chi} onChange={v=>f('dia_chi',v)} span={2} rows={2}/></Grid>
function KhPage() { return <ListPage title="Khách hàng" api={khachHangApi} emptyForm={KH_EMPTY} cols={KH_COLS} renderForm={renderKhForm} w={520}/> }

const DM_TABS = [
  {id:'sp', label:'Sản phẩm', icon:'📦'},
  {id:'qc', label:'Qui cách',  icon:'📐'},
  {id:'hc', label:'Vật tư - Hóa chất', icon:'🧪'},
  {id:'kh', label:'Khách hàng',icon:'👥'},
]

export function DanhMucPage() {
  const [tab,setTab] = useState('sp')
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Tabs tabs={DM_TABS} active={tab} onChange={setTab}/>
      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        {tab==='sp' && <SpPage/>}
        {tab==='qc' && <QcPage/>}
        {tab==='hc' && <HcPage/>}
        {tab==='kh' && <KhPage/>}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════
// CaiDatPage — sub-tabs at module scope
// ════════════════════════════════════════════════════════
const VAI = [{v:'admin',l:'Quản trị viên'},{v:'ql_sx',l:'QL Sản Xuất'},{v:'kd',l:'Kinh Doanh'},{v:'kho',l:'Thủ Kho'},{v:'can',l:'Nhân viên cân'}]
const VAI_COLOR = {admin:T.purple500,ql_sx:T.teal500,kd:T.blue400,kho:T.amber500,can:T.gray500}
const USERS_COLS = [
  {k:'ho_ten',label:'Họ tên',min:150,bold:true,fg:_=>T.navy700},
  {k:'username',label:'Username',min:110,render:r=><span style={{fontFamily:'monospace',color:T.teal600}}>{r.username}</span>},
  {k:'email',label:'Email',min:150},
  {k:'phong_ban',label:'Phòng ban',min:110},
  {k:'role',label:'Vai trò',min:120,render:r=><span style={{background:(VAI_COLOR[r.role]||T.gray500)+'20',color:VAI_COLOR[r.role]||T.gray500,borderRadius:4,padding:'2px 8px',fontSize:10.5,fontWeight:700}}>{VAI.find(v=>v.v===r.role)?.l||r.role}</span>},
]

function UsersTab() {
  const [list,setList] = useState([])
  const [loading,setLoading] = useState(false)
  const [modal,setModal] = useState(false)
  const [form,setForm]   = useState({})
  const [saving,setSaving] = useState(false)
  const f=(k,v)=>setForm(p=>({...p,[k]:v}))
  const load=useCallback(async()=>{ setLoading(true); try{ const{data}=await usersApi.list(); setList(data) } catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) } },[])
  useEffect(()=>{ load() },[load])
  const save=async()=>{
    if(!form.ho_ten||!form.username||!form.password) return toast.error('Điền đầy đủ thông tin')
    setSaving(true)
    try{ await usersApi.create(form); toast.success('Đã tạo tài khoản'); setModal(false); load() }
    catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }
  const toggleActive=async(u)=>{
    try{ await usersApi.update(u.id,{is_active:!u.is_active}); load() } catch{}
  }
  const cols=[
    ...USERS_COLS,
    {k:'is_active',label:'Trạng thái',min:90,render:r=>(
      <button onClick={()=>toggleActive(r)} style={{background:r.is_active?T.green100:T.red100,color:r.is_active?T.green600:T.red500,border:'none',borderRadius:4,padding:'2px 8px',fontSize:10.5,fontWeight:700,cursor:'pointer'}}>
        {r.is_active?'● Hoạt động':'○ Khóa'}
      </button>
    )},
  ]
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Thêm tài khoản" v="success" onClick={()=>{setForm({ho_ten:'',username:'',email:'',password:'',role:'can',phong_ban:'',is_active:true});setModal(true)}}/>
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>{list.length} tài khoản | Active: {list.filter(u=>u.is_active).length}</span>
      </Toolbar>
      <DT cols={cols} rows={list} loading={loading}/>
      <Modal title="👤 Thêm tài khoản" open={modal} onClose={()=>setModal(false)} w={520}>
        <Grid cols={2} gap={12}>
          <Fi label="Họ và tên" req value={form.ho_ten} onChange={v=>f('ho_ten',v)} span={2}/>
          <Fi label="Username" req value={form.username} onChange={v=>f('username',v)}/>
          <Fi label="Mật khẩu" type="password" req value={form.password} onChange={v=>f('password',v)}/>
          <Fi label="Email" type="email" value={form.email} onChange={v=>f('email',v)}/>
          <Fi label="Phòng ban" value={form.phong_ban} onChange={v=>f('phong_ban',v)}/>
          <Fs label="Vai trò" req value={form.role} onChange={v=>f('role',v)} options={VAI} span={2}/>
        </Grid>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(false)}/>
          <Btn c={saving?'⏳...':'💾 Tạo tài khoản'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

function SettingsTab({keys}) {
  const [settings,setSettings] = useState({})
  const [saving,setSaving] = useState(false)
  useEffect(()=>{ settingsApi.list().then(r=>{ const m={}; r.data.forEach(s=>m[s.key]=s.value); setSettings(m) }).catch(()=>{}) },[])
  const save=async()=>{
    setSaving(true)
    try{
      for(const k of keys){ await settingsApi.upsert(k,{key:k,value:settings[k]}) }
      toast.success('Đã lưu cài đặt')
    } catch(e){ toast.error(errMsg(e)) } finally{ setSaving(false) }
  }
  return (
    <div style={{padding:20,overflowY:'auto',height:'100%'}}>
      <div style={{maxWidth:700}}>
        <Grid cols={2} gap={14}>
          {keys.map(k=>(
            <Fi key={k} label={k.replace(/_/g,' ')} value={String(settings[k]||'')}
              onChange={v=>setSettings(p=>({...p,[k]:v}))}/>
          ))}
        </Grid>
        <div style={{marginTop:16}}><Btn c={saving?'⏳...':'💾 Lưu cài đặt'} v="success" onClick={save} disabled={saving}/></div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════
// VuSanXuatTab
// ════════════════════════════════════════════════════════
function VuSanXuatTab() {
  const [list, setList]     = useState([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal]   = useState(null)  // null | 'create' | 'edit'
  const [form, setForm]     = useState({})
  const [saving, setSaving] = useState(false)
  const { setActiveSeason } = useVuSanXuatStore()
  const f = (k,v) => setForm(p=>({...p,[k]:v}))

  const load = useCallback(async () => {
    setLoading(true)
    try { const {data} = await vuSanXuatApi.list(); setList(data) }
    catch(e) { toast.error(errMsg(e)) } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!form.ma_vu || !form.ten_vu) return toast.error('Nhập mã và tên vụ sản xuất')
    setSaving(true)
    try {
      if (modal === 'create') {
        await vuSanXuatApi.create(form)
        toast.success('Đã tạo vụ sản xuất')
      } else {
        await vuSanXuatApi.update(form.id, form)
        toast.success('Đã cập nhật vụ sản xuất')
      }
      setModal(null); load()
    } catch(e) { toast.error(errMsg(e)) } finally { setSaving(false) }
  }

  const setActive = async (vu) => {
    try {
      const {data} = await vuSanXuatApi.setActive(vu.id)
      toast.success(`Đã đặt "${vu.ten_vu}" làm vụ đang hoạt động`)
      setActiveSeason(data)
      load()
    } catch(e) { toast.error(errMsg(e)) }
  }

  const remove = async (vu) => {
    if (!window.confirm(`Xóa vụ "${vu.ten_vu}"?`)) return
    try { await vuSanXuatApi.remove(vu.id); toast.success('Đã xóa'); load() }
    catch(e) { toast.error(errMsg(e)) }
  }

  const cols = [
    { k:'ma_vu',  label:'Mã vụ',  min:100, bold:true, fg:_=>T.navy700 },
    { k:'ten_vu', label:'Tên vụ', min:160 },
    { k:'ngay_bat_dau', label:'Bắt đầu', min:100, render:r=>r.ngay_bat_dau?fmtDate(r.ngay_bat_dau):'—' },
    { k:'ngay_ket_thuc',label:'Kết thúc',min:100, render:r=>r.ngay_ket_thuc?fmtDate(r.ngay_ket_thuc):'—' },
    { k:'is_active', label:'Trạng thái', min:100, render:r=>(
      r.is_active
        ? <span style={{background:T.green100,color:T.green600,borderRadius:4,padding:'2px 8px',fontSize:11,fontWeight:700}}>● Đang hoạt động</span>
        : <span style={{color:T.gray400,fontSize:11}}>○ Không hoạt động</span>
    )},
    { k:'_actions', label:'', min:160, render:r=>(
      <div style={{display:'flex',gap:6}} onClick={e=>e.stopPropagation()}>
        {!r.is_active && (
          <button onClick={()=>setActive(r)} style={{fontSize:10,padding:'2px 8px',borderRadius:4,background:T.teal600,color:T.white,border:'none',cursor:'pointer',fontWeight:700}}>
            ✓ Đặt Active
          </button>
        )}
        <button onClick={()=>{setForm({...r,ngay_bat_dau:r.ngay_bat_dau?.slice(0,10),ngay_ket_thuc:r.ngay_ket_thuc?.slice(0,10)});setModal('edit')}}
          style={{fontSize:10,padding:'2px 8px',borderRadius:4,background:T.gray100,color:T.gray700,border:'none',cursor:'pointer'}}>
          ✏️ Sửa
        </button>
        <button onClick={()=>remove(r)}
          style={{fontSize:10,padding:'2px 8px',borderRadius:4,background:T.red50||'#fef2f2',color:T.red500,border:'none',cursor:'pointer'}}>
          🗑️
        </button>
      </div>
    )},
  ]

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Toolbar>
        <Btn c="＋ Tạo vụ sản xuất" v="success" onClick={()=>{
          const y = new Date().getFullYear()
          setForm({ ma_vu:`VU${y}-${y+1}`, ten_vu:`Vụ ${y}-${y+1}`,
            ngay_bat_dau:`${y}-10-01`, ngay_ket_thuc:`${y+1}-09-30`, is_active:false, ghi_chu:'' })
          setModal('create')
        }}/>
        <Sep/>
        <span style={{fontSize:11,color:T.gray500}}>
          {list.length} vụ | Active: {list.filter(v=>v.is_active).map(v=>v.ten_vu).join(', ')||'Chưa có'}
        </span>
      </Toolbar>
      <DT cols={cols} rows={list} loading={loading}/>

      <Modal title={modal==='create'?'🌿 Tạo vụ sản xuất':'✏️ Cập nhật vụ sản xuất'}
        open={!!modal} onClose={()=>setModal(null)} w={500}>
        <Grid cols={2} gap={12}>
          <Fi label="Mã vụ" req value={form.ma_vu} onChange={v=>f('ma_vu',v)} placeholder="VU2025-2026"/>
          <Fi label="Tên vụ" req value={form.ten_vu} onChange={v=>f('ten_vu',v)} placeholder="Vụ 2025-2026" span={1}/>
          <Fi label="Ngày bắt đầu" type="date" value={form.ngay_bat_dau} onChange={v=>f('ngay_bat_dau',v)}/>
          <Fi label="Ngày kết thúc" type="date" value={form.ngay_ket_thuc} onChange={v=>f('ngay_ket_thuc',v)}/>
          <Fta label="Ghi chú" value={form.ghi_chu} onChange={v=>f('ghi_chu',v)} rows={2} span={2}/>
        </Grid>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:16,paddingTop:12,borderTop:`1px solid ${T.gray200}`}}>
          <Btn c="Hủy" v="ghost" onClick={()=>setModal(null)}/>
          <Btn c={saving?'⏳...':'💾 Lưu'} v="success" onClick={save} disabled={saving}/>
        </div>
      </Modal>
    </div>
  )
}

const CD_TABS = [
  {id:'vu_sx',   label:'Vụ sản xuất', icon:'🌿'},
  {id:'users',   label:'Người dùng',  icon:'👤'},
  {id:'hethong', label:'Thông tin',   icon:'🏢'},
  {id:'sxcfg',   label:'Cài đặt SX', icon:'⚙️'},
  {id:'api',     label:'API cân xe',  icon:'🔗'},
  {id:'report',  label:'Mẫu báo cáo',icon:'📄'},
  {id:'chiphi',  label:'Chi phí SX',  icon:'💰'},
]
const HT_KEYS = ['cong_ty_ten','cong_ty_dia_chi','cong_ty_sdt','cong_ty_email','vu_sx_hien_tai','vu_sx_bat_dau','vu_sx_ket_thuc']
const SX_KEYS = ['so_muong','so_ho','so_thung','so_banh_per_kien','trong_luong_banh']
const API_KEYS = ['phieu_can_api_url','phieu_can_api_key','phieu_can_auto_sync','phieu_can_interval']

const REPORT_FIELDS = [
  { key:'rpt_cong_ty',    label:'Tên công ty',          placeholder:'CÔNG TY TNHH HHH RUBBER' },
  { key:'rpt_dia_chi',    label:'Địa chỉ công ty',       placeholder:'Số X, đường Y, tỉnh Z' },
  { key:'rpt_dien_thoai', label:'Điện thoại',            placeholder:'0XXX XXX XXX' },
  { key:'rpt_email',      label:'Email',                 placeholder:'info@hhhrubber.vn' },
  { key:'rpt_mst',        label:'Mã số thuế',            placeholder:'XXXXXXXXXX' },
  { key:'rpt_chu_ky_gd',  label:'Chữ ký — Giám đốc',    placeholder:'Nguyễn Văn A' },
  { key:'rpt_chu_ky_kt',  label:'Chữ ký — Kế toán',     placeholder:'Trần Thị B' },
  { key:'rpt_chu_ky_sx',  label:'Chữ ký — Quản lý SX',  placeholder:'Lê Văn C' },
  { key:'rpt_footer',     label:'Ghi chú cuối báo cáo', placeholder:'Báo cáo được tạo tự động…' },
  { key:'rpt_logo_url',   label:'URL logo công ty',      placeholder:'https://…/logo.png' },
]

function ReportTemplateTab() {
  const [vals, setVals] = useState({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    settingsApi.list().then(r => {
      const m = {}
      r.data.forEach(s => { m[s.key] = s.value })
      setVals(m)
    }).catch(() => {})
  }, [])
  const save = async () => {
    setSaving(true)
    try {
      for (const {key} of REPORT_FIELDS) {
        await settingsApi.upsert(key, { key, value: vals[key] || '' })
      }
      toast.success('Đã lưu mẫu báo cáo')
    } catch(e) { toast.error(errMsg(e)) } finally { setSaving(false) }
  }
  return (
    <div style={{padding:20,overflowY:'auto',height:'100%'}}>
      <div style={{maxWidth:700}}>
        <div style={{fontSize:12,color:T.gray500,marginBottom:16,padding:'8px 12px',
          background:T.blue50,borderRadius:6,border:`1px solid ${T.blue100}`}}>
          📄 Thông tin này sẽ xuất hiện trên tiêu đề / chân trang khi in báo cáo.
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          {REPORT_FIELDS.map(({key,label,placeholder}) => (
            <Fi key={key} label={label}
              value={String(vals[key]||'')}
              onChange={v=>setVals(p=>({...p,[key]:v}))}
              span={key==='rpt_footer'||key==='rpt_dia_chi' ? 2 : 1}
              placeholder={placeholder}
            />
          ))}
        </div>
        <div style={{marginTop:16}}>
          <Btn c={saving?'⏳...':'💾 Lưu mẫu báo cáo'} v="success" onClick={save} disabled={saving}/>
        </div>
      </div>
    </div>
  )
}

const COST_FIELDS = [
  { key:'cost_gia_mua_mu',   label:'Giá mua mủ (VNĐ/kg NL)',        placeholder:'ví dụ: 18000', hint:'Giá thu mua mủ nguyên liệu đầu vào tính theo kg' },
  { key:'cost_phi_hoa_chat', label:'Đơn giá hoá chất (VNĐ/lít)',    placeholder:'ví dụ: 5000',  hint:'Đơn giá bình quân cho các hoá chất xử lý' },
  { key:'cost_phi_nc_kg',    label:'Chi phí nhân công (VNĐ/kg NL)', placeholder:'ví dụ: 2000',  hint:'Chi phí lương nhân công quy đổi theo kg nguyên liệu' },
  { key:'cost_phi_dien_kg',  label:'Chi phí điện năng (VNĐ/kg NL)', placeholder:'ví dụ: 500',   hint:'Chi phí điện (sấy, máy...) quy đổi theo kg nguyên liệu' },
]

function CostSettingsTab() {
  const [vals, setVals] = useState({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    settingsApi.list().then(r => {
      const m = {}; r.data.forEach(s => { m[s.key] = s.value }); setVals(m)
    }).catch(() => {})
  }, [])
  const save = async () => {
    setSaving(true)
    try {
      for (const {key} of COST_FIELDS) {
        await settingsApi.upsert(key, { key, value: vals[key] || '0' })
      }
      toast.success('Đã lưu cài đặt chi phí')
    } catch(e) { toast.error(errMsg(e)) } finally { setSaving(false) }
  }
  return (
    <div style={{flex:1,overflow:'auto',padding:16}}>
      <div style={{maxWidth:640,margin:'0 auto',background:T.white,border:`1px solid ${T.gray200}`,borderRadius:10,padding:20}}>
        <div style={{fontSize:13,fontWeight:700,color:T.navy700,marginBottom:4}}>💰 Đơn giá chi phí sản xuất</div>
        <div style={{fontSize:11,color:T.gray500,marginBottom:16,padding:'8px 10px',background:T.amber100,borderRadius:6,border:`1px solid ${T.amber500}`}}>
          Các đơn giá này được dùng để tính báo cáo chi phí sản xuất. Nhập số nguyên (VNĐ).
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {COST_FIELDS.map(({key,label,placeholder,hint})=>(
            <div key={key}>
              <Fi label={label} type="number" placeholder={placeholder}
                value={String(vals[key]||'')}
                onChange={v=>setVals(p=>({...p,[key]:v}))}/>
              {hint && <div style={{fontSize:10,color:T.gray400,marginTop:3,paddingLeft:2}}>{hint}</div>}
            </div>
          ))}
        </div>
        <div style={{marginTop:18}}>
          <Btn c={saving?'⏳ Đang lưu...':'💾 Lưu đơn giá'} v="primary" onClick={save} disabled={saving}/>
        </div>
      </div>
    </div>
  )
}

export function CaiDatPage() {
  const [tab,setTab] = useState('vu_sx')
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Tabs tabs={CD_TABS} active={tab} onChange={setTab}/>
      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        {tab==='vu_sx'   && <VuSanXuatTab/>}
        {tab==='users'   && <UsersTab/>}
        {tab==='hethong' && <SettingsTab keys={HT_KEYS}/>}
        {tab==='sxcfg'   && <SettingsTab keys={SX_KEYS}/>}
        {tab==='api'     && <SettingsTab keys={API_KEYS}/>}
        {tab==='report'  && <ReportTemplateTab/>}
        {tab==='chiphi'  && <CostSettingsTab/>}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════
// BaoCaoPage — shared helpers
// ════════════════════════════════════════════════════════
const thisMonth = () => new Date().toISOString().slice(0,7)+'-01'
const today     = () => new Date().toISOString().slice(0,10)

const TH  = (s,r) => <th key={s} style={{padding:'6px 12px',color:T.white,fontSize:11,textAlign:r?'right':'left',fontWeight:700,whiteSpace:'nowrap'}}>{s}</th>
const TD  = (v,bold,color,right) => <td style={{padding:'6px 12px',fontWeight:bold?700:400,color:color||T.gray700,textAlign:right?'right':'left',whiteSpace:'nowrap'}}>{v}</td>
const Empty = ({cols}) => <tr><td colSpan={cols} style={{padding:28,textAlign:'center',color:T.gray400,fontStyle:'italic'}}>Không có dữ liệu trong kỳ</td></tr>

function RptHeader({tu,den,setTu,setDen,onLoad,loading}) {
  return (
    <div style={{display:'flex',gap:10,alignItems:'flex-end',flexWrap:'wrap',
      padding:'10px 16px',background:T.white,borderBottom:`1px solid ${T.gray200}`,flexShrink:0}}>
      <Fi label="Từ ngày" type="date" value={tu} onChange={setTu}/>
      <Fi label="Đến ngày" type="date" value={den} onChange={setDen}/>
      <Btn c={loading?'⏳ Đang tải...':'🔍 Xem báo cáo'} v="primary" onClick={onLoad} disabled={loading}/>
      <Btn c="🖨️ In" v="flat" onClick={()=>window.print()}/>
    </div>
  )
}

function KpiCards({items}) {
  return (
    <div style={{display:'grid',gridTemplateColumns:`repeat(${items.length},1fr)`,
      gap:10,padding:'12px 16px',flexShrink:0}}>
      {items.map(([lbl,val,color,icon])=>(
        <div key={lbl} style={{background:T.white,border:`1px solid ${T.gray200}`,
          borderTop:`3px solid ${color}`,borderRadius:8,padding:'10px 14px'}}>
          <div style={{fontSize:11,color:T.gray500,marginBottom:4}}>{icon} {lbl}</div>
          <div style={{fontSize:19,fontWeight:900,color,lineHeight:1}}>{val}</div>
        </div>
      ))}
    </div>
  )
}

function RptTable({title,headers,children,loading}) {
  return (
    <div style={{flex:1,overflow:'auto',padding:'0 16px 16px'}}>
      <div style={{background:T.white,borderRadius:8,border:`1px solid ${T.gray200}`,overflow:'hidden',minWidth:600}}>
        <div style={{background:T.navy800,padding:'8px 14px',color:T.white,fontSize:12,fontWeight:700}}>{title}</div>
        {loading
          ? <div style={{padding:32,textAlign:'center',color:T.gray400}}>⏳ Đang tải...</div>
          : <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
              <thead><tr style={{background:T.navy700}}>{headers}</tr></thead>
              <tbody>{children}</tbody>
            </table>
        }
      </div>
    </div>
  )
}

// ── Tab: Sản xuất ─────────────────────────────────────
function SanXuatTab() {
  const [tu,setTu]   = useState(thisMonth)
  const [den,setDen] = useState(today)
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(false)
  const load = useCallback(async()=>{
    setLoading(true)
    try{ const{data:d}=await baoCaoApi.sanXuat({tu_ngay:tu,den_ngay:den}); setData(d) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[tu,den])
  useEffect(()=>{ load() },[load])
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%',overflow:'hidden'}}>
      <RptHeader tu={tu} den={den} setTu={setTu} setDen={setDen} onLoad={load} loading={loading}/>
      {data && <KpiCards items={[
        ['Tổng nguyên liệu', fmt(data.tong_nguyen_lieu)+' kg', T.teal600, '🌿'],
        ['Tổng bành TP',     data.tong_banh+' bành',           T.navy700, '📦'],
        ['Tổng kg thành phẩm',fmt(data.tong_kg_tp)+' kg',     T.green600,'✅'],
      ]}/>}
      <RptTable title="Sản lượng từng hồ" loading={loading}
        headers={<>{TH('Ngày')}{TH('Mã hồ')}{TH('Sản phẩm')}{TH('Số xe NL',1)}{TH('Tổng NL (kg)',1)}{TH('Số bành',1)}{TH('Loại bành')}{TH('Kg TP',1)}</>}>
        {(data?.rows||[]).map((r,i)=>(
          <tr key={i} style={{background:i%2?T.gray50:T.white,borderBottom:`1px solid ${T.gray200}`}}>
            {TD(r.ngay)}{TD(r.ma_ho,1,T.navy700)}{TD(r.san_pham)}
            {TD(r.tong_xe,0,null,1)}{TD(fmt(r.tong_nguyen_lieu_kg),1,T.teal600,1)}
            {TD(r.so_banh,1,null,1)}{TD(r.loai_banh)}{TD(fmt(r.so_kg_tp),1,T.green600,1)}
          </tr>
        ))}
        {!data?.rows?.length && <Empty cols={8}/>}
      </RptTable>
    </div>
  )
}

// ── Tab: Nguyên liệu ──────────────────────────────────
function NguyenLieuTab() {
  const [tu,setTu]   = useState(thisMonth)
  const [den,setDen] = useState(today)
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(false)
  const load = useCallback(async()=>{
    setLoading(true)
    try{ const{data:d}=await baoCaoApi.nguyenLieu({tu_ngay:tu,den_ngay:den}); setData(d) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[tu,den])
  useEffect(()=>{ load() },[load])
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%',overflow:'hidden'}}>
      <RptHeader tu={tu} den={den} setTu={setTu} setDen={setDen} onLoad={load} loading={loading}/>
      {data && <KpiCards items={[
        ['Tổng số xe',       data.tong_xe+' xe',             T.navy700, '🚛'],
        ['Tổng khối lượng',  fmt(data.tong_kg)+' kg',        T.teal600, '⚖️'],
        ['Hàm lượng TB',     (data.tb_ham_luong||0)+'%',     T.amber600,'🌿'],
      ]}/>}
      <RptTable title="Chi tiết phiếu cân nhập liệu" loading={loading}
        headers={<>{TH('Thời gian')}{TH('Mã phiếu')}{TH('Số xe')}{TH('Khối lượng (kg)',1)}{TH('Hàm lượng (%)',1)}{TH('Nguồn')}{TH('Trạng thái')}</>}>
        {(data?.rows||[]).map((r,i)=>(
          <tr key={i} style={{background:i%2?T.gray50:T.white,borderBottom:`1px solid ${T.gray200}`}}>
            {TD(r.ngay)}{TD(r.ma_phieu,1,T.navy700)}{TD(r.so_xe)}
            {TD(fmt(r.trong_luong),1,T.teal600,1)}{TD(r.ham_luong,0,T.amber600,1)}
            {TD(r.nguon)}{TD(r.trang_thai)}
          </tr>
        ))}
        {!data?.rows?.length && <Empty cols={7}/>}
      </RptTable>
    </div>
  )
}

// ── Tab: Kho ──────────────────────────────────────────
function KhoTab() {
  const [tu,setTu]   = useState(thisMonth)
  const [den,setDen] = useState(today)
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(false)
  const load = useCallback(async()=>{
    setLoading(true)
    try{ const{data:d}=await baoCaoApi.kho({tu_ngay:tu,den_ngay:den}); setData(d) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[tu,den])
  useEffect(()=>{ load() },[load])
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%',overflow:'hidden'}}>
      <RptHeader tu={tu} den={den} setTu={setTu} setDen={setDen} onLoad={load} loading={loading}/>
      {data && <KpiCards items={[
        ['Tổng nhập kho', fmt(data.tong_nhap_kg)+' kg ('+data.so_phieu_nhap+' phiếu)', T.green600,'📥'],
        ['Tổng xuất kho', fmt(data.tong_xuat_kg)+' kg ('+data.so_phieu_xuat+' phiếu)', T.red600,  '📤'],
        ['Tồn kho',       fmt(data.ton_kho_kg)+' kg',                                  T.navy700, '🏪'],
      ]}/>}
      <RptTable title="Chi tiết phiếu kho" loading={loading}
        headers={<>{TH('Ngày')}{TH('Mã phiếu')}{TH('Loại')}{TH('Sản phẩm')}{TH('Số lượng (kg)',1)}{TH('Số HĐ')}{TH('Ghi chú')}</>}>
        {(data?.rows||[]).map((r,i)=>(
          <tr key={i} style={{background:i%2?T.gray50:T.white,borderBottom:`1px solid ${T.gray200}`}}>
            {TD(r.ngay)}{TD(r.ma_phieu,1,T.navy700)}
            <td style={{padding:'6px 12px'}}>
              <span style={{background:r.loai==='nhap'?T.green100:T.red100,
                color:r.loai==='nhap'?T.green600:T.red600,
                borderRadius:4,padding:'1px 8px',fontSize:11,fontWeight:700}}>
                {r.loai==='nhap'?'Nhập':'Xuất'}
              </span>
            </td>
            {TD(r.san_pham)}{TD(fmt(r.sl_kg),1,r.loai==='nhap'?T.green600:T.red600,1)}
            {TD(r.so_hd)}{TD(r.ghi_chu)}
          </tr>
        ))}
        {!data?.rows?.length && <Empty cols={7}/>}
      </RptTable>
    </div>
  )
}

// ── Tab: Hợp đồng ─────────────────────────────────────
function HopDongTab() {
  const [tu,setTu]   = useState(thisMonth)
  const [den,setDen] = useState(today)
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(false)
  const load = useCallback(async()=>{
    setLoading(true)
    try{ const{data:d}=await baoCaoApi.hopDong({tu_ngay:tu,den_ngay:den}); setData(d) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[tu,den])
  useEffect(()=>{ load() },[load])
  const fmtUSD = n => n?.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})||'0.00'
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%',overflow:'hidden'}}>
      <RptHeader tu={tu} den={den} setTu={setTu} setDen={setDen} onLoad={load} loading={loading}/>
      {data && <KpiCards items={[
        ['Số hợp đồng',    data.so_hop_dong+' HĐ',                   T.navy700, '📋'],
        ['Tổng sản lượng', fmt(data.tong_so_luong_tan*1000)+' kg',   T.teal600, '📦'],
        ['Tổng giá trị',  '$'+fmtUSD(data.tong_gia_tri_usd)+' USD', T.green600,'💵'],
      ]}/>}
      <RptTable title="Chi tiết hợp đồng" loading={loading}
        headers={<>{TH('Ngày ký')}{TH('Số HĐ')}{TH('Khách hàng')}{TH('Sản phẩm')}{TH('SL (tấn)',1)}{TH('Giá trị (USD)',1)}{TH('Trạng thái')}</>}>
        {(data?.rows||[]).map((r,i)=>(
          <tr key={i} style={{background:i%2?T.gray50:T.white,borderBottom:`1px solid ${T.gray200}`}}>
            {TD(r.ngay_ky)}{TD(r.so_hd,1,T.navy700)}{TD(r.khach_hang)}
            {TD(r.san_pham)}{TD(r.so_luong_tan,0,null,1)}
            {TD('$'+fmtUSD(r.gia_tri_usd),1,T.green600,1)}
            <td style={{padding:'6px 12px'}}>
              <span style={{background:r.trang_thai==='hoanthanh'?T.green100:r.trang_thai==='dangsanxuat'?T.amber100:T.gray100,
                color:r.trang_thai==='hoanthanh'?T.green600:r.trang_thai==='dangsanxuat'?T.amber600:T.gray500,
                borderRadius:4,padding:'1px 8px',fontSize:11,fontWeight:700}}>
                {r.trang_thai==='hoanthanh'?'Hoàn thành':r.trang_thai==='dangsanxuat'?'Đang SX':'Chờ duyệt'}
              </span>
            </td>
          </tr>
        ))}
        {!data?.rows?.length && <Empty cols={7}/>}
      </RptTable>
    </div>
  )
}

// ── Tab: Chi phí sản xuất ─────────────────────────────
const fmtVND = n => {
  if (!n && n!==0) return '—'
  if (Math.abs(n)>=1e6) return (n/1e6).toFixed(1).replace(/\.0$/,'')+'M'
  if (Math.abs(n)>=1e3) return (n/1e3).toFixed(1).replace(/\.0$/,'')+'K'
  return String(Math.round(n))
}

function ChiPhiTab() {
  const [tu,setTu]   = useState(thisMonth)
  const [den,setDen] = useState(today)
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(false)
  const load = useCallback(async()=>{
    setLoading(true)
    try{ const{data:d}=await baoCaoApi.chiPhi({tu_ngay:tu,den_ngay:den}); setData(d) }
    catch(e){ toast.error(errMsg(e)) } finally{ setLoading(false) }
  },[tu,den])
  useEffect(()=>{ load() },[load])

  const bd = data?.breakdown
  const hasRates = bd && (bd.nguyen_lieu||bd.hoa_chat||bd.nhan_cong||bd.dien_nang)

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%',overflow:'hidden'}}>
      <RptHeader tu={tu} den={den} setTu={setTu} setDen={setDen} onLoad={load} loading={loading}/>

      {/* Note if no rates configured */}
      {data && !hasRates && (
        <div style={{padding:'8px 16px',background:T.amber100,borderBottom:`1px solid ${T.amber500}`,
          fontSize:11,color:T.amber600,flexShrink:0}}>
          ⚠️ Chưa cấu hình đơn giá chi phí. Vào <strong>Cài đặt → Chi phí SX</strong> để nhập đơn giá.
        </div>
      )}

      {data && <KpiCards items={[
        ['Tổng nguyên liệu', fmt(data.tong_nl_kg)+' kg', T.teal600, '⚖️'],
        ['Tổng chi phí',     fmtVND(data.tong_cp)+' VNĐ', T.red600, '💰'],
        ['Giá thành/kg NL',  fmtVND(data.cp_per_kg)+' VNĐ', T.navy700, '📊'],
      ]}/>}

      {/* Cost breakdown bar */}
      {bd && (bd.nguyen_lieu+bd.hoa_chat+bd.nhan_cong+bd.dien_nang) > 0 && (
        <div style={{padding:'0 16px 8px',flexShrink:0}}>
          <div style={{background:T.white,border:`1px solid ${T.gray200}`,borderRadius:8,padding:'10px 14px'}}>
            <div style={{fontSize:11,fontWeight:700,color:T.gray600,marginBottom:8}}>Cơ cấu chi phí</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
              {[
                ['Nguyên liệu mủ', bd.nguyen_lieu, T.teal600],
                ['Hoá chất',       bd.hoa_chat,    T.purple500],
                ['Nhân công',      bd.nhan_cong,   T.navy600],
                ['Điện năng',      bd.dien_nang,   T.amber600],
              ].map(([lbl,val,clr])=>{
                const total = bd.nguyen_lieu+bd.hoa_chat+bd.nhan_cong+bd.dien_nang
                const pct = total ? Math.round(val/total*100) : 0
                return (
                  <div key={lbl} style={{textAlign:'center'}}>
                    <div style={{fontSize:10,color:T.gray500,marginBottom:4}}>{lbl}</div>
                    <div style={{height:6,background:T.gray100,borderRadius:3,marginBottom:4,overflow:'hidden'}}>
                      <div style={{height:'100%',width:pct+'%',background:clr,borderRadius:3}}/>
                    </div>
                    <div style={{fontSize:11,fontWeight:700,color:clr}}>{pct}%</div>
                    <div style={{fontSize:10,color:T.gray500}}>{fmtVND(val)}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <RptTable title="Chi phí từng hồ chứa" loading={loading}
        headers={<>
          {TH('Ngày')}{TH('Mã hồ')}{TH('Sản phẩm')}{TH('NL (kg)',1)}{TH('HC (lít)',1)}
          {TH('CP Nguyên liệu',1)}{TH('CP Hoá chất',1)}{TH('CP Nhân công',1)}{TH('CP Điện',1)}
          {TH('Tổng CP',1)}{TH('CP/kg NL',1)}
        </>}>
        {(data?.rows||[]).map((r,i)=>(
          <tr key={i} style={{background:i%2?T.gray50:T.white,borderBottom:`1px solid ${T.gray200}`}}>
            {TD(r.ngay)}{TD(r.ma_ho,1,T.navy700)}{TD(r.san_pham)}
            {TD(fmt(r.nl_kg),0,T.teal600,1)}{TD(r.hc_lit,0,null,1)}
            {TD(fmtVND(r.cp_nl),0,T.teal600,1)}{TD(fmtVND(r.cp_hc),0,'#7c3aed',1)}
            {TD(fmtVND(r.cp_nc),0,T.navy600,1)}{TD(fmtVND(r.cp_dien),0,T.amber600,1)}
            {TD(fmtVND(r.cp_tong),1,T.red600,1)}{TD(fmtVND(r.cp_per_kg),0,T.gray600,1)}
          </tr>
        ))}
        {!data?.rows?.length && <Empty cols={11}/>}
      </RptTable>
    </div>
  )
}

// ════════════════════════════════════════════════════════
// BaoCaoPage
// ════════════════════════════════════════════════════════
const BC_TABS = [
  {id:'sanxuat',    label:'Sản xuất',    icon:'🏭'},
  {id:'nguyenlieu', label:'Nguyên liệu', icon:'🌿'},
  {id:'kho',        label:'Kho',         icon:'🏪'},
  {id:'hopdong',    label:'Hợp đồng',    icon:'📋'},
  {id:'chiphi',     label:'Chi phí SX',  icon:'💰'},
]

export function BaoCaoPage() {
  const [tab,setTab] = useState('sanxuat')
  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <Tabs tabs={BC_TABS} active={tab} onChange={setTab}/>
      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        {tab==='sanxuat'    && <SanXuatTab/>}
        {tab==='nguyenlieu' && <NguyenLieuTab/>}
        {tab==='kho'        && <KhoTab/>}
        {tab==='hopdong'    && <HopDongTab/>}
        {tab==='chiphi'     && <ChiPhiTab/>}
      </div>
    </div>
  )
}
