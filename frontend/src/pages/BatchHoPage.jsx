import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import { hoChuaApi, sanPhamApi, hoaChatApi, phieuCanApi, errMsg } from '../api'
import { T, Btn } from '../components/ui'

const ST = {
  tiepnhan: { label:'Tiếp nhận', bg:T.blue100,  fg:T.blue400,  bar:'#3b82f6' },
  dangxuly: { label:'Đang XL',   bg:T.amber100, fg:T.amber600, bar:'#f59e0b' },
  daxuly:   { label:'Đã đầy',    bg:T.green100, fg:T.green600, bar:'#22c55e' },
}

function Badge({ tt }) {
  const s = ST[tt] || { label:tt, bg:T.gray100, fg:T.gray500 }
  return (
    <span style={{ background:s.bg, color:s.fg, borderRadius:4,
      padding:'2px 8px', fontSize:11, fontWeight:700, whiteSpace:'nowrap' }}>
      {s.label}
    </span>
  )
}

const fmt    = n => n != null ? Number(n).toLocaleString('vi-VN') : '0'
const todayS = () => new Date().toISOString().slice(0, 10)

/* ══════════════════════════════════════════════════════════════ */
export default function BatchHoPage() {
  /* ── navigation ─────────────────────────────────────────── */
  const [screen, setScreen] = useState('list')      // mobile: list | detail
  const [tab,    setTab]    = useState('chuan_bi')  // chuan_bi | tiep_nhan | thong_so

  /* ── data ─────────────────────────────────────────────── */
  const [tanks,    setTanks]    = useState([])
  const [loading,  setLoading]  = useState(false)
  const [ho,       setHo]       = useState(null)
  const [isNew,    setIsNew]    = useState(false)
  const [products, setProducts] = useState([])
  const [catalog,  setCatalog]  = useState([])

  /* ── forms ─────────────────────────────────────────────── */
  const [form,     setForm]     = useState({})
  const [hcQty,    setHcQty]    = useState({})
  const [saving,   setSaving]   = useState(false)
  const [savingHc, setSavingHc] = useState(false)

  /* ── pending phiếu ─────────────────────────────────────── */
  const [pendingPhieu,  setPendingPhieu]  = useState([])
  const [loadingPhieu,  setLoadingPhieu]  = useState(false)
  const [assigning,     setAssigning]     = useState(null)  // ma_phieu being assigned
  const [scanVal,       setScanVal]       = useState('')
  const [scanning,      setScanning]      = useState(false)
  const scanRef = useRef(null)

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  /* ── load tanks ─────────────────────────────────────────── */
  const loadTanks = useCallback(async () => {
    setLoading(true)
    try { const { data } = await hoChuaApi.list(); setTanks(data) }
    catch(e) { toast.error(errMsg(e)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadTanks() }, [loadTanks])
  useEffect(() => {
    sanPhamApi.list().then(r => setProducts(r.data)).catch(() => {})
    hoaChatApi.list().then(r => setCatalog(r.data)).catch(() => {})
  }, [])

  /* ── load pending phiếu khi vào tab tiep_nhan ─────────── */
  const loadPendingPhieu = useCallback(async () => {
    setLoadingPhieu(true)
    try { const { data } = await phieuCanApi.list({ chua_gan: true }); setPendingPhieu(data) }
    catch(e) { toast.error(errMsg(e)) }
    finally { setLoadingPhieu(false) }
  }, [])

  useEffect(() => {
    if (tab === 'tiep_nhan' && ho) loadPendingPhieu()
  }, [tab, ho?.id, loadPendingPhieu])

  /* ── pick existing tank ─────────────────────────────────── */
  const pickTank = (tank) => {
    setHo(tank)
    setIsNew(false)
    setForm({
      ho_so:            tank.ho_so != null ? String(tank.ho_so) : '',
      ngay:             tank.ngay?.slice(0, 10) || todayS(),
      ca:               tank.ca || 'Ca 1',
      san_pham_du_kien: tank.san_pham_du_kien || '',
      ham_luong_do:     tank.ham_luong_do != null ? String(tank.ham_luong_do) : '',
      ph_do:            tank.ph_do != null ? String(tank.ph_do) : '',
      muong_tu:         tank.ds_muong?.[0] || '',
      muong_den:        tank.ds_muong?.[1] || '',
    })
    const qty = {}
    tank.hoa_chat_list?.forEach(hc => { qty[hc.ten_hc] = hc.so_luong ?? '' })
    setHcQty(qty)
    setScanVal('')
    setTab('chuan_bi')
    setScreen('detail')
  }

  /* ── start new tank form ────────────────────────────────── */
  const startNew = () => {
    setHo(null)
    setIsNew(true)
    setForm({ ho_so: '', ngay: todayS(), ca: 'Ca 1', san_pham_du_kien: '' })
    setHcQty({})
    setScanVal('')
    setTab('chuan_bi')
    setScreen('detail')
  }

  /* ── create tank ────────────────────────────────────────── */
  const createTank = async () => {
    if (!form.ho_so) return toast.error('Nhập số hồ (hồ số mấy)')
    if (!form.ngay)  return toast.error('Chọn ngày')
    setSaving(true)
    try {
      const { data } = await hoChuaApi.create({
        ho_so: parseInt(form.ho_so),
        ngay:  new Date(form.ngay).toISOString(),
        ca:    form.ca,
        san_pham_du_kien: form.san_pham_du_kien || null,
      })
      setHo(data)
      setIsNew(false)
      setForm(prev => ({ ...prev, ham_luong_do:'', ph_do:'', muong_tu:'', muong_den:'' }))
      await loadTanks()
      setTab('tiep_nhan')
      toast.success(`Đã tạo hồ ${data.ma_ho}`)
    } catch (e) { toast.error(errMsg(e)) }
    finally { setSaving(false) }
  }

  /* ── save info (tab 1) ──────────────────────────────────── */
  const saveInfo = async () => {
    setSaving(true)
    try {
      const { data } = await hoChuaApi.update(ho.id, {
        ca: form.ca,
        san_pham_du_kien: form.san_pham_du_kien || null,
      })
      setHo(prev => ({ ...prev, ...data }))
      setTanks(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t))
      toast.success('Đã lưu thông tin hồ')
    } catch(e) { toast.error(errMsg(e)) }
    finally { setSaving(false) }
  }

  /* ── assign phiếu from list ─────────────────────────────── */
  const assignPhieu = async (ma_phieu) => {
    if (ho?.trang_thai !== 'tiepnhan') { toast.error('Hồ đã ngưng tiếp nhận'); return }
    setAssigning(ma_phieu)
    try {
      const { data } = await hoChuaApi.scan(ho.id, ma_phieu)
      setHo(data)
      setTanks(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t))
      setPendingPhieu(prev => prev.filter(p => p.ma_phieu !== ma_phieu))
      toast.success(`Đã gán ${ma_phieu}`)
    } catch (e) { toast.error(errMsg(e)) }
    finally { setAssigning(null) }
  }

  /* ── scan by code ───────────────────────────────────────── */
  const doScan = async () => {
    const ma = scanVal.trim()
    if (!ma) return
    if (ho?.trang_thai !== 'tiepnhan') { toast.error('Hồ đã ngưng tiếp nhận'); return }
    setScanning(true)
    try {
      const { data } = await hoChuaApi.scan(ho.id, ma)
      setHo(data)
      setTanks(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t))
      setPendingPhieu(prev => prev.filter(p => p.ma_phieu !== ma))
      setScanVal('')
      toast.success(`Đã gán: ${ma}`)
    } catch (e) { toast.error(errMsg(e)) }
    finally {
      setScanning(false)
      setTimeout(() => scanRef.current?.focus(), 80)
    }
  }

  /* ── save thông số (tab 3) ──────────────────────────────── */
  const saveThongSo = async () => {
    setSaving(true)
    try {
      const { data } = await hoChuaApi.update(ho.id, {
        ham_luong_do: form.ham_luong_do !== '' ? parseFloat(form.ham_luong_do) : null,
        ph_do:        form.ph_do !== '' ? parseFloat(form.ph_do) : null,
        ds_muong:     [form.muong_tu, form.muong_den].filter(Boolean),
      })
      setHo(prev => ({ ...prev, ...data }))
      setTanks(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t))
      toast.success('Đã lưu thông số')
    } catch(e) { toast.error(errMsg(e)) }
    finally { setSaving(false) }
  }

  /* ── save hóa chất ──────────────────────────────────────── */
  const saveHoaChat = async () => {
    const list = catalog
      .filter(hc => parseFloat(hcQty[hc.ten] || 0) > 0)
      .map(hc => ({
        ten_hc: hc.ten, ham_luong: '',
        so_luong: parseFloat(hcQty[hc.ten]) || 0, don_vi: hc.don_vi || 'lít',
      }))
    setSavingHc(true)
    try {
      const { data } = await hoChuaApi.setHoaChat(ho.id, list)
      setHo(prev => ({ ...prev, ...data }))
      toast.success('Đã lưu hóa chất')
    } catch(e) { toast.error(errMsg(e)) }
    finally { setSavingHc(false) }
  }

  /* ── mark full ──────────────────────────────────────────── */
  const markFull = async () => {
    if (!window.confirm('Xác nhận hồ đã đầy — chuyển trạng thái?')) return
    try {
      const { data } = await hoChuaApi.setStatus(ho.id, 'daxuly')
      setHo(data)
      setTanks(prev => prev.map(t => t.id === data.id ? { ...t, trang_thai:'daxuly' } : t))
      toast.success('Hồ đã đánh dấu đầy')
    } catch(e) { toast.error(errMsg(e)) }
  }

  /* ── computed ───────────────────────────────────────────── */
  const totalKg  = ho?.phieu_can_list?.reduce((s, p) => s + (p.trong_luong || 0), 0) || 0
  const avgHL    = ho?.phieu_can_list?.length
    ? ho.phieu_can_list.reduce((s, p) => s + (p.ham_luong || 0), 0) / ho.phieu_can_list.length
    : null
  const canAssign = ho?.trang_thai === 'tiepnhan'

  // preview ma_ho while typing in create form
  const previewMaHo = form.ho_so && form.ngay
    ? `H${String(form.ho_so).padStart(2,'0')}-${form.ngay.slice(2).replace(/-/g,'')}`
    : ''

  /* ── CSS ─────────────────────────────────────────────────── */
  const css = `
    .bh-root { display:flex; flex-direction:column; height:100%; background:${T.bg}; overflow:hidden; }

    /* Header */
    .bh-header {
      display:flex; align-items:center; gap:8px; flex-shrink:0;
      padding:7px 14px; background:${T.white};
      border-bottom:1px solid ${T.gray200}; min-height:46px;
    }
    .bh-header-right { margin-left:auto; display:flex; align-items:center; gap:6px; }

    /* Body */
    .bh-body { flex:1; display:grid; grid-template-columns:290px 1fr; overflow:hidden; min-height:0; }

    /* LEFT */
    .bh-left { overflow-y:auto; border-right:1px solid ${T.gray200}; background:${T.white}; display:flex; flex-direction:column; }
    .bh-left-head {
      display:flex; align-items:center; justify-content:space-between;
      padding:10px 14px 8px; flex-shrink:0; position:sticky; top:0;
      background:${T.white}; border-bottom:1px solid ${T.gray100}; z-index:1;
    }

    /* Tank card */
    .bh-tank-card {
      display:block; width:100%; text-align:left;
      border:none; padding:0; background:transparent;
      cursor:pointer; border-bottom:1px solid ${T.gray100}; transition:background .12s;
    }
    .bh-tank-card:hover .bh-tank-inner { background:${T.gray50}; }
    .bh-tank-inner { padding:11px 14px 10px 16px; border-left:4px solid transparent; transition:background .12s; }
    .bh-tank-card.tiepnhan .bh-tank-inner { border-left-color:${T.blue400}; }
    .bh-tank-card.dangxuly .bh-tank-inner { border-left-color:${T.amber600}; }
    .bh-tank-card.daxuly   .bh-tank-inner { border-left-color:${T.green600}; }
    .bh-tank-card.active.tiepnhan .bh-tank-inner { background:${T.blue50}; }
    .bh-tank-card.active.dangxuly .bh-tank-inner { background:#fffbeb; }
    .bh-tank-card.active.daxuly   .bh-tank-inner { background:#f0fdf4; }
    .bh-tank-bar-wrap { height:3px; background:${T.gray100}; border-radius:2px; margin-top:8px; overflow:hidden; }
    .bh-tank-bar { height:100%; border-radius:2px; transition:width .3s; }

    /* RIGHT */
    .bh-right { overflow:hidden; background:${T.bg}; display:flex; flex-direction:column; min-width:0; }

    /* Summary bar */
    .bh-summary-bar {
      background:${T.white}; border-bottom:1px solid ${T.gray200};
      padding:9px 20px; display:flex; align-items:center; gap:18px;
      flex-wrap:wrap; flex-shrink:0;
    }
    .bh-summary-stat { text-align:center; }
    .bh-summary-val  { font-size:18px; font-weight:800; color:${T.navy800}; line-height:1; }
    .bh-summary-lbl  { font-size:10px; color:${T.gray400}; margin-top:2px; }
    .bh-summary-sep  { width:1px; height:28px; background:${T.gray200}; flex-shrink:0; }

    /* Tab bar */
    .bh-tabs { display:flex; background:${T.white}; border-bottom:1px solid ${T.gray200}; flex-shrink:0; padding:0 12px; }
    .bh-tab {
      padding:8px 16px; font-size:12px; font-weight:600; cursor:pointer;
      border:none; background:none; color:${T.gray500};
      border-bottom:2px solid transparent; margin-bottom:-1px;
      transition:all .12s; white-space:nowrap;
    }
    .bh-tab:hover { color:${T.navy700}; }
    .bh-tab.on { color:${T.navy700}; border-bottom-color:${T.navy700}; font-weight:700; }

    /* Tab content */
    .bh-tab-content { flex:1; overflow-y:auto; }
    .bh-form  { padding:14px 16px; max-width:700px; }
    .bh-card  { background:${T.white}; border:1px solid ${T.gray200}; border-radius:8px; padding:14px 16px; margin-bottom:10px; }
    .bh-row2  { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    .bh-row3  { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; }

    /* Fields */
    .bh-lbl { font-size:11px; color:${T.gray500}; font-weight:600; margin-bottom:3px; }
    .bh-inp {
      width:100%; border:1px solid ${T.gray300}; border-radius:5px;
      padding:6px 10px; font-size:13px; background:${T.white};
      font-family:inherit; color:${T.gray800}; line-height:1.4;
    }
    .bh-inp:focus { outline:2px solid ${T.navy500}; outline-offset:1px; border-color:${T.navy500}; }
    .bh-inp:disabled { background:${T.gray100}; color:${T.gray400}; cursor:not-allowed; }
    select.bh-inp { cursor:pointer; }

    /* Ca toggle */
    .bh-ca {
      flex:1; padding:6px 0; border:1.5px solid ${T.gray300};
      border-radius:5px; cursor:pointer; font-size:12px; font-weight:700;
      background:${T.gray50}; color:${T.gray700};
    }
    .bh-ca.on { border-color:${T.navy700}; background:${T.navy700}; color:${T.white}; }

    /* Section header */
    .bh-sec {
      font-size:10px; font-weight:700; color:${T.gray400}; letter-spacing:.8px;
      text-transform:uppercase; margin-bottom:10px; padding-bottom:6px;
      border-bottom:1px solid ${T.gray100};
    }

    /* Phiếu rows */
    .bh-phieu-hdr {
      display:grid; grid-template-columns:1fr 64px 80px 52px;
      gap:6px; padding:4px 10px; font-size:10px; font-weight:700;
      color:${T.gray400}; text-transform:uppercase; letter-spacing:.4px; background:${T.gray50};
      border-radius:5px; margin-bottom:4px;
    }
    .bh-phieu-row {
      display:grid; grid-template-columns:1fr 64px 80px 52px;
      gap:6px; align-items:center; padding:7px 10px; font-size:12px;
      background:${T.white}; border-radius:5px; margin-bottom:3px;
      border:1px solid ${T.gray100};
    }
    .bh-pending-hdr {
      display:grid; grid-template-columns:1fr 64px 80px 52px 46px;
      gap:6px; padding:4px 10px; font-size:10px; font-weight:700;
      color:${T.gray400}; text-transform:uppercase; letter-spacing:.4px; background:${T.gray50};
      border-radius:5px; margin-bottom:4px;
    }
    .bh-pending-row {
      display:grid; grid-template-columns:1fr 64px 80px 52px 46px;
      gap:6px; align-items:center; padding:7px 10px; font-size:12px;
      background:${T.white}; border-radius:5px; margin-bottom:3px;
      border:1px solid ${T.gray100}; transition:border-color .1s;
    }
    .bh-pending-row:hover { border-color:${T.blue400}; }

    /* HC row */
    .bh-hc-row {
      display:flex; align-items:center; gap:10px; padding:9px 12px;
      background:${T.white}; border:1px solid ${T.gray200}; border-radius:7px; margin-bottom:6px;
    }
    .bh-hc-btn {
      width:30px; height:30px; border:1px solid ${T.gray300}; border-radius:5px;
      background:${T.gray100}; cursor:pointer; font-size:15px; font-weight:700;
      color:${T.gray700}; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;
    }
    .bh-hc-qty { width:54px; height:30px; text-align:center; border:1px solid ${T.gray300}; border-radius:5px; font-size:13px; }

    /* Empty state */
    .bh-empty-right { display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; gap:10px; }

    /* Mobile */
    .bh-mobile-back { display:none; }
    .bh-mob-bottom  { display:none; }
    @media (max-width:700px) {
      .bh-body { grid-template-columns:1fr; }
      .bh-left.hide  { display:none; }
      .bh-right.hide { display:none; }
      .bh-mobile-back { display:flex; }
      .bh-mob-bottom {
        display:flex; gap:8px; flex-shrink:0; padding:10px 12px;
        background:${T.white}; border-top:1px solid ${T.gray200};
      }
      .bh-inp { font-size:16px; padding:9px 10px; }
      .bh-ca  { padding:8px 0; font-size:13px; }
      .bh-form { padding:10px; }
      .bh-card { padding:12px; margin-bottom:8px; }
      .bh-row2 { gap:8px; }
      .bh-row3 { grid-template-columns:1fr 1fr; gap:8px; }
      .bh-hc-btn { width:36px; height:36px; font-size:18px; }
      .bh-hc-qty { width:60px; height:36px; font-size:15px; }
      .bh-summary-bar { padding:8px 14px; gap:10px; }
      .bh-summary-val { font-size:16px; }
      .bh-tabs { padding:0 4px; }
      .bh-tab  { padding:8px 10px; font-size:11px; }
      .bh-phieu-hdr, .bh-phieu-row { grid-template-columns:1fr 64px 80px; }
      .bh-phieu-hdr>*:last-child, .bh-phieu-row>*:last-child { display:none; }
      .bh-pending-hdr, .bh-pending-row { grid-template-columns:1fr 80px 46px; }
      .bh-pending-hdr>*:nth-child(2),.bh-pending-hdr>*:nth-child(4),
      .bh-pending-row>*:nth-child(2),.bh-pending-row>*:nth-child(4) { display:none; }
    }
  `

  /* ── render ─────────────────────────────────────────────── */
  return (
    <div className="bh-root">
      <style>{css}</style>

      {/* ── HEADER ──────────────────────────────────────── */}
      <div className="bh-header">
        {screen === 'detail' && (
          <button className="bh-mobile-back" onClick={() => setScreen('list')}
            style={{ background:'none', border:'none', cursor:'pointer',
              color:T.navy700, fontWeight:700, fontSize:13, padding:'4px 6px' }}>
            ← Hồ
          </button>
        )}
        <span style={{ fontSize:18, flexShrink:0 }}>🛢️</span>
        <div>
          <div style={{ fontSize:14, fontWeight:800, color:T.navy800 }}>
            {isNew ? 'Tạo hồ mới' : ho ? ho.ma_ho : 'Quản lý hồ mủ'}
          </div>
          <div style={{ fontSize:11, color:T.gray400 }}>
            {isNew ? 'Điền thông tin hồ chứa' :
             ho    ? `${ho.ca}${ho.san_pham_du_kien ? ' · ' + ho.san_pham_du_kien : ''}` :
             'Chọn hồ hoặc tạo hồ mới'}
          </div>
        </div>
        {ho && !isNew && (
          <><div style={{ width:1, height:18, background:T.gray200, flexShrink:0 }}/><Badge tt={ho.trang_thai}/></>
        )}
        <div className="bh-header-right">
          <Btn c="↻" v="flat" sz="sm" onClick={loadTanks} />
        </div>
      </div>

      {/* ── BODY ────────────────────────────────────────── */}
      <div className="bh-body">

        {/* ── LEFT — tank list ── */}
        <div className={`bh-left${screen === 'detail' ? ' hide' : ''}`}>
          <div className="bh-left-head">
            <span style={{ fontSize:10, fontWeight:700, color:T.gray400, letterSpacing:.8, textTransform:'uppercase' }}>
              Hồ ({tanks.length})
            </span>
            <button onClick={startNew} style={{
              background:T.navy700, color:T.white, border:'none', borderRadius:5,
              padding:'4px 10px', fontSize:11, fontWeight:700, cursor:'pointer',
              display:'flex', alignItems:'center', gap:4,
            }}>+ Tạo hồ</button>
          </div>

          {loading && (
            <div style={{ padding:20, textAlign:'center', color:T.gray300, fontSize:12 }}>Đang tải...</div>
          )}
          {!loading && tanks.length === 0 && (
            <div style={{ padding:32, textAlign:'center', color:T.gray300, fontSize:12 }}>
              Chưa có hồ nào.<br/>Nhấn <strong>+ Tạo hồ</strong> để bắt đầu.
            </div>
          )}

          {tanks.map(tank => {
            const tKg  = tank.phieu_can_list?.reduce((s, p) => s + (p.trong_luong || 0), 0) || 0
            const nPC  = tank.phieu_can_list?.length || 0
            const s    = ST[tank.trang_thai]
            const isAct = ho?.id === tank.id
            return (
              <button key={tank.id} onClick={() => pickTank(tank)}
                className={`bh-tank-card ${tank.trang_thai}${isAct ? ' active' : ''}`}>
                <div className="bh-tank-inner">
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:3 }}>
                    <span style={{ fontSize:14, fontWeight:800, color:T.navy800 }}>{tank.ma_ho}</span>
                    <Badge tt={tank.trang_thai} />
                  </div>
                  <div style={{ fontSize:11, color:T.gray500, marginBottom:6 }}>
                    {tank.ca}
                    {tank.san_pham_du_kien && (
                      <> · <span style={{ color:T.navy600, fontWeight:600 }}>{tank.san_pham_du_kien}</span></>
                    )}
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div style={{ display:'flex', gap:12 }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:800, color:T.navy800, lineHeight:1 }}>{nPC}</div>
                        <div style={{ fontSize:10, color:T.gray400 }}>phiếu</div>
                      </div>
                      {tKg > 0 && (
                        <div>
                          <div style={{ fontSize:13, fontWeight:800, color:T.teal600, lineHeight:1 }}>
                            {(tKg / 1000).toFixed(1)}t
                          </div>
                          <div style={{ fontSize:10, color:T.gray400 }}>tổng KL</div>
                        </div>
                      )}
                    </div>
                    {tank.hoa_chat_list?.length > 0 && (
                      <span style={{ fontSize:10, color:T.blue400 }}>🧪 {tank.hoa_chat_list.length} HC</span>
                    )}
                  </div>
                  <div className="bh-tank-bar-wrap">
                    <div className="bh-tank-bar"
                      style={{ width:`${Math.min(100, nPC * 10)}%`, background:s?.bar || T.gray300 }} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* ── RIGHT — detail ── */}
        <div className={`bh-right${screen === 'list' ? ' hide' : ''}`}>

          {/* Empty state */}
          {!ho && !isNew && (
            <div className="bh-empty-right">
              <span style={{ fontSize:56, opacity:.3 }}>🛢️</span>
              <span style={{ fontSize:13, color:T.gray400 }}>← Chọn hồ hoặc nhấn <strong>+ Tạo hồ</strong></span>
            </div>
          )}

          {/* ── CREATE NEW ── */}
          {isNew && (
            <div className="bh-tab-content">
              <div className="bh-form">
                <div className="bh-card">
                  <div className="bh-sec">1. Chuẩn bị hồ — Thông tin cơ bản</div>

                  <div className="bh-row3" style={{ marginBottom:12 }}>
                    <div>
                      <div className="bh-lbl">Hồ số * <span style={{ color:T.gray300 }}>(hồ vật lý)</span></div>
                      <input className="bh-inp" type="number" min="1" placeholder="1, 2, 3..."
                        value={form.ho_so} onChange={e => f('ho_so', e.target.value)}
                        autoFocus />
                    </div>
                    <div>
                      <div className="bh-lbl">Ngày *</div>
                      <input className="bh-inp" type="date" value={form.ngay}
                        onChange={e => f('ngay', e.target.value)} />
                    </div>
                    <div>
                      <div className="bh-lbl">Ca sản xuất</div>
                      <div style={{ display:'flex', gap:6 }}>
                        {['Ca 1','Ca 2'].map(ca => (
                          <button key={ca} onClick={() => f('ca', ca)}
                            className={`bh-ca${form.ca === ca ? ' on' : ''}`}>{ca}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom:14 }}>
                    <div className="bh-lbl">Sản phẩm dự kiến</div>
                    <select className="bh-inp" value={form.san_pham_du_kien}
                      onChange={e => f('san_pham_du_kien', e.target.value)}>
                      <option value="">-- Chọn sản phẩm --</option>
                      {products.map(p => <option key={p.id} value={p.ten}>{p.ten}</option>)}
                    </select>
                  </div>

                  {previewMaHo && (
                    <div style={{ marginBottom:14, padding:'8px 12px',
                      background:T.blue50, borderRadius:6, border:`1px solid ${T.blue400}`,
                      fontSize:12, color:T.navy700 }}>
                      Mã hồ sẽ tạo: <strong style={{ fontSize:14 }}>{previewMaHo}</strong>
                    </div>
                  )}

                  <Btn c={saving ? '⏳ Đang tạo...' : '✅ Tạo hồ — Bước tiếp theo →'}
                    v="primary" disabled={saving || !form.ho_so} onClick={createTank} />
                </div>
              </div>
            </div>
          )}

          {/* ── EXISTING TANK ── */}
          {ho && !isNew && (
            <>
              {/* Summary bar */}
              <div className="bh-summary-bar">
                <div className="bh-summary-stat">
                  <div className="bh-summary-val">{ho.phieu_can_list?.length || 0}</div>
                  <div className="bh-summary-lbl">Phiếu cân</div>
                </div>
                <div className="bh-summary-sep"/>
                <div className="bh-summary-stat">
                  <div className="bh-summary-val" style={{ color:T.teal600 }}>
                    {fmt(Math.round(totalKg))} kg
                  </div>
                  <div className="bh-summary-lbl">Tổng khối lượng</div>
                </div>
                {avgHL != null && (
                  <><div className="bh-summary-sep"/>
                  <div className="bh-summary-stat">
                    <div className="bh-summary-val" style={{ color:T.amber600 }}>{avgHL.toFixed(1)}%</div>
                    <div className="bh-summary-lbl">HL% trung bình</div>
                  </div></>
                )}
                {ho.hoa_chat_list?.length > 0 && (
                  <><div className="bh-summary-sep"/>
                  <div className="bh-summary-stat">
                    <div className="bh-summary-val" style={{ color:T.blue400 }}>{ho.hoa_chat_list.length}</div>
                    <div className="bh-summary-lbl">Loại HC</div>
                  </div></>
                )}
                {ho.ds_muong?.length > 0 && (
                  <div style={{ marginLeft:'auto' }}>
                    <span style={{ fontSize:11, color:T.gray500,
                      background:T.gray100, padding:'3px 9px', borderRadius:4 }}>
                      Mương: {ho.ds_muong.join(' → ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Tab bar */}
              <div className="bh-tabs">
                {[
                  { id:'chuan_bi',  label:'📋 Chuẩn bị hồ' },
                  { id:'tiep_nhan', label:'🚛 Tiếp nhận xe' },
                  { id:'thong_so',  label:'🔬 Thông số & HC' },
                ].map(t => (
                  <button key={t.id} className={`bh-tab${tab === t.id ? ' on' : ''}`}
                    onClick={() => setTab(t.id)}>{t.label}</button>
                ))}
              </div>

              {/* Tab content */}
              <div className="bh-tab-content">

                {/* ───── TAB 1: Chuẩn bị hồ ───── */}
                {tab === 'chuan_bi' && (
                  <div className="bh-form">
                    <div className="bh-card">
                      <div className="bh-sec">Thông tin hồ chứa</div>
                      <div className="bh-row3" style={{ marginBottom:12 }}>
                        <div>
                          <div className="bh-lbl">Mã hồ</div>
                          <input className="bh-inp" value={ho.ma_ho} disabled />
                        </div>
                        <div>
                          <div className="bh-lbl">Hồ số</div>
                          <input className="bh-inp" value={ho.ho_so != null ? `Hồ ${ho.ho_so}` : '—'} disabled />
                        </div>
                        <div>
                          <div className="bh-lbl">Ngày</div>
                          <input className="bh-inp" value={ho.ngay?.slice(0,10) || ''} disabled />
                        </div>
                      </div>
                      <div className="bh-row2" style={{ marginBottom:12 }}>
                        <div>
                          <div className="bh-lbl">Ca sản xuất</div>
                          <div style={{ display:'flex', gap:6 }}>
                            {['Ca 1','Ca 2'].map(ca => (
                              <button key={ca} onClick={() => f('ca', ca)}
                                className={`bh-ca${form.ca === ca ? ' on' : ''}`}>{ca}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="bh-lbl">Sản phẩm dự kiến</div>
                          <select className="bh-inp" value={form.san_pham_du_kien}
                            onChange={e => f('san_pham_du_kien', e.target.value)}>
                            <option value="">-- Chọn --</option>
                            {products.map(p => <option key={p.id} value={p.ten}>{p.ten}</option>)}
                          </select>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:8 }}>
                        <Btn c={saving ? '⏳...' : '💾 Lưu thông tin'} v="primary" sz="sm"
                          disabled={saving} onClick={saveInfo} />
                        <Btn c="🚛 Bước tiếp: Tiếp nhận xe →" v="flat" sz="sm"
                          onClick={() => setTab('tiep_nhan')} />
                      </div>
                    </div>
                  </div>
                )}

                {/* ───── TAB 2: Tiếp nhận xe ───── */}
                {tab === 'tiep_nhan' && (
                  <div className="bh-form">

                    {/* Đã tiếp nhận */}
                    <div className="bh-card">
                      <div className="bh-sec">
                        Phiếu cân đã tiếp nhận ({ho.phieu_can_list?.length || 0})
                      </div>
                      {ho.phieu_can_list?.length > 0 ? (
                        <>
                          <div className="bh-phieu-hdr">
                            <span>Mã phiếu</span>
                            <span style={{ textAlign:'right' }}>Số xe</span>
                            <span style={{ textAlign:'right' }}>KL (kg)</span>
                            <span style={{ textAlign:'right' }}>HL%</span>
                          </div>
                          <div style={{ maxHeight:200, overflowY:'auto' }}>
                            {ho.phieu_can_list.map(pc => (
                              <div key={pc.id} className="bh-phieu-row">
                                <span style={{ fontWeight:700, color:T.navy700 }}>{pc.ma_phieu}</span>
                                <span style={{ color:T.gray500, textAlign:'right' }}>{pc.so_xe}</span>
                                <span style={{ color:T.teal600, fontWeight:700, textAlign:'right' }}>
                                  {fmt(pc.trong_luong?.toFixed(0))}
                                </span>
                                <span style={{ color:T.gray400, textAlign:'right' }}>{pc.ham_luong}</span>
                              </div>
                            ))}
                          </div>
                          <div style={{ marginTop:8, fontSize:12, color:T.teal600, fontWeight:700, textAlign:'right' }}>
                            Tổng: <strong>{fmt(Math.round(totalKg))} kg</strong>
                            {' '}({(totalKg/1000).toFixed(2)} tấn)
                          </div>
                        </>
                      ) : (
                        <div style={{ padding:'16px 0', textAlign:'center', color:T.gray300, fontSize:12 }}>
                          Chưa có phiếu cân nào
                        </div>
                      )}
                    </div>

                    {/* Quét barcode */}
                    {canAssign && (
                      <div className="bh-card">
                        <div className="bh-sec">Quét barcode / nhập mã trực tiếp</div>
                        <div style={{ display:'flex', gap:6 }}>
                          <input ref={scanRef} className="bh-inp"
                            value={scanVal} disabled={scanning}
                            placeholder="Mã phiếu — Enter để gán"
                            onChange={e => setScanVal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && doScan()}
                            style={{ flex:1 }} />
                          <Btn c={scanning ? '...' : '📷 Gán'} v="teal" sz="sm"
                            disabled={scanning || !scanVal.trim()} onClick={doScan} />
                        </div>
                      </div>
                    )}

                    {/* Danh sách phiếu chờ */}
                    <div className="bh-card">
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                        <div className="bh-sec" style={{ marginBottom:0 }}>
                          Phiếu cân chờ phân hồ ({pendingPhieu.length})
                        </div>
                        <button onClick={loadPendingPhieu} style={{
                          background:'none', border:`1px solid ${T.gray200}`, borderRadius:5,
                          padding:'3px 8px', fontSize:11, cursor:'pointer', color:T.gray500,
                        }}>
                          {loadingPhieu ? '⏳' : '↻ Tải lại'}
                        </button>
                      </div>

                      {!canAssign && (
                        <div style={{ marginBottom:8, padding:'6px 10px',
                          background:T.amber100, borderRadius:5,
                          fontSize:12, color:T.amber600, fontWeight:600 }}>
                          ⚠️ Hồ đã đánh dấu đầy — không thể gán thêm phiếu
                        </div>
                      )}

                      {loadingPhieu ? (
                        <div style={{ padding:16, textAlign:'center', color:T.gray300, fontSize:12 }}>
                          ⏳ Đang tải...
                        </div>
                      ) : pendingPhieu.length === 0 ? (
                        <div style={{ padding:16, textAlign:'center', color:T.gray300, fontSize:12 }}>
                          Không có phiếu cân nào đang chờ phân hồ
                        </div>
                      ) : (
                        <>
                          <div className="bh-pending-hdr">
                            <span>Mã phiếu</span>
                            <span style={{ textAlign:'right' }}>Số xe</span>
                            <span style={{ textAlign:'right' }}>KL (kg)</span>
                            <span style={{ textAlign:'right' }}>HL%</span>
                            <span></span>
                          </div>
                          <div style={{ maxHeight:320, overflowY:'auto' }}>
                            {pendingPhieu.map(pc => (
                              <div key={pc.id} className="bh-pending-row">
                                <span style={{ fontWeight:600, color:T.gray700, fontSize:11 }}>{pc.ma_phieu}</span>
                                <span style={{ color:T.gray500, textAlign:'right' }}>{pc.so_xe}</span>
                                <span style={{ color:T.teal600, fontWeight:700, textAlign:'right' }}>
                                  {fmt(pc.trong_luong?.toFixed(0))}
                                </span>
                                <span style={{ color:T.gray400, textAlign:'right' }}>{pc.ham_luong}</span>
                                <button
                                  disabled={!canAssign || assigning === pc.ma_phieu}
                                  onClick={() => assignPhieu(pc.ma_phieu)}
                                  style={{
                                    background: canAssign ? T.navy700 : T.gray200,
                                    color:      canAssign ? T.white    : T.gray400,
                                    border:'none', borderRadius:5, padding:'4px 6px',
                                    fontSize:11, fontWeight:700,
                                    cursor: canAssign ? 'pointer' : 'not-allowed',
                                    whiteSpace:'nowrap',
                                  }}>
                                  {assigning === pc.ma_phieu ? '...' : '+ Gán'}
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Hồ đầy */}
                    {canAssign && (
                      <div style={{ paddingBottom:16 }}>
                        <Btn c="🛑 Đánh dấu hồ đầy — sang bước đo lường →" v="danger" onClick={markFull} />
                      </div>
                    )}
                  </div>
                )}

                {/* ───── TAB 3: Thông số & Hóa chất ───── */}
                {tab === 'thong_so' && (
                  <div className="bh-form">
                    <div className="bh-card">
                      <div className="bh-sec">Đo lường sau đổ mủ</div>
                      <div className="bh-row2" style={{ marginBottom:12 }}>
                        <div>
                          <div className="bh-lbl">Hàm lượng đo (%)</div>
                          <input className="bh-inp" type="number" step="0.1" placeholder="0.0"
                            value={form.ham_luong_do} onChange={e => f('ham_luong_do', e.target.value)} />
                        </div>
                        <div>
                          <div className="bh-lbl">pH đo được</div>
                          <input className="bh-inp" type="number" step="0.1" placeholder="0.0"
                            value={form.ph_do} onChange={e => f('ph_do', e.target.value)} />
                        </div>
                      </div>
                      <div className="bh-row2" style={{ marginBottom:14 }}>
                        <div>
                          <div className="bh-lbl">Bơm từ mương</div>
                          <input className="bh-inp" placeholder="M01"
                            value={form.muong_tu} onChange={e => f('muong_tu', e.target.value)} />
                        </div>
                        <div>
                          <div className="bh-lbl">Đến mương</div>
                          <input className="bh-inp" placeholder="M10"
                            value={form.muong_den} onChange={e => f('muong_den', e.target.value)} />
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        <Btn c={saving ? '⏳...' : '💾 Lưu thông số'} v="primary" sz="sm"
                          disabled={saving} onClick={saveThongSo} />
                        <Btn c="🛑 Hồ đầy" v="danger" sz="sm"
                          disabled={ho.trang_thai === 'daxuly'} onClick={markFull} />
                      </div>
                    </div>

                    {/* Hóa chất */}
                    <div className="bh-card">
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                        <div className="bh-sec" style={{ marginBottom:0 }}>
                          Hóa chất xử lý {ho.hoa_chat_list?.length > 0 && (
                            <span style={{ background:T.teal100, color:T.teal600,
                              borderRadius:4, padding:'1px 8px', marginLeft:6, fontSize:10 }}>
                              {ho.hoa_chat_list.length} loại
                            </span>
                          )}
                        </div>
                        <Btn c={savingHc ? '⏳...' : '💾 Lưu HC'} v="teal" sz="sm"
                          disabled={savingHc} onClick={saveHoaChat} />
                      </div>
                      {catalog.length === 0 ? (
                        <div style={{ padding:12, textAlign:'center', color:T.gray300, fontSize:12 }}>
                          Chưa có danh mục hóa chất
                        </div>
                      ) : [...catalog].sort((a,b)=>(b.thuong_su_dung?1:0)-(a.thuong_su_dung?1:0)).map(hc => {
                        const qty = hcQty[hc.ten] ?? ''
                        const adj = d => setHcQty(p => {
                          const cur = parseFloat(p[hc.ten] || 0)
                          return { ...p, [hc.ten]: Math.max(0, Math.round((cur + d) * 10) / 10) }
                        })
                        return (
                          <div key={hc.id} className="bh-hc-row"
                            style={hc.thuong_su_dung?{background:'#f0fdf4',borderLeft:`3px solid ${T.green500}`}:{}}>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontSize:13, fontWeight:700, color:T.navy800 }}>
                                {hc.thuong_su_dung && <span style={{color:T.green600,marginRight:4}}>⭐</span>}{hc.ten}
                              </div>
                              {hc.nhom && <div style={{ fontSize:11, color:T.gray400 }}>{hc.nhom}</div>}
                            </div>
                            <button className="bh-hc-btn" onClick={() => adj(-0.5)}>−</button>
                            <input className="bh-hc-qty" type="number" value={qty}
                              onChange={e => setHcQty(p => ({ ...p, [hc.ten]: e.target.value }))} />
                            <button className="bh-hc-btn" onClick={() => adj(+0.5)}>+</button>
                            <span style={{ fontSize:11, color:T.gray400, minWidth:26, flexShrink:0 }}>
                              {hc.don_vi || 'lít'}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                    <div style={{ height:12 }}/>
                  </div>
                )}
              </div>

              {/* Mobile bottom bar */}
              {tab === 'tiep_nhan' && canAssign && (
                <div className="bh-mob-bottom">
                  <Btn c="🛑 Hồ đầy" v="danger" full onClick={markFull} />
                </div>
              )}
              {tab === 'thong_so' && (
                <div className="bh-mob-bottom">
                  <Btn c={saving ? '⏳...' : '💾 Lưu thông số'} v="primary" full
                    disabled={saving} onClick={saveThongSo} />
                  <Btn c="🛑 Hồ đầy" v="danger" full
                    disabled={ho.trang_thai === 'daxuly'} onClick={markFull} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
