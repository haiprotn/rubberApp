"""Pydantic schemas for request/response validation"""
from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field, EmailStr
from app.models.all_models import (
    UserRole, LoaiHD, TrangThaiHD, TrangThaiHo,
    TrangThaiThung, TrangThaiKien, NguonPhieuCan,
    TrangThaiPhieuCan, LoaiKho, QuyTrinh,
)


# ── Shared ──────────────────────────────────────────────
class MsgResponse(BaseModel):
    message: str


# ── Vụ sản xuất ────────────────────────────────────────
class VuSanXuatCreate(BaseModel):
    ma_vu: str
    ten_vu: str
    ngay_bat_dau: Optional[datetime] = None
    ngay_ket_thuc: Optional[datetime] = None
    is_active: bool = False
    ghi_chu: Optional[str] = None

class VuSanXuatOut(VuSanXuatCreate):
    id: int
    created_at: datetime
    class Config: from_attributes = True


# ── Auth ────────────────────────────────────────────────
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    role: str
    ho_ten: str


class LoginRequest(BaseModel):
    username: str
    password: str


# ── User ────────────────────────────────────────────────
class UserCreate(BaseModel):
    ho_ten: str
    username: str
    email: Optional[str] = None
    password: str
    role: UserRole = UserRole.can
    phong_ban: Optional[str] = None

class UserUpdate(BaseModel):
    ho_ten: Optional[str] = None
    email: Optional[str] = None
    role: Optional[UserRole] = None
    phong_ban: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

class UserOut(BaseModel):
    id: int
    ho_ten: str
    username: str
    email: Optional[str]
    role: UserRole
    phong_ban: Optional[str]
    is_active: bool
    created_at: datetime
    class Config: from_attributes = True


# ── Danh mục ────────────────────────────────────────────
class SanPhamBase(BaseModel):
    ma: str
    ten: str
    loai: str = "com"
    nhom: Optional[str] = None
    don_vi: str = "kg"
    mo_ta: Optional[str] = None

class SanPhamCreate(SanPhamBase): pass
class SanPhamOut(SanPhamBase):
    id: int
    is_active: bool
    class Config: from_attributes = True


class QuiCachBase(BaseModel):
    ma: str
    ten: str
    loai: str = "xuat"
    mo_ta: Optional[str] = None

class QuiCachCreate(QuiCachBase): pass
class QuiCachOut(QuiCachBase):
    id: int
    class Config: from_attributes = True


class HoaChatBase(BaseModel):
    ten: str
    nhom: Optional[str] = None
    don_vi: str = "lít"
    ty_trong: Optional[str] = None
    ghi_chu: Optional[str] = None
    thuong_su_dung: bool = False

class HoaChatCreate(HoaChatBase): pass
class HoaChatOut(HoaChatBase):
    id: int
    is_active: bool
    class Config: from_attributes = True


class KhachHangBase(BaseModel):
    ma: str
    ten: str
    quoc_gia: Optional[str] = None
    nhom: str = "XK"
    email: Optional[str] = None
    phone: Optional[str] = None
    dia_chi: Optional[str] = None

class KhachHangCreate(KhachHangBase): pass
class KhachHangOut(KhachHangBase):
    id: int
    is_active: bool
    class Config: from_attributes = True


# ── Hợp đồng ────────────────────────────────────────────
class HopDongBase(BaseModel):
    so_hd: str
    ngay_hd: Optional[datetime] = None
    loai: LoaiHD
    khach_hang_ten: Optional[str] = None
    san_pham_ten: Optional[str] = None
    qui_cach_ma: Optional[str] = None
    so_luong: float = 0
    don_gia_usd: float = 0
    gia_tri_usd: float = 0
    don_gia_vnd: float = 0
    gia_tri_vnd: float = 0
    tg_giao_tu: Optional[datetime] = None
    tg_giao_den: Optional[datetime] = None
    pt_giao_hang: Optional[str] = None
    trang_thai: TrangThaiHD = TrangThaiHD.cho_duyet
    ghi_chu: Optional[str] = None

class HopDongCreate(HopDongBase): pass
class HopDongUpdate(BaseModel):
    ngay_hd: Optional[datetime] = None
    khach_hang_ten: Optional[str] = None
    san_pham_ten: Optional[str] = None
    qui_cach_ma: Optional[str] = None
    so_luong: Optional[float] = None
    don_gia_usd: Optional[float] = None
    gia_tri_usd: Optional[float] = None
    don_gia_vnd: Optional[float] = None
    gia_tri_vnd: Optional[float] = None
    tg_giao_tu: Optional[datetime] = None
    tg_giao_den: Optional[datetime] = None
    pt_giao_hang: Optional[str] = None
    trang_thai: Optional[TrangThaiHD] = None
    ghi_chu: Optional[str] = None

class HopDongOut(HopDongBase):
    id: int
    created_at: datetime
    class Config: from_attributes = True


# ── Lịch hàng ───────────────────────────────────────────
class LichHangBase(BaseModel):
    loai: str = "XK"
    so_hd: Optional[str] = None
    khach_hang_ten: Optional[str] = None
    san_pham_ten: Optional[str] = None
    booking: Optional[str] = None
    sl_ke_hoach: float = 0
    sl_thuc_xuat: float = 0
    cat_mang_si: Optional[datetime] = None
    cat_mang_cang: Optional[datetime] = None
    ngay_tau_chay: Optional[datetime] = None
    cang_dich: Optional[str] = None
    thi_truong: Optional[str] = None
    kho: Optional[str] = None
    so_xe: Optional[str] = None
    cont_seal: Optional[str] = None
    ngay_dong_hang: Optional[datetime] = None
    gia_tri_usd: float = 0
    gia_tri_vnd: float = 0
    pt_tt: str = "TT"
    so_to_khai: Optional[str] = None
    so_invoice: Optional[str] = None
    don_gia: float = 0
    thanh_tien: float = 0
    tien_coc: float = 0
    tien_con_lai: float = 0
    ngan_hang: Optional[str] = None
    so_dhl: Optional[str] = None
    ngay_tien_ve: Optional[datetime] = None
    nguoi_ban: Optional[str] = None
    complaint: Optional[str] = None
    trang_thai: str = "dang"
    ghi_chu: Optional[str] = None

class LichHangCreate(LichHangBase): pass
class LichHangUpdate(LichHangBase): pass
class LichHangOut(LichHangBase):
    id: int
    created_at: datetime
    class Config: from_attributes = True


# ── Phiếu cân ───────────────────────────────────────────
class PhieuCanOut(BaseModel):
    id: int
    ma_phieu: str
    so_xe: str
    trong_luong: float
    ham_luong: float
    thoi_gian: datetime
    nguon: NguonPhieuCan
    trang_thai: TrangThaiPhieuCan
    ho_id: Optional[int]
    quy_trinh: Optional[QuyTrinh] = None
    vu_san_xuat_id: Optional[int] = None
    ghi_chu: Optional[str]
    created_at: datetime
    class Config: from_attributes = True

class PhieuCanCreate(BaseModel):
    ma_phieu: Optional[str] = None
    so_xe: str
    trong_luong: float
    ham_luong: float
    thoi_gian: Optional[datetime] = None
    quy_trinh: Optional[QuyTrinh] = None
    vu_san_xuat_id: Optional[int] = None
    ghi_chu: Optional[str] = None


# ── Hồ chứa ─────────────────────────────────────────────
class HoHoaChatIn(BaseModel):
    ten_hc: str
    ham_luong: Optional[str] = None
    so_luong: Optional[float] = None
    don_vi: str = "lít"

class HoChuaCreate(BaseModel):
    ho_so: Optional[int] = None      # số thứ tự hồ vật lý
    ngay: datetime
    ca: str = "Ca 1"
    san_pham_du_kien: Optional[str] = None
    ds_muong: List[str] = []
    phieu_can_ids: List[int] = []    # IDs of PhieuCan to attach
    hoa_chat_list: List[HoHoaChatIn] = []
    ham_luong_do: Optional[float] = None
    ph_do: Optional[float] = None
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    ghi_chu: Optional[str] = None

class HoChuaUpdate(BaseModel):
    ca: Optional[str] = None
    san_pham_du_kien: Optional[str] = None
    ds_muong: Optional[List[str]] = None
    ham_luong_do: Optional[float] = None
    ph_do: Optional[float] = None
    trang_thai: Optional[TrangThaiHo] = None
    ghi_chu: Optional[str] = None

class ScanRequest(BaseModel):
    ma_phieu: str

class HoHoaChatOut(HoHoaChatIn):
    id: int
    class Config: from_attributes = True

class PhieuCanBrief(BaseModel):
    id: int
    ma_phieu: str
    so_xe: str
    trong_luong: float
    ham_luong: float
    class Config: from_attributes = True

class HoChuaOut(BaseModel):
    id: int
    ma_ho: str
    ho_so: Optional[int] = None
    ngay: datetime
    ca: str
    san_pham_du_kien: Optional[str]
    ds_muong: List[str]
    ham_luong_do: Optional[float]
    ph_do: Optional[float]
    trang_thai: TrangThaiHo
    ghi_chu: Optional[str]
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    phieu_can_list: List[PhieuCanBrief] = []
    hoa_chat_list: List[HoHoaChatOut] = []
    created_at: datetime
    class Config: from_attributes = True


# ── Thùng sấy ───────────────────────────────────────────
class ThungHoIn(BaseModel):
    ho_id: int
    so_hoc: Optional[str] = None

class ThungSayCreate(BaseModel):
    thung_so: Optional[int] = None
    san_pham_ten: Optional[str] = None
    ma_muong: List[str] = []
    thoi_gian_can: Optional[datetime] = None
    thoi_gian_vao: Optional[datetime] = None
    thoi_gian_ra_lo: Optional[datetime] = None
    nhi_do: Optional[float] = None
    nhi_do_2: Optional[float] = None
    nhi_do_3: Optional[float] = None
    so_lo: Optional[int] = None
    lo_sx: Optional[str] = None
    ca_sx: Optional[str] = None
    so_nguoi: Optional[int] = None
    vat_tu_phu: List[dict] = []
    ho_list: List[ThungHoIn] = []
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    ghi_chu: Optional[str] = None

class RaLoRequest(BaseModel):
    thoi_gian_ra_lo: datetime
    nhi_do: Optional[float] = None
    nhi_do_2: Optional[float] = None
    nhi_do_3: Optional[float] = None
    san_pham_ten: str
    lo_sx: str
    so_lo: int

class ThungHoOut(BaseModel):
    id: int
    ho_id: int
    so_hoc: Optional[str]
    class Config: from_attributes = True

class ThungSayOut(BaseModel):
    id: int
    ma_thung: str
    thung_so: Optional[int] = None
    san_pham_ten: Optional[str]
    lo_sx: Optional[str]
    so_lo: Optional[int]
    ma_muong: List[str]
    thoi_gian_can: Optional[datetime] = None
    thoi_gian_vao: Optional[datetime]
    thoi_gian_ra_lo: Optional[datetime]
    nhi_do: Optional[float]
    nhi_do_2: Optional[float] = None
    nhi_do_3: Optional[float] = None
    ca_sx: Optional[str]
    so_nguoi: Optional[int]
    vat_tu_phu: List[dict]
    trang_thai: TrangThaiThung
    ghi_chu: Optional[str]
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    thung_ho_list: List[ThungHoOut] = []
    created_at: datetime
    class Config: from_attributes = True


# ── Lô / Kiện ───────────────────────────────────────────
class KienBanhIn(BaseModel):
    kien_ab: str          # A | B
    thung_id: int
    so_banh: int = 36
    trong_luong_banh: float = 33.33
    vat_tu_dong_goi: List[dict] = []

class LoSanXuatCreate(BaseModel):
    san_pham_id: Optional[int] = None
    san_pham_ten: str
    ngay_sx: Optional[datetime] = None
    kien_list: List[KienBanhIn]
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    ghi_chu: Optional[str] = None

class KienBanhOut(BaseModel):
    id: int
    ma_kien: str
    kien_ab: str
    thung_id: Optional[int]
    so_banh: int
    trong_luong_banh: float
    tong_kg: float
    vat_tu_dong_goi: List[dict]
    trang_thai: TrangThaiKien
    created_at: datetime
    class Config: from_attributes = True

class LoSanXuatOut(BaseModel):
    id: int
    ma_lo: str
    so_lo: int
    san_pham_ten: Optional[str]
    ngay_sx: Optional[datetime]
    trang_thai: str
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    kien_list: List[KienBanhOut] = []
    created_at: datetime
    class Config: from_attributes = True


# ── Kho ─────────────────────────────────────────────────
class PhieuKhoCreate(BaseModel):
    loai: LoaiKho
    san_pham: Optional[str] = None
    sl_kg: float = 0
    so_hd: Optional[str] = None
    ngay: Optional[datetime] = None
    ghi_chu: Optional[str] = None

class PhieuKhoOut(PhieuKhoCreate):
    id: int
    ma_phieu: str
    created_at: datetime
    class Config: from_attributes = True


# ── Báo cáo ─────────────────────────────────────────────
class BaoCaoHoRow(BaseModel):
    ngay: str
    ma_ho: str
    san_pham: Optional[str]
    tong_xe: int
    tong_nguyen_lieu_kg: float
    so_banh: int
    loai_banh: str
    so_kg_tp: float

class BaoCaoSanXuatOut(BaseModel):
    tu_ngay: str
    den_ngay: str
    rows: List[BaoCaoHoRow]
    tong_nguyen_lieu: float
    tong_banh: int
    tong_kg_tp: float


# ── Vật tư theo ca ──────────────────────────────────────
class VatTuCaCreate(BaseModel):
    ngay: datetime
    ca: str = "Ca 1"
    vat_tu_ten: str
    vat_tu_don_vi: str = "lít"
    so_luong: Optional[float] = None
    so_nhan_cong: Optional[int] = None
    vu_san_xuat_id: Optional[int] = None
    quy_trinh: Optional[QuyTrinh] = None
    ghi_chu: Optional[str] = None

class VatTuCaOut(VatTuCaCreate):
    id: int
    created_at: datetime
    class Config: from_attributes = True


# ── Settings ────────────────────────────────────────────
class SettingUpsert(BaseModel):
    key: str
    value: Any
    mo_ta: Optional[str] = None

class SettingOut(BaseModel):
    key: str
    value: Any
    mo_ta: Optional[str]
    updated_at: datetime
    class Config: from_attributes = True


# ── Pagination ──────────────────────────────────────────
class PaginatedResponse(BaseModel):
    total: int
    page: int
    size: int
    items: List[Any]
