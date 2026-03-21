import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL || '/api'

export const api = axios.create({ baseURL: BASE, timeout: 15000 })

// Attach JWT token
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// Handle 401 globally
api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ─────────────────────────────────────────────────
export const authApi = {
  login:  (d) => api.post('/auth/login', d),
  me:     ()  => api.get('/auth/me'),
}

// ── Dashboard ────────────────────────────────────────────
export const dashApi = {
  stats: () => api.get('/bao-cao/dashboard'),
}

// ── Danh mục ─────────────────────────────────────────────
export const sanPhamApi = {
  list:   ()      => api.get('/san-pham'),
  create: (d)     => api.post('/san-pham', d),
  update: (id, d) => api.put(`/san-pham/${id}`, d),
  remove: (id)    => api.delete(`/san-pham/${id}`),
}
export const quiCachApi = {
  list:   ()      => api.get('/qui-cach'),
  create: (d)     => api.post('/qui-cach', d),
  update: (id, d) => api.put(`/qui-cach/${id}`, d),
  remove: (id)    => api.delete(`/qui-cach/${id}`),
}
export const hoaChatApi = {
  list:   ()      => api.get('/hoa-chat'),
  create: (d)     => api.post('/hoa-chat', d),
  update: (id, d) => api.put(`/hoa-chat/${id}`, d),
  remove: (id)    => api.delete(`/hoa-chat/${id}`),
}
export const khachHangApi = {
  list:   ()      => api.get('/khach-hang'),
  create: (d)     => api.post('/khach-hang', d),
  update: (id, d) => api.put(`/khach-hang/${id}`, d),
  remove: (id)    => api.delete(`/khach-hang/${id}`),
}

// ── Hợp đồng ─────────────────────────────────────────────
export const hopDongApi = {
  list:   (p)     => api.get('/hop-dong', { params: p }),
  get:    (id)    => api.get(`/hop-dong/${id}`),
  create: (d)     => api.post('/hop-dong', d),
  update: (id, d) => api.put(`/hop-dong/${id}`, d),
  remove: (id)    => api.delete(`/hop-dong/${id}`),
}

// ── Lịch hàng ────────────────────────────────────────────
export const lichHangApi = {
  list:   (p)     => api.get('/lich-hang', { params: p }),
  create: (d)     => api.post('/lich-hang', d),
  update: (id, d) => api.put(`/lich-hang/${id}`, d),
  remove: (id)    => api.delete(`/lich-hang/${id}`),
}

// ── Phiếu cân ────────────────────────────────────────────
export const phieuCanApi = {
  list:    (p)      => api.get('/phieu-can', { params: p }),
  create:  (d)      => api.post('/phieu-can', d),
  syncApi: ()       => api.post('/phieu-can/sync-api'),
  confirm: (id)     => api.patch(`/phieu-can/${id}/confirm`),
  doiHo:  (id, hoId) => api.patch(`/phieu-can/${id}/doi-ho`, null, { params: hoId != null ? { ho_id: hoId } : {} }),
}

// ── Sản xuất ─────────────────────────────────────────────
export const hoChuaApi = {
  list:         (p)       => api.get('/ho-chua', { params: p }),
  create:       (d)       => api.post('/ho-chua', d),
  update:       (id, d)   => api.put(`/ho-chua/${id}`, d),
  remove:       (id)      => api.delete(`/ho-chua/${id}`),
  setStatus:    (id, tt)  => api.patch(`/ho-chua/${id}/trang-thai`, null, { params: { trang_thai: tt } }),
  scan:         (id, ma)  => api.post(`/ho-chua/${id}/scan`, { ma_phieu: ma }),
  setHoaChat:   (id, arr) => api.put(`/ho-chua/${id}/hoa-chat`, arr),
}
export const thungSayApi = {
  list:   (p)     => api.get('/thung-say', { params: p }),
  create: (d)     => api.post('/thung-say', d),
  raLo:   (id, d) => api.patch(`/thung-say/${id}/ra-lo`, d),
}
export const loSanXuatApi = {
  list:   ()  => api.get('/lo-san-xuat'),
  create: (d) => api.post('/lo-san-xuat', d),
}

// ── Kho ──────────────────────────────────────────────────
export const khoApi = {
  list:   (p) => api.get('/kho', { params: p }),
  create: (d) => api.post('/kho', d),
}

// ── Báo cáo ──────────────────────────────────────────────
export const baoCaoApi = {
  sanXuat:    (p) => api.get('/bao-cao/san-xuat',    { params: p }),
  nguyenLieu: (p) => api.get('/bao-cao/nguyen-lieu', { params: p }),
  kho:        (p) => api.get('/bao-cao/kho',         { params: p }),
  hopDong:    (p) => api.get('/bao-cao/hop-dong',    { params: p }),
  chiPhi:     (p) => api.get('/bao-cao/chi-phi',     { params: p }),
}

// ── Vật tư theo ca ───────────────────────────────────
export const vatTuCaApi = {
  list:   (p)     => api.get('/vat-tu-ca', { params: p }),
  create: (d)     => api.post('/vat-tu-ca', d),
  update: (id, d) => api.put(`/vat-tu-ca/${id}`, d),
  remove: (id)    => api.delete(`/vat-tu-ca/${id}`),
}

// ── Vụ sản xuất ──────────────────────────────────────────
export const vuSanXuatApi = {
  list:      ()      => api.get('/vu-san-xuat'),
  active:    ()      => api.get('/vu-san-xuat/active'),
  create:    (d)     => api.post('/vu-san-xuat', d),
  update:    (id, d) => api.put(`/vu-san-xuat/${id}`, d),
  setActive: (id)    => api.patch(`/vu-san-xuat/${id}/set-active`),
  remove:    (id)    => api.delete(`/vu-san-xuat/${id}`),
}

// ── Error helpers ─────────────────────────────────────────
export function parseError(e) {
  if (!e?.response) {
    return { isInput: false, msg: 'Không kết nối được máy chủ. Kiểm tra đường truyền mạng và thử lại.' }
  }
  const { status, data } = e.response
  if (status === 422) {
    const detail = data?.detail
    if (Array.isArray(detail)) {
      const hints = detail.map(d => {
        const field = (d.loc || []).slice(1).join('.') || ''
        return field ? `${field}: ${d.msg}` : d.msg
      }).join('; ')
      return { isInput: true, msg: `Dữ liệu không hợp lệ — ${hints}. Kiểm tra lại các trường đã nhập.` }
    }
    return { isInput: true, msg: 'Dữ liệu không hợp lệ. Kiểm tra lại các trường bắt buộc.' }
  }
  if (status === 400 || status === 409) {
    const msg = typeof data?.detail === 'string' ? data.detail
      : status === 409 ? 'Dữ liệu đã tồn tại, kiểm tra lại mã hoặc tên.' : 'Yêu cầu không hợp lệ.'
    return { isInput: true, msg }
  }
  if (status === 404) {
    return { isInput: false, msg: typeof data?.detail === 'string' ? data.detail : 'Không tìm thấy dữ liệu.' }
  }
  if (status === 403) {
    return { isInput: false, msg: 'Bạn không có quyền thực hiện thao tác này.' }
  }
  if (status >= 500) {
    return { isInput: false, msg: 'Lỗi máy chủ. Vui lòng thử lại sau hoặc báo cáo bộ phận IT.' }
  }
  const fallback = typeof data?.detail === 'string' ? data.detail : 'Lỗi không xác định.'
  return { isInput: false, msg: fallback }
}

export function errMsg(e) {
  const { isInput, msg } = parseError(e)
  return isInput ? `⚠️ Nhập liệu: ${msg}` : `🔴 Hệ thống: ${msg}`
}

// ── Cài đặt ──────────────────────────────────────────────
export const settingsApi = {
  list:   ()      => api.get('/settings'),
  upsert: (k, d)  => api.put(`/settings/${k}`, d),
}
export const usersApi = {
  list:   ()      => api.get('/users'),
  create: (d)     => api.post('/users', d),
  update: (id, d) => api.put(`/users/${id}`, d),
  remove: (id)    => api.delete(`/users/${id}`),
}
