"""
Seed script — dữ liệu demo HHH Rubber
Chạy: docker exec hhh_backend python seed_demo.py
"""
import sys, os
sys.path.insert(0, "/app")

from datetime import datetime, timedelta
from passlib.context import CryptContext
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://hhh_user:hhh_pass@postgres:5432/hhh_rubber"
)
# Chuyển asyncpg → psycopg2 để dùng sync engine
DATABASE_URL = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")
engine  = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
db      = Session()
pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

from app.models.all_models import (
    User, SanPham, QuiCach, HoaChat, KhachHang,
    HopDong, LichHang, PhieuCan, PhieuKho,
    HoChua, HoHoaChat, ThungSay, ThungHo, LoSanXuat, KienBanh,
    SystemSetting,
    UserRole, LoaiHD, TrangThaiHD, TrangThaiHo, TrangThaiThung,
    TrangThaiKien, TrangThaiPhieuCan, NguonPhieuCan, LoaiKho,
)

def hp(p): return pwd_ctx.hash(p)
def dt(s): return datetime.strptime(s, "%Y-%m-%d")
def dtm(s): return datetime.strptime(s, "%Y-%m-%d %H:%M")

print("🌱 Bắt đầu seed dữ liệu demo...")
print("  🗑  Xóa dữ liệu cũ...")
# Xóa theo thứ tự để tránh vi phạm FK
for tbl in [KienBanh, LoSanXuat, ThungHo, ThungSay,
            HoHoaChat, PhieuCan, HoChua,
            PhieuKho, LichHang, HopDong,
            KhachHang, HoaChat, QuiCach, SanPham,
            SystemSetting, User]:
    db.query(tbl).delete()
db.commit()
print("  ✓ Đã xóa xong")

# ── USERS ──────────────────────────────────────────────────
if not db.query(User).first():
    db.add_all([
        User(ho_ten="Nguyễn Văn Admin",  username="admin",    email="admin@hhhrubber.vn",  password=hp("admin123"), role=UserRole.admin,  phong_ban="Ban Giám Đốc"),
        User(ho_ten="Trần Thị Lan",      username="ql_sx",    email="lan@hhhrubber.vn",    password=hp("111111"),   role=UserRole.ql_sx,  phong_ban="Sản Xuất"),
        User(ho_ten="Lê Minh Tuấn",      username="kinhdoanh",email="tuan@hhhrubber.vn",   password=hp("111111"),   role=UserRole.kd,     phong_ban="Kinh Doanh"),
        User(ho_ten="Phạm Thị Hoa",      username="thukho",   email="hoa@hhhrubber.vn",    password=hp("111111"),   role=UserRole.kho,    phong_ban="Kho"),
        User(ho_ten="Võ Văn Cân",        username="nv_can",   email="can@hhhrubber.vn",    password=hp("111111"),   role=UserRole.can,    phong_ban="Cân Xe"),
    ])
    db.commit()
    print("  ✓ Users (5)  →  admin/admin123  |  các tài khoản khác: 111111")

# ── SẢN PHẨM ───────────────────────────────────────────────
if not db.query(SanPham).first():
    db.add_all([
        SanPham(ma="SVR3L",   ten="Cao su SVR 3L",      loai="com",   nhom="SVR",   don_vi="kg",  mo_ta="Mủ cốm chất lượng cao, DRC≥97%"),
        SanPham(ma="SVR10",   ten="Cao su SVR 10",       loai="com",   nhom="SVR",   don_vi="kg",  mo_ta="Mủ cốm tiêu chuẩn kỹ thuật"),
        SanPham(ma="SVR20",   ten="Cao su SVR 20",       loai="com",   nhom="SVR",   don_vi="kg",  mo_ta="Mủ cốm xuất khẩu SVR 20"),
        SanPham(ma="SVRCV50", ten="Cao su SVR CV-50",    loai="com",   nhom="CVR",   don_vi="kg",  mo_ta="Cao su ly tâm độ nhớt 50"),
        SanPham(ma="SVRCV60", ten="Cao su SVR CV-60",    loai="com",   nhom="CVR",   don_vi="kg",  mo_ta="Cao su ly tâm độ nhớt 60"),
        SanPham(ma="LATEX60", ten="Latex cô đặc HA 60%", loai="latex", nhom="Latex", don_vi="kg",  mo_ta="Latex hàm lượng 60% DRC"),
        SanPham(ma="LATEX_T", ten="Latex tươi",          loai="latex", nhom="Latex", don_vi="lít", mo_ta="Nguyên liệu latex tươi từ vườn cây"),
    ])
    db.commit()
    print("  ✓ Sản phẩm (7)")

# ── QUI CÁCH ───────────────────────────────────────────────
if not db.query(QuiCach).first():
    db.add_all([
        QuiCach(ma="QC-3L-XK",  ten="SVR 3L Xuất khẩu 35kg/bành",  loai="xuat",    mo_ta="Đóng gói polyethylene, 36 bành/kiện, 1.260 kg/kiện"),
        QuiCach(ma="QC-10-XK",  ten="SVR 10 Xuất khẩu 35kg/bành",  loai="xuat",    mo_ta="Tiêu chuẩn xuất khẩu châu Âu"),
        QuiCach(ma="QC-20-ND",  ten="SVR 20 Nội địa 25kg/bành",    loai="noidiia", mo_ta="Đóng gói PE, 36 bành/kiện"),
        QuiCach(ma="QC-CV50-XK",ten="CV-50 Xuất khẩu 35kg/bành",  loai="xuat",    mo_ta="Chuẩn ISO 2000:2017"),
        QuiCach(ma="QC-LT-IBC", ten="Latex 60% - Thùng IBC 1000L", loai="latex",   mo_ta="Bồn IBC 1.000 lít, trọng lượng ~1.100 kg"),
    ])
    db.commit()
    print("  ✓ Qui cách (5)")

# ── HÓA CHẤT ───────────────────────────────────────────────
if not db.query(HoaChat).first():
    db.add_all([
        HoaChat(ten="Axit Formic 85%",  nhom="dongtu",    don_vi="lít", ty_trong="1.18", ghi_chu="Chất đông tụ mủ tự nhiên"),
        HoaChat(ten="Axit Axetic 98%",  nhom="dongtu",    don_vi="lít", ty_trong="1.05", ghi_chu="Đông tụ latex"),
        HoaChat(ten="Natri Sulphite",   nhom="chongdong", don_vi="kg",  ty_trong="2.63", ghi_chu="Chống oxy hóa mủ"),
        HoaChat(ten="Hydroxylamine",    nhom="cv",        don_vi="kg",  ty_trong="1.00", ghi_chu="Duy trì độ nhớt CV"),
        HoaChat(ten="Ammonia 25%",      nhom="chongdong", don_vi="lít", ty_trong="0.91", ghi_chu="Bảo quản latex tươi"),
        HoaChat(ten="Dầu nhớt máy",     nhom="vattu",     don_vi="lít", ty_trong="0.87", ghi_chu="Bôi trơn thiết bị cán"),
        HoaChat(ten="Than đốt lò",      nhom="vattu",     don_vi="kg",  ty_trong="1.30", ghi_chu="Nhiên liệu thùng sấy"),
    ])
    db.commit()
    print("  ✓ Hóa chất (7)")

# ── KHÁCH HÀNG ─────────────────────────────────────────────
if not db.query(KhachHang).first():
    db.add_all([
        KhachHang(ma="KH-001", ten="Bridgestone Singapore Pte. Ltd",  quoc_gia="Singapore", nhom="XK", email="buy@bridgestone.sg",      phone="+65-6123-4567",  dia_chi="30 Tuas Road, Singapore 638455"),
        KhachHang(ma="KH-002", ten="Sumitomo Rubber Industries",       quoc_gia="Nhật Bản",  nhom="XK", email="trading@sri.co.jp",        phone="+81-78-265-3000", dia_chi="3-6-9 Wakinohama-cho, Kobe"),
        KhachHang(ma="KH-003", ten="Continental AG",                   quoc_gia="Đức",       nhom="XK", email="rubber@continental.de",    phone="+49-511-938-01",  dia_chi="Vahrenwalder Str. 9, Hannover"),
        KhachHang(ma="KH-004", ten="Halcyon Agri Corp",                quoc_gia="Singapore", nhom="XK", email="ops@halcyonagri.com",      phone="+65-6220-6074",  dia_chi="16 Collyer Quay, Singapore"),
        KhachHang(ma="KH-005", ten="Tập đoàn Cao su VN (VRG)",         quoc_gia="Việt Nam",  nhom="ND", email="ktcs@vrg.vn",              phone="028-3829-5001",  dia_chi="236 Nam Kỳ Khởi Nghĩa, Q3, TP.HCM"),
        KhachHang(ma="KH-006", ten="Casumina (Cao su Miền Nam)",        quoc_gia="Việt Nam",  nhom="ND", email="kd@casumina.com.vn",       phone="0274-3860-027",  dia_chi="KCN Sóng Thần 2, Bình Dương"),
        KhachHang(ma="KH-007", ten="Covestro Deutschland AG",           quoc_gia="Đức",       nhom="XK", email="rawmaterial@covestro.com", phone="+49-214-6009-0", dia_chi="51365 Leverkusen, Germany"),
    ])
    db.commit()
    print("  ✓ Khách hàng (7)")

# ── HỢP ĐỒNG ───────────────────────────────────────────────
if not db.query(HopDong).first():
    sp3l = db.query(SanPham).filter_by(ma="SVR3L").first()
    sp10 = db.query(SanPham).filter_by(ma="SVR10").first()
    sp20 = db.query(SanPham).filter_by(ma="SVR20").first()
    spcv = db.query(SanPham).filter_by(ma="SVRCV50").first()
    kh1  = db.query(KhachHang).filter_by(ma="KH-001").first()
    kh2  = db.query(KhachHang).filter_by(ma="KH-002").first()
    kh3  = db.query(KhachHang).filter_by(ma="KH-003").first()
    kh4  = db.query(KhachHang).filter_by(ma="KH-004").first()
    kh5  = db.query(KhachHang).filter_by(ma="KH-005").first()
    qc1  = db.query(QuiCach).filter_by(ma="QC-3L-XK").first()
    qc2  = db.query(QuiCach).filter_by(ma="QC-10-XK").first()
    qc3  = db.query(QuiCach).filter_by(ma="QC-20-ND").first()

    db.add_all([
        HopDong(so_hd="HD-2025-001", ngay_hd=dt("2025-01-10"), loai=LoaiHD.XK,
                khach_hang_id=kh1.id, khach_hang_ten=kh1.ten,
                san_pham_id=sp3l.id,  san_pham_ten=sp3l.ten,
                qui_cach_id=qc1.id,   qui_cach_ma=qc1.ma,
                so_luong=200, don_gia_usd=1620, gia_tri_usd=324000,
                tg_giao_tu=dt("2025-03-01"), tg_giao_den=dt("2025-05-30"),
                pt_giao_hang="FOB Cát Lái", trang_thai=TrangThaiHD.hoan_thanh,
                ghi_chu="Hợp đồng quý 1/2025 với Bridgestone"),

        HopDong(so_hd="HD-2025-002", ngay_hd=dt("2025-02-15"), loai=LoaiHD.XK,
                khach_hang_id=kh2.id, khach_hang_ten=kh2.ten,
                san_pham_id=sp10.id,  san_pham_ten=sp10.ten,
                qui_cach_id=qc2.id,   qui_cach_ma=qc2.ma,
                so_luong=150, don_gia_usd=1580, gia_tri_usd=237000,
                tg_giao_tu=dt("2025-04-01"), tg_giao_den=dt("2025-06-30"),
                pt_giao_hang="CIF Osaka", trang_thai=TrangThaiHD.hoan_thanh,
                ghi_chu="Hợp đồng Sumitomo Q2"),

        HopDong(so_hd="HD-2025-003", ngay_hd=dt("2025-03-20"), loai=LoaiHD.XK,
                khach_hang_id=kh3.id, khach_hang_ten=kh3.ten,
                san_pham_id=sp3l.id,  san_pham_ten=sp3l.ten,
                qui_cach_id=qc1.id,   qui_cach_ma=qc1.ma,
                so_luong=300, don_gia_usd=1650, gia_tri_usd=495000,
                tg_giao_tu=dt("2025-06-01"), tg_giao_den=dt("2025-09-30"),
                pt_giao_hang="FOB Cát Lái", trang_thai=TrangThaiHD.dang_sx,
                ghi_chu="Continental – hợp đồng 6 tháng cuối năm 2025"),

        HopDong(so_hd="HD-2025-004", ngay_hd=dt("2025-04-05"), loai=LoaiHD.ND_BAN,
                khach_hang_id=kh5.id, khach_hang_ten=kh5.ten,
                san_pham_id=sp20.id,  san_pham_ten=sp20.ten,
                qui_cach_id=qc3.id,   qui_cach_ma=qc3.ma,
                so_luong=100, don_gia_vnd=42_000_000, gia_tri_vnd=4_200_000_000,
                tg_giao_tu=dt("2025-05-01"), tg_giao_den=dt("2025-07-31"),
                pt_giao_hang="DAP Kho VRG", trang_thai=TrangThaiHD.dang_sx,
                ghi_chu="Nội địa – VRG quý 2+3"),

        HopDong(so_hd="HD-2025-005", ngay_hd=dt("2025-08-10"), loai=LoaiHD.XK,
                khach_hang_id=kh4.id, khach_hang_ten=kh4.ten,
                san_pham_id=spcv.id,  san_pham_ten=spcv.ten,
                qui_cach_ma="QC-CV50-XK",
                so_luong=80, don_gia_usd=1700, gia_tri_usd=136000,
                tg_giao_tu=dt("2025-10-01"), tg_giao_den=dt("2025-12-31"),
                pt_giao_hang="FOB Cát Lái", trang_thai=TrangThaiHD.cho_duyet,
                ghi_chu="Halcyon – CV-50 cuối năm"),
    ])
    db.commit()
    print("  ✓ Hợp đồng (5)")

# ── LỊCH HÀNG ──────────────────────────────────────────────
if not db.query(LichHang).first():
    hd1 = db.query(HopDong).filter_by(so_hd="HD-2025-001").first()
    hd2 = db.query(HopDong).filter_by(so_hd="HD-2025-002").first()
    hd3 = db.query(HopDong).filter_by(so_hd="HD-2025-003").first()
    kh1 = db.query(KhachHang).filter_by(ma="KH-001").first()
    kh2 = db.query(KhachHang).filter_by(ma="KH-002").first()
    kh3 = db.query(KhachHang).filter_by(ma="KH-003").first()

    db.add_all([
        LichHang(loai="XK", hop_dong_id=hd1.id, so_hd="HD-2025-001",
                 khach_hang_ten=kh1.ten, san_pham_ten="SVR 3L",
                 booking="BKG-0125-001", sl_ke_hoach=100, sl_thuc_xuat=100,
                 cat_mang_si=dt("2025-03-15"), ngay_tau_chay=dt("2025-03-20"),
                 cang_dich="Port of Singapore", thi_truong="Singapore",
                 kho="Kho A", cont_seal="MSKU1234567 / SL88881",
                 ngay_dong_hang=dt("2025-03-18"), gia_tri_usd=162000,
                 pt_tt="TT", so_invoice="INV-2025-001", don_gia=1620,
                 thanh_tien=162000, tien_coc=32400, tien_con_lai=0,
                 ngan_hang="Vietcombank CN Bình Phước",
                 trang_thai="hoan", ghi_chu="Lô 1 hoàn tất, đã nhận tiền"),

        LichHang(loai="XK", hop_dong_id=hd1.id, so_hd="HD-2025-001",
                 khach_hang_ten=kh1.ten, san_pham_ten="SVR 3L",
                 booking="BKG-0125-002", sl_ke_hoach=100, sl_thuc_xuat=100,
                 cat_mang_si=dt("2025-05-01"), ngay_tau_chay=dt("2025-05-08"),
                 cang_dich="Port of Singapore", thi_truong="Singapore",
                 kho="Kho A", ngay_dong_hang=dt("2025-05-06"),
                 gia_tri_usd=162000, pt_tt="TT", so_invoice="INV-2025-002",
                 don_gia=1620, thanh_tien=162000, tien_coc=32400, tien_con_lai=0,
                 trang_thai="hoan", ghi_chu="Lô 2 hoàn tất"),

        LichHang(loai="XK", hop_dong_id=hd2.id, so_hd="HD-2025-002",
                 khach_hang_ten=kh2.ten, san_pham_ten="SVR 10",
                 booking="BKG-0225-001", sl_ke_hoach=150, sl_thuc_xuat=0,
                 cat_mang_si=dt("2025-06-20"), ngay_tau_chay=dt("2025-07-01"),
                 cang_dich="Port of Osaka", thi_truong="Nhật Bản",
                 kho="Kho B", gia_tri_usd=237000, pt_tt="LC",
                 so_invoice="INV-2025-003", don_gia=1580, thanh_tien=237000,
                 trang_thai="hoan", ghi_chu="Hoàn tất"),

        LichHang(loai="XK", hop_dong_id=hd3.id, so_hd="HD-2025-003",
                 khach_hang_ten=kh3.ten, san_pham_ten="SVR 3L",
                 booking="BKG-0325-001", sl_ke_hoach=150, sl_thuc_xuat=0,
                 cat_mang_si=dt("2025-09-10"), ngay_tau_chay=dt("2025-09-20"),
                 cang_dich="Hamburg", thi_truong="Đức",
                 kho="Kho A", gia_tri_usd=247500, pt_tt="TT",
                 so_invoice="INV-2025-004", don_gia=1650, thanh_tien=247500,
                 trang_thai="dang", ghi_chu="Chờ sản xuất đủ hàng"),

        LichHang(loai="XK", hop_dong_id=hd3.id, so_hd="HD-2025-003",
                 khach_hang_ten=kh3.ten, san_pham_ten="SVR 3L",
                 booking="BKG-0325-002", sl_ke_hoach=150, sl_thuc_xuat=0,
                 cat_mang_si=dt("2025-11-01"), ngay_tau_chay=dt("2025-11-10"),
                 cang_dich="Hamburg", thi_truong="Đức",
                 kho="Kho A", gia_tri_usd=247500, pt_tt="TT",
                 so_invoice="INV-2025-005", don_gia=1650, thanh_tien=247500,
                 trang_thai="dang", ghi_chu="Lô 2 Continental"),
    ])
    db.commit()
    print("  ✓ Lịch hàng (5)")

# ── PHIẾU CÂN ──────────────────────────────────────────────
if not db.query(PhieuCan).first():
    base = datetime(2025, 10, 1, 7, 0)
    rows = [
        ("PC-251001-001","51A-12345",24500,38.2), ("PC-251001-002","51B-67890",18300,37.8),
        ("PC-251001-003","60A-11111",21000,39.1), ("PC-251002-001","51A-22222",25600,38.5),
        ("PC-251002-002","79A-33333",19800,37.5), ("PC-251002-003","51C-44444",23100,38.9),
        ("PC-251003-001","51A-55555",22400,38.7), ("PC-251003-002","60B-66666",20100,37.2),
        ("PC-251003-003","51B-77777",24800,39.4), ("PC-251004-001","51A-88888",26000,38.0),
        ("PC-251004-002","79B-99999",17500,37.6), ("PC-251004-003","60A-00001",23500,39.2),
        ("PC-251005-001","51A-00002",21800,38.3), ("PC-251005-002","51B-00003",20500,38.8),
        ("PC-251005-003","60C-00004",24200,39.0),
    ]
    for i, (ma, so_xe, tl, hl) in enumerate(rows):
        ngay = base + timedelta(days=i//3, hours=(i%3)*3)
        db.add(PhieuCan(
            ma_phieu=ma, so_xe=so_xe, trong_luong=tl, ham_luong=hl,
            thoi_gian=ngay, nguon=NguonPhieuCan.api,
            trang_thai=TrangThaiPhieuCan.da_gan if i<12 else TrangThaiPhieuCan.cho_duyet,
            ghi_chu=f"Từ cân xe ngày {ngay.strftime('%d/%m/%Y')}"
        ))
    db.commit()
    print("  ✓ Phiếu cân (15)")

# ── HỒ CHỨA ────────────────────────────────────────────────
if not db.query(HoChua).first():
    admin = db.query(User).filter_by(username="admin").first()
    phieus = db.query(PhieuCan).all()

    ho_rows = [
        ("H01-251001","2025-10-01","Ca 1","SVR 3L", ["M01","M02","M03","M04"],38.2,5.8,TrangThaiHo.da_xu_ly),
        ("H02-251001","2025-10-01","Ca 2","SVR 10", ["M05","M06","M07"],      37.8,5.9,TrangThaiHo.da_xu_ly),
        ("H03-251002","2025-10-02","Ca 1","SVR 3L", ["M08","M09","M10","M11"],38.5,5.7,TrangThaiHo.da_xu_ly),
        ("H04-251002","2025-10-02","Ca 2","SVR 3L", ["M12","M13","M14"],      39.1,5.8,TrangThaiHo.da_xu_ly),
        ("H05-251003","2025-10-03","Ca 1","SVR 20", ["M15","M16","M17","M18"],38.7,5.9,TrangThaiHo.da_xu_ly),
        ("H06-251003","2025-10-03","Ca 2","SVR 3L", ["M19","M20","M21"],      37.5,5.8,TrangThaiHo.dang_xu_ly),
        ("H07-251004","2025-10-04","Ca 1","SVR 3L", ["M01","M02","M03","M04"],38.9,5.7,TrangThaiHo.dang_xu_ly),
        ("H08-251004","2025-10-04","Ca 2","SVR 10", ["M05","M06","M07"],      39.2,5.8,TrangThaiHo.tiep_nhan),
    ]
    hos = []
    for (ma, ngay, ca, sp, muong, hl, ph, tt) in ho_rows:
        ho = HoChua(ma_ho=ma, ngay=dt(ngay), ca=ca, san_pham_du_kien=sp,
                    ds_muong=muong, ham_luong_do=hl, ph_do=ph,
                    trang_thai=tt, created_by=admin.id)
        db.add(ho)
        hos.append(ho)
    db.flush()

    # Hóa chất mỗi hồ
    for ho in hos:
        db.add(HoHoaChat(ho_id=ho.id, ten_hc="Axit Formic 85%", ham_luong="0.5%",  so_luong=8.5,  don_vi="lít"))
        db.add(HoHoaChat(ho_id=ho.id, ten_hc="Natri Sulphite",   ham_luong="0.02%", so_luong=2.0,  don_vi="kg"))

    # Gán phiếu cân vào hồ
    for i, pc in enumerate(phieus[:len(hos)*2]):
        pc.ho_id = hos[i//2].id
        pc.trang_thai = TrangThaiPhieuCan.da_gan

    db.commit()
    print("  ✓ Hồ chứa (8)")

# ── THÙNG SẤY ──────────────────────────────────────────────
if not db.query(ThungSay).first():
    admin = db.query(User).filter_by(username="admin").first()
    hos   = db.query(HoChua).all()

    thung_rows = [
        ("TS-251003-01","SVR 3L","LO-2510-001",1,["M01","M02","M03","M04"],"2025-10-03 06:00","2025-10-04 14:00",95,"Ca 1",4),
        ("TS-251003-02","SVR 10","LO-2510-002",2,["M05","M06","M07"],      "2025-10-03 14:00","2025-10-04 22:00",93,"Ca 2",3),
        ("TS-251004-01","SVR 3L","LO-2510-003",3,["M08","M09","M10","M11"],"2025-10-04 06:00","2025-10-05 14:00",95,"Ca 1",4),
        ("TS-251004-02","SVR 3L","LO-2510-004",4,["M12","M13","M14"],      "2025-10-04 14:00","2025-10-05 22:00",94,"Ca 2",3),
        ("TS-251005-01","SVR 20","LO-2510-005",5,["M15","M16","M17","M18"],"2025-10-05 06:00",None,              92,"Ca 1",4),
        ("TS-251005-02","SVR 3L","LO-2510-006",6,["M19","M20","M21"],      "2025-10-05 14:00",None,              93,"Ca 2",3),
    ]
    thungs = []
    for (ma, sp, lo, slo, muong, tg_vao, tg_ra, nhiet, ca, nguoi) in thung_rows:
        tt = TrangThaiThung.ra_lo if tg_ra else TrangThaiThung.dang_xay
        thung = ThungSay(
            ma_thung=ma, san_pham_ten=sp, lo_sx=lo, so_lo=slo,
            ma_muong=muong,
            thoi_gian_vao=dtm(tg_vao),
            thoi_gian_ra_lo=dtm(tg_ra) if tg_ra else None,
            nhi_do=nhiet, ca_sx=ca, so_nguoi=nguoi,
            vat_tu_phu=[{"ten":"Than đốt lò","sl":120,"dvt":"kg"},{"ten":"Dầu nhớt","sl":2,"dvt":"lít"}],
            trang_thai=tt, created_by=admin.id,
        )
        db.add(thung)
        thungs.append(thung)
    db.flush()

    for i, thung in enumerate(thungs):
        if i < len(hos):
            hoc = 18 if len(thung.ma_muong) >= 4 else 12
            db.add(ThungHo(thung_id=thung.id, ho_id=hos[i].id, so_hoc=f"Hộc 1-{hoc}"))

    db.commit()
    print("  ✓ Thùng sấy (6)")

# ── LÔ + KIỆN ──────────────────────────────────────────────
if not db.query(LoSanXuat).first():
    sp3l   = db.query(SanPham).filter_by(ma="SVR3L").first()
    sp10   = db.query(SanPham).filter_by(ma="SVR10").first()
    sp20   = db.query(SanPham).filter_by(ma="SVR20").first()
    thungs = db.query(ThungSay).all()

    lo_rows = [
        ("LO-2510-001",1,sp3l,"2025-10-04"),
        ("LO-2510-002",2,sp10,"2025-10-04"),
        ("LO-2510-003",3,sp3l,"2025-10-05"),
        ("LO-2510-004",4,sp3l,"2025-10-05"),
        ("LO-2510-005",5,sp20,"2025-10-06"),
    ]
    los = []
    for (ma, slo, sp, ngay) in lo_rows:
        lo = LoSanXuat(ma_lo=ma, so_lo=slo,
                       san_pham_id=sp.id, san_pham_ten=sp.ten,
                       ngay_sx=dt(ngay), trang_thai="nhapkho")
        db.add(lo)
        los.append(lo)
    db.flush()

    for i, lo in enumerate(los):
        thung = thungs[i % len(thungs)]
        for ab in ("A","B"):
            db.add(KienBanh(
                ma_kien=f"{lo.ma_lo}-{ab}",
                lo_id=lo.id, kien_ab=ab, thung_id=thung.id,
                so_banh=36, trong_luong_banh=33.33, tong_kg=1199.88,
                vat_tu_dong_goi=[{"ten":"PE co dãn","sl":1,"dvt":"cuộn"},{"ten":"Đai nhựa","sl":6,"dvt":"sợi"}],
                trang_thai=TrangThaiKien.nhap_kho,
            ))
    db.commit()
    print("  ✓ Lô sản xuất (5) + Kiện bánh (10)")

# ── PHIẾU KHO ──────────────────────────────────────────────
if not db.query(PhieuKho).first():
    admin = db.query(User).filter_by(username="admin").first()
    hd1   = db.query(HopDong).filter_by(so_hd="HD-2025-001").first()
    hd2   = db.query(HopDong).filter_by(so_hd="HD-2025-002").first()
    hd3   = db.query(HopDong).filter_by(so_hd="HD-2025-003").first()

    db.add_all([
        PhieuKho(ma_phieu="PK-N-251004-01", loai=LoaiKho.nhap, san_pham="SVR 3L", sl_kg=119988.0, ngay=dt("2025-10-04"), ghi_chu="Nhập từ lô LO-2510-001",   created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251004-02", loai=LoaiKho.nhap, san_pham="SVR 10", sl_kg=119988.0, ngay=dt("2025-10-04"), ghi_chu="Nhập từ lô LO-2510-002",   created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251005-01", loai=LoaiKho.nhap, san_pham="SVR 3L", sl_kg=239976.0, ngay=dt("2025-10-05"), ghi_chu="Nhập lô LO-2510-003+004",   created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251006-01", loai=LoaiKho.nhap, san_pham="SVR 20", sl_kg=119988.0, ngay=dt("2025-10-06"), ghi_chu="Nhập từ lô LO-2510-005",   created_by=admin.id),
        PhieuKho(ma_phieu="PK-X-251006-01", loai=LoaiKho.xuat, san_pham="SVR 3L", sl_kg=100000,   ngay=dt("2025-10-06"), hop_dong_id=hd1.id, so_hd="HD-2025-001", ghi_chu="Xuất Bridgestone lô 1", created_by=admin.id),
        PhieuKho(ma_phieu="PK-X-251020-01", loai=LoaiKho.xuat, san_pham="SVR 3L", sl_kg=100000,   ngay=dt("2025-10-20"), hop_dong_id=hd1.id, so_hd="HD-2025-001", ghi_chu="Xuất Bridgestone lô 2", created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251105-01", loai=LoaiKho.nhap, san_pham="SVR 3L", sl_kg=120000,   ngay=dt("2025-11-05"), ghi_chu="Nhập tháng 11/2025",        created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251110-01", loai=LoaiKho.nhap, san_pham="SVR 10", sl_kg=60000,    ngay=dt("2025-11-10"), ghi_chu="Nhập SVR10 tháng 11",       created_by=admin.id),
        PhieuKho(ma_phieu="PK-X-251125-01", loai=LoaiKho.xuat, san_pham="SVR 10", sl_kg=150000,   ngay=dt("2025-11-25"), hop_dong_id=hd2.id, so_hd="HD-2025-002", ghi_chu="Xuất Sumitomo",          created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-251201-01", loai=LoaiKho.nhap, san_pham="SVR 3L", sl_kg=200000,   ngay=dt("2025-12-01"), ghi_chu="Nhập Q4/2025",              created_by=admin.id),
        PhieuKho(ma_phieu="PK-X-251215-01", loai=LoaiKho.xuat, san_pham="SVR 3L", sl_kg=150000,   ngay=dt("2025-12-15"), hop_dong_id=hd3.id, so_hd="HD-2025-003", ghi_chu="Xuất Continental lô 1",  created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-260101-01", loai=LoaiKho.nhap, san_pham="SVR 3L", sl_kg=180000,   ngay=dt("2026-01-15"), ghi_chu="Nhập tháng 1/2026",         created_by=admin.id),
        PhieuKho(ma_phieu="PK-N-260201-01", loai=LoaiKho.nhap, san_pham="SVR 10", sl_kg=90000,    ngay=dt("2026-02-10"), ghi_chu="Nhập tháng 2/2026",         created_by=admin.id),
        PhieuKho(ma_phieu="PK-X-260301-01", loai=LoaiKho.xuat, san_pham="SVR 3L", sl_kg=150000,   ngay=dt("2026-03-01"), hop_dong_id=hd3.id, so_hd="HD-2025-003", ghi_chu="Xuất Continental lô 2",  created_by=admin.id),
    ])
    db.commit()
    print("  ✓ Phiếu kho (14: nhập + xuất)")

# ── CÀI ĐẶT HỆ THỐNG ───────────────────────────────────────
if not db.query(SystemSetting).first():
    db.add_all([
        SystemSetting(key="cong_ty_ten",        value="Công ty TNHH Chế Biến Cao Su HHH",     mo_ta="Tên công ty"),
        SystemSetting(key="cong_ty_dia_chi",     value="KCN Chơn Thành, Bình Phước, Việt Nam", mo_ta="Địa chỉ"),
        SystemSetting(key="cong_ty_sdt",         value="0274.3860.999",                         mo_ta="Điện thoại"),
        SystemSetting(key="cong_ty_email",       value="info@hhhrubber.vn",                     mo_ta="Email"),
        SystemSetting(key="vu_sx_hien_tai",      value="2025-2026",                             mo_ta="Vụ sản xuất hiện tại"),
        SystemSetting(key="vu_sx_bat_dau",       value="2025-10-01",                            mo_ta="Ngày bắt đầu vụ"),
        SystemSetting(key="vu_sx_ket_thuc",      value="2026-06-30",                            mo_ta="Ngày kết thúc vụ"),
        SystemSetting(key="so_muong",            value="36",                                    mo_ta="Số mương tiếp nhận"),
        SystemSetting(key="so_ho",               value="24",                                    mo_ta="Số hồ chứa"),
        SystemSetting(key="so_thung",            value="12",                                    mo_ta="Số thùng sấy"),
        SystemSetting(key="so_banh_per_kien",    value="36",                                    mo_ta="Số bành/kiện"),
        SystemSetting(key="trong_luong_banh",    value="33.33",                                 mo_ta="Trọng lượng/bành (kg)"),
        SystemSetting(key="phieu_can_api_url",   value="http://10.0.0.50:8080/api/weighing",    mo_ta="URL cân xe"),
        SystemSetting(key="phieu_can_api_key",   value="",                                      mo_ta="API key cân xe"),
        SystemSetting(key="phieu_can_auto_sync", value="false",                                 mo_ta="Tự động đồng bộ"),
        SystemSetting(key="phieu_can_interval",  value="60",                                    mo_ta="Chu kỳ đồng bộ (giây)"),
    ])
    db.commit()
    print("  ✓ Cài đặt hệ thống (16 keys)")

db.close()
print("\n✅ Seed hoàn tất!")
print("   Đăng nhập: admin / admin123")
print("   Nhân viên: ql_sx / kinhdoanh / thukho / nv_can  →  password: 111111")
