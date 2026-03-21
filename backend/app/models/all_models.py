"""
HHH Rubber — SQLAlchemy ORM Models
All tables in one file for clarity; split by domain below.
"""
from datetime import datetime
from typing import Optional, List
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime,
    Text, ForeignKey, Enum, JSON, func, UniqueConstraint,
)
from sqlalchemy.orm import relationship, Mapped, mapped_column
from app.core.database import Base
import enum


# ── ENUMS ──────────────────────────────────────────────────
class UserRole(str, enum.Enum):
    admin   = "admin"
    ql_sx   = "ql_sx"
    kd      = "kd"
    kho     = "kho"
    can     = "can"

class LoaiHD(str, enum.Enum):
    XK      = "XK"
    NK      = "NK"
    ND_BAN  = "ND-BAN"
    ND_MUA  = "ND-MUA"

class TrangThaiHD(str, enum.Enum):
    cho_duyet    = "choduyet"
    dang_sx      = "dangsanxuat"
    hoan_thanh   = "hoanthanh"

class TrangThaiHo(str, enum.Enum):
    tiep_nhan  = "tiepnhan"
    dang_xu_ly = "dangxuly"
    da_xu_ly   = "daxuly"

class TrangThaiThung(str, enum.Enum):
    dang_xay  = "dangxay"
    ra_lo     = "ralo"

class TrangThaiKien(str, enum.Enum):
    cho_dong_goi = "chodongoi"
    nhap_kho     = "nhapkho"
    da_xuat      = "xuat"

class TrangThaiPhieuCan(str, enum.Enum):
    cho_duyet  = "choduyet"
    da_gan     = "dagannhan"

class NguonPhieuCan(str, enum.Enum):
    api    = "api"
    manual = "manual"

class LoaiKho(str, enum.Enum):
    nhap = "nhap"
    xuat = "xuat"

class QuyTrinh(str, enum.Enum):
    com_mu_nuoc = "COM_MU_NUOC"   # Cốm từ mủ nước
    mu_to       = "MU_TO"         # Mủ tờ (RSS)
    mu_ly_tam   = "MU_LY_TAM"    # Mủ ly tâm


# ══════════════════════════════════════════════════════════
# VỤ SẢN XUẤT
# ══════════════════════════════════════════════════════════
class VuSanXuat(Base):
    __tablename__ = "vu_san_xuat"
    id              = Column(Integer, primary_key=True)
    ma_vu           = Column(String(30), unique=True, nullable=False, index=True)
    ten_vu          = Column(String(100), nullable=False)
    ngay_bat_dau    = Column(DateTime, nullable=True)
    ngay_ket_thuc   = Column(DateTime, nullable=True)
    is_active       = Column(Boolean, default=False)
    ghi_chu         = Column(Text, nullable=True)
    created_at      = Column(DateTime, server_default=func.now())


# ══════════════════════════════════════════════════════════
# USERS & AUTH
# ══════════════════════════════════════════════════════════
class User(Base):
    __tablename__ = "users"

    id          = Column(Integer, primary_key=True, index=True)
    ho_ten      = Column(String(150), nullable=False)
    username    = Column(String(50), unique=True, nullable=False, index=True)
    email       = Column(String(150), unique=True, nullable=True)
    password    = Column(String(255), nullable=False)
    role        = Column(Enum(UserRole), default=UserRole.can, nullable=False)
    phong_ban   = Column(String(100), nullable=True)
    is_active   = Column(Boolean, default=True)
    created_at  = Column(DateTime, server_default=func.now())
    updated_at  = Column(DateTime, server_default=func.now(), onupdate=func.now())


# ══════════════════════════════════════════════════════════
# DANH MỤC
# ══════════════════════════════════════════════════════════
class SanPham(Base):
    __tablename__ = "san_pham"
    id        = Column(Integer, primary_key=True)
    ma        = Column(String(30), unique=True, nullable=False, index=True)
    ten       = Column(String(100), nullable=False)
    loai      = Column(String(20), default="com")   # com | latex
    nhom      = Column(String(50), nullable=True)
    don_vi    = Column(String(20), default="kg")
    mo_ta     = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at= Column(DateTime, server_default=func.now())


class QuiCach(Base):
    __tablename__ = "qui_cach"
    id        = Column(Integer, primary_key=True)
    ma        = Column(String(30), unique=True, nullable=False)
    ten       = Column(String(100), nullable=False)
    loai      = Column(String(30), default="xuat")
    mo_ta     = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)


class HoaChat(Base):
    __tablename__ = "hoa_chat"
    id              = Column(Integer, primary_key=True)
    ten             = Column(String(100), nullable=False)
    nhom            = Column(String(50), nullable=True)   # dongtu | chongdong | vattu
    don_vi          = Column(String(20), default="lít")
    ty_trong        = Column(String(30), nullable=True)
    ghi_chu         = Column(Text, nullable=True)
    is_active       = Column(Boolean, default=True)
    thuong_su_dung  = Column(Boolean, default=False)      # hiển thị sẵn trong form SX


class KhachHang(Base):
    __tablename__ = "khach_hang"
    id          = Column(Integer, primary_key=True)
    ma          = Column(String(30), unique=True, nullable=False, index=True)
    ten         = Column(String(150), nullable=False)
    quoc_gia    = Column(String(80), nullable=True)
    nhom        = Column(String(20), default="XK")   # XK | ND | NK
    email       = Column(String(150), nullable=True)
    phone       = Column(String(30), nullable=True)
    dia_chi     = Column(Text, nullable=True)
    is_active   = Column(Boolean, default=True)
    created_at  = Column(DateTime, server_default=func.now())


# ══════════════════════════════════════════════════════════
# HỢP ĐỒNG
# ══════════════════════════════════════════════════════════
class HopDong(Base):
    __tablename__ = "hop_dong"
    id              = Column(Integer, primary_key=True)
    so_hd           = Column(String(60), unique=True, nullable=False, index=True)
    ngay_hd         = Column(DateTime, nullable=True)
    loai            = Column(Enum(LoaiHD), nullable=False)
    khach_hang_id   = Column(Integer, ForeignKey("khach_hang.id"), nullable=True)
    khach_hang_ten  = Column(String(150), nullable=True)   # denormalized
    san_pham_id     = Column(Integer, ForeignKey("san_pham.id"), nullable=True)
    san_pham_ten    = Column(String(100), nullable=True)
    qui_cach_id     = Column(Integer, ForeignKey("qui_cach.id"), nullable=True)
    qui_cach_ma     = Column(String(30), nullable=True)
    so_luong        = Column(Float, default=0)             # tấn
    don_gia_usd     = Column(Float, default=0)
    gia_tri_usd     = Column(Float, default=0)
    don_gia_vnd     = Column(Float, default=0)
    gia_tri_vnd     = Column(Float, default=0)
    tg_giao_tu      = Column(DateTime, nullable=True)
    tg_giao_den     = Column(DateTime, nullable=True)
    pt_giao_hang    = Column(String(50), nullable=True)
    trang_thai      = Column(Enum(TrangThaiHD), default=TrangThaiHD.cho_duyet)
    ghi_chu         = Column(Text, nullable=True)
    created_by      = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at      = Column(DateTime, server_default=func.now())
    updated_at      = Column(DateTime, server_default=func.now(), onupdate=func.now())

    khach_hang  = relationship("KhachHang", lazy="select")
    san_pham    = relationship("SanPham",   lazy="select")


# ══════════════════════════════════════════════════════════
# LỊCH HÀNG (Shipment Schedule)
# ══════════════════════════════════════════════════════════
class LichHang(Base):
    __tablename__ = "lich_hang"
    id              = Column(Integer, primary_key=True)
    loai            = Column(String(10), default="XK")
    hop_dong_id     = Column(Integer, ForeignKey("hop_dong.id"), nullable=True)
    so_hd           = Column(String(60), nullable=True)
    khach_hang_ten  = Column(String(150), nullable=True)
    san_pham_ten    = Column(String(100), nullable=True)
    booking         = Column(String(60), nullable=True)
    sl_ke_hoach     = Column(Float, default=0)
    sl_thuc_xuat    = Column(Float, default=0)
    # SI info
    cat_mang_si     = Column(DateTime, nullable=True)
    cat_mang_cang   = Column(DateTime, nullable=True)
    ngay_tau_chay   = Column(DateTime, nullable=True)
    cang_dich       = Column(String(100), nullable=True)
    thi_truong      = Column(String(80), nullable=True)
    # Xuất hàng
    kho             = Column(String(100), nullable=True)
    so_xe           = Column(String(50), nullable=True)
    cont_seal       = Column(String(80), nullable=True)
    ngay_dong_hang  = Column(DateTime, nullable=True)
    gia_tri_usd     = Column(Float, default=0)
    gia_tri_vnd     = Column(Float, default=0)
    # Thanh toán
    pt_tt           = Column(String(20), default="TT")
    so_to_khai      = Column(String(60), nullable=True)
    so_invoice      = Column(String(60), nullable=True)
    don_gia         = Column(Float, default=0)
    thanh_tien      = Column(Float, default=0)
    tien_coc        = Column(Float, default=0)
    tien_con_lai    = Column(Float, default=0)
    ngan_hang       = Column(String(80), nullable=True)
    so_dhl          = Column(String(60), nullable=True)
    ngay_tien_ve    = Column(DateTime, nullable=True)
    nguoi_ban       = Column(String(100), nullable=True)
    # Complaint
    complaint       = Column(Text, nullable=True)
    trang_thai      = Column(String(20), default="dang")  # dang | hoan
    ghi_chu         = Column(Text, nullable=True)
    created_at      = Column(DateTime, server_default=func.now())
    updated_at      = Column(DateTime, server_default=func.now(), onupdate=func.now())


# ══════════════════════════════════════════════════════════
# PHIẾU CÂN
# ══════════════════════════════════════════════════════════
class PhieuCan(Base):
    __tablename__ = "phieu_can"
    id          = Column(Integer, primary_key=True)
    ma_phieu    = Column(String(60), unique=True, nullable=False, index=True)
    so_xe       = Column(String(30), nullable=False)
    trong_luong = Column(Float, nullable=False)          # kg
    ham_luong   = Column(Float, nullable=False)          # DRC%
    thoi_gian   = Column(DateTime, nullable=False)
    nguon       = Column(Enum(NguonPhieuCan), default=NguonPhieuCan.api)
    trang_thai  = Column(Enum(TrangThaiPhieuCan), default=TrangThaiPhieuCan.cho_duyet)
    ho_id       = Column(Integer, ForeignKey("ho_chua.id"), nullable=True)
    ghi_chu     = Column(Text, nullable=True)
    vu_san_xuat_id  = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh       = Column(Enum(QuyTrinh), nullable=True)
    created_at  = Column(DateTime, server_default=func.now())

    ho_chua = relationship("HoChua", back_populates="phieu_can_list", lazy="select")


# ══════════════════════════════════════════════════════════
# SẢN XUẤT — HỒ CHỨA
# ══════════════════════════════════════════════════════════
class HoChua(Base):
    __tablename__ = "ho_chua"
    id                  = Column(Integer, primary_key=True)
    ma_ho               = Column(String(30), unique=True, nullable=False, index=True)
    ho_so               = Column(Integer, nullable=True)    # số thứ tự hồ vật lý: 1, 2, 3...
    ngay                = Column(DateTime, nullable=False)
    ca                  = Column(String(20), default="Ca 1")
    san_pham_du_kien    = Column(String(100), nullable=True)
    ds_muong            = Column(JSON, default=list)    # ["M01","M02",...]
    ham_luong_do        = Column(Float, nullable=True)  # DRC% đo được
    ph_do               = Column(Float, nullable=True)
    trang_thai          = Column(Enum(TrangThaiHo), default=TrangThaiHo.tiep_nhan)
    ghi_chu             = Column(Text, nullable=True)
    vu_san_xuat_id      = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh           = Column(Enum(QuyTrinh), nullable=True)
    created_by          = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at          = Column(DateTime, server_default=func.now())
    updated_at          = Column(DateTime, server_default=func.now(), onupdate=func.now())

    phieu_can_list  = relationship("PhieuCan", back_populates="ho_chua", lazy="selectin")
    hoa_chat_list   = relationship("HoHoaChat", back_populates="ho_chua", lazy="selectin", cascade="all, delete-orphan")
    thung_ho_list   = relationship("ThungHo", back_populates="ho_chua", lazy="select")


class HoHoaChat(Base):
    __tablename__ = "ho_hoa_chat"
    id          = Column(Integer, primary_key=True)
    ho_id       = Column(Integer, ForeignKey("ho_chua.id", ondelete="CASCADE"), nullable=False)
    ten_hc      = Column(String(100), nullable=False)
    ham_luong   = Column(String(30), nullable=True)
    so_luong    = Column(Float, nullable=True)
    don_vi      = Column(String(20), default="lít")

    ho_chua = relationship("HoChua", back_populates="hoa_chat_list")


# ══════════════════════════════════════════════════════════
# SẢN XUẤT — THÙNG SẤY
# ══════════════════════════════════════════════════════════
class ThungSay(Base):
    __tablename__ = "thung_say"
    id              = Column(Integer, primary_key=True)
    ma_thung        = Column(String(30), unique=True, nullable=False, index=True)
    thung_so        = Column(Integer, nullable=True)        # số thùng vật lý
    san_pham_ten    = Column(String(100), nullable=True)
    lo_sx           = Column(String(30), nullable=True, index=True)
    so_lo           = Column(Integer, nullable=True)        # STT lô
    ma_muong        = Column(JSON, default=list)            # ["M01","M02"]
    thoi_gian_can   = Column(DateTime, nullable=True)       # thời gian cán
    thoi_gian_vao   = Column(DateTime, nullable=True)       # thời gian vào lò
    thoi_gian_ra_lo = Column(DateTime, nullable=True)       # thời gian ra lò
    nhi_do          = Column(Float, nullable=True)          # nhiệt độ đầu đốt 1
    nhi_do_2        = Column(Float, nullable=True)          # nhiệt độ đầu đốt 2
    nhi_do_3        = Column(Float, nullable=True)          # nhiệt độ đầu đốt 3
    ca_sx           = Column(String(20), nullable=True)
    so_nguoi        = Column(Integer, nullable=True)
    vat_tu_phu      = Column(JSON, default=list)            # [{ten,sl,dvt}]
    trang_thai      = Column(Enum(TrangThaiThung), default=TrangThaiThung.dang_xay)
    ghi_chu         = Column(Text, nullable=True)
    vu_san_xuat_id  = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh       = Column(Enum(QuyTrinh), nullable=True)
    created_by      = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at      = Column(DateTime, server_default=func.now())
    updated_at      = Column(DateTime, server_default=func.now(), onupdate=func.now())

    thung_ho_list   = relationship("ThungHo", back_populates="thung_say", lazy="selectin", cascade="all, delete-orphan")
    kien_banh_list  = relationship("KienBanh", back_populates="thung_say", lazy="select")


class ThungHo(Base):
    """Liên kết giữa Thùng sấy và Hồ chứa (nhiều-nhiều, có ghi chú số hộc)"""
    __tablename__ = "thung_ho"
    id          = Column(Integer, primary_key=True)
    thung_id    = Column(Integer, ForeignKey("thung_say.id", ondelete="CASCADE"), nullable=False)
    ho_id       = Column(Integer, ForeignKey("ho_chua.id"), nullable=False)
    so_hoc      = Column(String(50), nullable=True)     # "Hộc 1-18"

    thung_say   = relationship("ThungSay", back_populates="thung_ho_list")
    ho_chua     = relationship("HoChua",   back_populates="thung_ho_list")


# ══════════════════════════════════════════════════════════
# SẢN XUẤT — KIỆN / LÔ THÀNH PHẨM
# ══════════════════════════════════════════════════════════
class LoSanXuat(Base):
    """Lô sản xuất = 2 kiện A + B"""
    __tablename__ = "lo_san_xuat"
    id          = Column(Integer, primary_key=True)
    ma_lo       = Column(String(30), unique=True, nullable=False, index=True)
    so_lo       = Column(Integer, nullable=False)
    san_pham_id = Column(Integer, ForeignKey("san_pham.id"), nullable=True)
    san_pham_ten= Column(String(100), nullable=True)
    ngay_sx     = Column(DateTime, nullable=True)
    trang_thai  = Column(String(30), default="sx")
    ghi_chu     = Column(Text, nullable=True)
    vu_san_xuat_id  = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh       = Column(Enum(QuyTrinh), nullable=True)
    created_at  = Column(DateTime, server_default=func.now())

    san_pham    = relationship("SanPham", lazy="select")
    kien_list   = relationship("KienBanh", back_populates="lo_sx", lazy="selectin")


class KienBanh(Base):
    """1 kiện hàng = 36 bành, thuộc 1 lô (A hoặc B)"""
    __tablename__ = "kien_banh"
    id              = Column(Integer, primary_key=True)
    ma_kien         = Column(String(40), unique=True, nullable=False, index=True)
    lo_id           = Column(Integer, ForeignKey("lo_san_xuat.id"), nullable=False)
    kien_ab         = Column(String(2), nullable=False)     # A | B
    thung_id        = Column(Integer, ForeignKey("thung_say.id"), nullable=True)
    so_banh         = Column(Integer, default=36)
    trong_luong_banh= Column(Float, default=33.33)          # kg/bành
    tong_kg         = Column(Float, default=0)
    vat_tu_dong_goi = Column(JSON, default=list)
    trang_thai      = Column(Enum(TrangThaiKien), default=TrangThaiKien.nhap_kho)
    created_at      = Column(DateTime, server_default=func.now())

    lo_sx       = relationship("LoSanXuat",  back_populates="kien_list")
    thung_say   = relationship("ThungSay",   back_populates="kien_banh_list")


# ══════════════════════════════════════════════════════════
# KHO
# ══════════════════════════════════════════════════════════
class PhieuKho(Base):
    __tablename__ = "phieu_kho"
    id          = Column(Integer, primary_key=True)
    ma_phieu    = Column(String(50), unique=True, nullable=False, index=True)
    loai        = Column(Enum(LoaiKho), nullable=False)
    san_pham    = Column(String(100), nullable=True)
    sl_kg       = Column(Float, default=0)
    hop_dong_id = Column(Integer, ForeignKey("hop_dong.id"), nullable=True)
    so_hd       = Column(String(60), nullable=True)
    ngay        = Column(DateTime, nullable=True)
    ghi_chu     = Column(Text, nullable=True)
    vu_san_xuat_id  = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh       = Column(Enum(QuyTrinh), nullable=True)
    created_by  = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at  = Column(DateTime, server_default=func.now())


# ══════════════════════════════════════════════════════════
# VẬT TƯ THEO CA
# ══════════════════════════════════════════════════════════
class VatTuCa(Base):
    __tablename__ = "vat_tu_ca"
    id              = Column(Integer, primary_key=True)
    ngay            = Column(DateTime, nullable=False)
    ca              = Column(String(20), default="Ca 1")
    vat_tu_ten      = Column(String(100), nullable=False)
    vat_tu_don_vi   = Column(String(20), default="lít")
    so_luong        = Column(Float, nullable=True)
    so_nhan_cong    = Column(Integer, nullable=True)
    vu_san_xuat_id  = Column(Integer, ForeignKey("vu_san_xuat.id"), nullable=True)
    quy_trinh       = Column(Enum(QuyTrinh), nullable=True)
    ghi_chu         = Column(Text, nullable=True)
    created_at      = Column(DateTime, server_default=func.now())


# ══════════════════════════════════════════════════════════
# CÀI ĐẶT HỆ THỐNG
# ══════════════════════════════════════════════════════════
class SystemSetting(Base):
    __tablename__ = "system_settings"
    id      = Column(Integer, primary_key=True)
    key     = Column(String(80), unique=True, nullable=False, index=True)
    value   = Column(JSON, nullable=True)
    mo_ta   = Column(String(200), nullable=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
