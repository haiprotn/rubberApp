"""Seed initial data — runs once on startup if DB is empty."""
from datetime import datetime, timezone
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.core.security import hash_password
from app.models import (
    User, UserRole, SanPham, QuiCach, HoaChat,
    KhachHang, SystemSetting,
)


async def seed_initial_data():
    async with AsyncSessionLocal() as db:
        # Skip if already seeded
        res = await db.execute(select(User).limit(1))
        if res.scalar_one_or_none():
            return

        # ── Users ──────────────────────────────────────
        users = [
            User(ho_ten="Administrator", username="admin",
                 email="admin@hhh.vn", password=hash_password("admin@2026"),
                 role=UserRole.admin, phong_ban="Ban Giám Đốc", is_active=True),
            User(ho_ten="Quản lý Sản Xuất", username="qlsx",
                 email="qlsx@hhh.vn", password=hash_password("qlsx@2026"),
                 role=UserRole.ql_sx, phong_ban="Sản Xuất", is_active=True),
            User(ho_ten="Kinh Doanh", username="kinhdoanh",
                 email="kd@hhh.vn", password=hash_password("kd@2026"),
                 role=UserRole.kd, phong_ban="Kinh Doanh", is_active=True),
            User(ho_ten="Thủ Kho", username="thukho",
                 email="kho@hhh.vn", password=hash_password("kho@2026"),
                 role=UserRole.kho, phong_ban="Kho Vận", is_active=True),
            User(ho_ten="Nhân Viên Cân", username="canxe",
                 email="can@hhh.vn", password=hash_password("can@2026"),
                 role=UserRole.can, phong_ban="Cân Xe", is_active=True),
        ]
        db.add_all(users)

        # ── Sản phẩm ───────────────────────────────────
        san_phams = [
            SanPham(ma="SVR3L",    ten="SVR 3L",     loai="com",   nhom="SVR",   don_vi="kg", mo_ta="Cao su kỹ thuật SVR 3L, chất lượng cao"),
            SanPham(ma="SVR5",     ten="SVR 5",       loai="com",   nhom="SVR",   don_vi="kg", mo_ta="SVR 5"),
            SanPham(ma="SVR10",    ten="SVR 10",      loai="com",   nhom="SVR",   don_vi="kg", mo_ta="Cao su kỹ thuật SVR 10"),
            SanPham(ma="SVRCV40",  ten="SVR CV40",    loai="com",   nhom="CVR",   don_vi="kg", mo_ta="Cao su hằng định nhớt CV40"),
            SanPham(ma="SVRCV50",  ten="SVR CV50",    loai="com",   nhom="CVR",   don_vi="kg", mo_ta="Cao su hằng định nhớt CV50"),
            SanPham(ma="SVRCV60",  ten="SVR CV60",    loai="com",   nhom="CVR",   don_vi="kg", mo_ta="Cao su hằng định nhớt CV60"),
            SanPham(ma="SVR10MIX", ten="SVR 10 MIX",  loai="com",   nhom="MIX",   don_vi="kg", mo_ta="SVR 10 hỗn hợp"),
            SanPham(ma="TSR10",    ten="TSR 10",       loai="com",   nhom="TSR",   don_vi="kg", mo_ta="TSR 10 cốm"),
            SanPham(ma="LTHA",     ten="LATEX HA",     loai="latex", nhom="Latex", don_vi="kg", mo_ta="Latex cao cấp HA"),
            SanPham(ma="CVOFF",    ten="CV OFF",       loai="com",   nhom="CVR",   don_vi="kg", mo_ta="CV Off grade"),
        ]
        db.add_all(san_phams)

        # ── Qui cách ───────────────────────────────────
        qui_cachs = [
            QuiCach(ma="NSW",  ten="NSW",  loai="xuat",    mo_ta="New South Wales standard bale"),
            QuiCach(ma="NWP",  ten="NWP",  loai="xuat",    mo_ta="NWP pallet packaging"),
            QuiCach(ma="TDPP", ten="TDPP", loai="xuat",    mo_ta="TDPP packaging"),
            QuiCach(ma="TSW",  ten="TSW",  loai="xuat",    mo_ta="TSW standard"),
            QuiCach(ma="DPP",  ten="DPP",  loai="xuat",    mo_ta="DPP packaging"),
            QuiCach(ma="TWP",  ten="TWP",  loai="xuat",    mo_ta="TWP packaging"),
            QuiCach(ma="ROI",  ten="ROI",  loai="noidiia", mo_ta="Rời - nội địa"),
            QuiCach(ma="IBC",  ten="IBC",  loai="latex",   mo_ta="IBC tank - Latex"),
        ]
        db.add_all(qui_cachs)

        # ── Hóa chất ───────────────────────────────────
        hoa_chats = [
            HoaChat(ten="NH3 (Ammoniac)",   nhom="chongdong", don_vi="lít", ty_trong="0.9 kg/l",  ghi_chu="Chống đông tụ sớm"),
            HoaChat(ten="Axit Formic",      nhom="dongtu",    don_vi="lít", ty_trong="1.2 kg/l",  ghi_chu="HCOOH 85% - đánh đông"),
            HoaChat(ten="Axit Acetic",      nhom="dongtu",    don_vi="lít", ty_trong="1.05 kg/l", ghi_chu="CH3COOH - đánh đông"),
            HoaChat(ten="Dầu cao su",       nhom="vattu",     don_vi="lít", ty_trong="0.88 kg/l", ghi_chu="Process oil - dùng khi sấy"),
            HoaChat(ten="Dầu thực vật",     nhom="vattu",     don_vi="lít", ty_trong="0.92 kg/l", ghi_chu="Quét khuôn ép bành"),
            HoaChat(ten="Hydroxylamine",    nhom="cv",        don_vi="kg",  ty_trong="",           ghi_chu="Ổn định chỉ số nhớt - sản phẩm CV"),
        ]
        db.add_all(hoa_chats)

        # ── Khách hàng ─────────────────────────────────
        khach_hangs = [
            KhachHang(ma="CORRM",  ten="CORRIE MACCOLL",    quoc_gia="United Kingdom", nhom="XK", email="trade@corriemaccoll.com"),
            KhachHang(ma="GUZM",   ten="GUZMAN",             quoc_gia="Spain",          nhom="XK", email="buy@guzman.es"),
            KhachHang(ma="JINYU",  ten="JINYU",              quoc_gia="China",          nhom="XK"),
            KhachHang(ma="ERDAL",  ten="ERDAL DERICILIK",    quoc_gia="Turkey",         nhom="XK"),
            KhachHang(ma="BASK",   ten="BASKENT GRUP SA",    quoc_gia="Turkey",         nhom="XK"),
            KhachHang(ma="BIOP",   ten="BIO PLUS",           quoc_gia="Việt Nam",       nhom="ND", email="info@bioplus.vn"),
            KhachHang(ma="DELTA",  ten="DELTA",              quoc_gia="Việt Nam",       nhom="ND"),
            KhachHang(ma="HTONG",  ten="HỒNG TƯỜNG",         quoc_gia="Việt Nam",       nhom="ND"),
            KhachHang(ma="TLOC",   ten="CTY THÀNH LỘC",      quoc_gia="Việt Nam",       nhom="ND"),
            KhachHang(ma="R1",     ten="R1",                  quoc_gia="Singapore",      nhom="NK"),
            KhachHang(ma="CNKU",   ten="CNKU",               quoc_gia="China",          nhom="NK"),
        ]
        db.add_all(khach_hangs)

        # ── System settings ────────────────────────────
        settings_data = [
            SystemSetting(key="cong_ty_ten",       value="Công ty TNHH HHH Cao Su",        mo_ta="Tên công ty"),
            SystemSetting(key="cong_ty_dia_chi",   value="Tây Ninh, Việt Nam",              mo_ta="Địa chỉ"),
            SystemSetting(key="cong_ty_sdt",       value="0918 123 456",                    mo_ta="Điện thoại"),
            SystemSetting(key="cong_ty_email",     value="info@hhh.vn",                     mo_ta="Email"),
            SystemSetting(key="vu_sx_hien_tai",    value="2025-2026",                       mo_ta="Vụ sản xuất hiện tại"),
            SystemSetting(key="vu_sx_bat_dau",     value="2025-11-01",                      mo_ta="Ngày bắt đầu vụ"),
            SystemSetting(key="vu_sx_ket_thuc",    value="2026-06-30",                      mo_ta="Ngày kết thúc vụ"),
            SystemSetting(key="so_muong",          value=36,                                mo_ta="Tổng số mương"),
            SystemSetting(key="so_ho",             value=12,                                mo_ta="Số hồ chứa"),
            SystemSetting(key="so_thung",          value=20,                                mo_ta="Số thùng sấy"),
            SystemSetting(key="so_banh_per_kien",  value=36,                                mo_ta="Số bành / kiện"),
            SystemSetting(key="trong_luong_banh",  value=33.33,                             mo_ta="Trọng lượng chuẩn / bành (kg)"),
            SystemSetting(key="phieu_can_api_url", value="http://192.168.1.100:8080/api/phieucan", mo_ta="URL API cân xe"),
            SystemSetting(key="phieu_can_api_key", value="",                                mo_ta="API Key cân xe"),
            SystemSetting(key="phieu_can_auto_sync", value=True,                            mo_ta="Tự động đồng bộ phiếu cân"),
            SystemSetting(key="phieu_can_interval",  value=5,                               mo_ta="Chu kỳ đồng bộ (phút)"),
        ]
        db.add_all(settings_data)

        await db.commit()
        print("✅ Seed data created successfully")
