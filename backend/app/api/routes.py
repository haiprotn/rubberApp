"""
HHH Rubber — All API Routes
FastAPI routers organized by domain.
"""
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, delete
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.security import (
    get_current_user, hash_password, verify_password,
    create_access_token, require_roles,
)
from app.models import *
from app.schemas.all_schemas import *
import httpx

router = APIRouter()


# ════════════════════════════════════════════════════════
# VỤ SẢN XUẤT
# ════════════════════════════════════════════════════════
vu_router = APIRouter(prefix="/vu-san-xuat", tags=["Vụ sản xuất"])

@vu_router.get("", response_model=List[VuSanXuatOut])
async def list_vu(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(VuSanXuat).order_by(VuSanXuat.created_at.desc()))
    return r.scalars().all()

@vu_router.get("/active")
async def get_active_vu(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(VuSanXuat).where(VuSanXuat.is_active == True))
    vu = r.scalar_one_or_none()
    if not vu:
        return None
    return VuSanXuatOut.model_validate(vu)

@vu_router.post("", response_model=VuSanXuatOut, status_code=201)
async def create_vu(body: VuSanXuatCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    vu = VuSanXuat(**body.model_dump())
    db.add(vu)
    await db.flush()
    return vu

@vu_router.put("/{vid}", response_model=VuSanXuatOut)
async def update_vu(vid: int, body: VuSanXuatCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(VuSanXuat).where(VuSanXuat.id == vid))
    vu = r.scalar_one_or_none()
    if not vu: raise HTTPException(404, "Không tìm thấy vụ sản xuất")
    for k, v in body.model_dump().items(): setattr(vu, k, v)
    return vu

@vu_router.patch("/{vid}/set-active", response_model=VuSanXuatOut)
async def set_active_vu(vid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    """Đặt vụ sản xuất này làm vụ đang hoạt động (chỉ 1 vụ active tại 1 thời điểm)"""
    # Deactivate all
    all_vu = await db.execute(select(VuSanXuat).where(VuSanXuat.is_active == True))
    for v in all_vu.scalars().all():
        v.is_active = False
    # Activate selected
    r = await db.execute(select(VuSanXuat).where(VuSanXuat.id == vid))
    vu = r.scalar_one_or_none()
    if not vu: raise HTTPException(404, "Không tìm thấy vụ sản xuất")
    vu.is_active = True
    await db.flush()
    return vu

@vu_router.delete("/{vid}", response_model=MsgResponse)
async def delete_vu(vid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin"))):
    r = await db.execute(select(VuSanXuat).where(VuSanXuat.id == vid))
    vu = r.scalar_one_or_none()
    if not vu: raise HTTPException(404, "Không tìm thấy vụ sản xuất")
    await db.delete(vu)
    return {"message": "Đã xóa vụ sản xuất"}


# ════════════════════════════════════════════════════════
# AUTH
# ════════════════════════════════════════════════════════
auth_router = APIRouter(prefix="/auth", tags=["Auth"])

@auth_router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == req.username))
    user = result.scalar_one_or_none()
    if not user or not verify_password(req.password, user.password):
        raise HTTPException(status_code=401, detail="Sai tài khoản hoặc mật khẩu")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Tài khoản đã bị khóa")
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(
        access_token=token, user_id=user.id,
        username=user.username, role=user.role, ho_ten=user.ho_ten,
    )

@auth_router.get("/me", response_model=UserOut)
async def me(current_user: User = Depends(get_current_user)):
    return current_user


# ════════════════════════════════════════════════════════
# USERS
# ════════════════════════════════════════════════════════
user_router = APIRouter(prefix="/users", tags=["Users"])

@user_router.get("", response_model=List[UserOut])
async def list_users(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    result = await db.execute(select(User).order_by(User.id))
    return result.scalars().all()

@user_router.post("", response_model=UserOut, status_code=201)
async def create_user(
    body: UserCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    exists = await db.execute(select(User).where(User.username == body.username))
    if exists.scalar_one_or_none():
        raise HTTPException(400, "Username đã tồn tại")
    user = User(**body.model_dump(exclude={"password"}), password=hash_password(body.password))
    db.add(user)
    await db.flush()
    return user

@user_router.put("/{uid}", response_model=UserOut)
async def update_user(
    uid: int, body: UserUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    result = await db.execute(select(User).where(User.id == uid))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(404, "User không tồn tại")
    for k, v in body.model_dump(exclude_none=True).items():
        if k == "password":
            setattr(user, k, hash_password(v))
        else:
            setattr(user, k, v)
    return user

@user_router.delete("/{uid}", response_model=MsgResponse)
async def delete_user(
    uid: int, db: AsyncSession = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    result = await db.execute(select(User).where(User.id == uid))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(404, "User không tồn tại")
    await db.delete(user)
    return {"message": "Đã xóa"}


# ════════════════════════════════════════════════════════
# DANH MỤC — SẢN PHẨM
# ════════════════════════════════════════════════════════
sp_router = APIRouter(prefix="/san-pham", tags=["Danh mục"])

@sp_router.get("", response_model=List[SanPhamOut])
async def list_san_pham(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(SanPham).where(SanPham.is_active == True).order_by(SanPham.ma))
    return r.scalars().all()

@sp_router.post("", response_model=SanPhamOut, status_code=201)
async def create_san_pham(body: SanPhamCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    sp = SanPham(**body.model_dump())
    db.add(sp); await db.flush(); return sp

@sp_router.put("/{sid}", response_model=SanPhamOut)
async def update_san_pham(sid: int, body: SanPhamCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(SanPham).where(SanPham.id == sid))
    sp = r.scalar_one_or_none()
    if not sp: raise HTTPException(404, "Không tìm thấy")
    for k, v in body.model_dump().items(): setattr(sp, k, v)
    return sp

@sp_router.delete("/{sid}", response_model=MsgResponse)
async def delete_san_pham(sid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin"))):
    r = await db.execute(select(SanPham).where(SanPham.id == sid))
    sp = r.scalar_one_or_none()
    if not sp: raise HTTPException(404, "Không tìm thấy")
    sp.is_active = False
    return {"message": "Đã ẩn sản phẩm"}


# ════════════════════════════════════════════════════════
# DANH MỤC — QUI CÁCH
# ════════════════════════════════════════════════════════
qc_router = APIRouter(prefix="/qui-cach", tags=["Danh mục"])

@qc_router.get("", response_model=List[QuiCachOut])
async def list_qui_cach(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(QuiCach).order_by(QuiCach.ma))
    return r.scalars().all()

@qc_router.post("", response_model=QuiCachOut, status_code=201)
async def create_qui_cach(body: QuiCachCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    qc = QuiCach(**body.model_dump()); db.add(qc); await db.flush(); return qc

@qc_router.put("/{qid}", response_model=QuiCachOut)
async def update_qui_cach(qid: int, body: QuiCachCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(QuiCach).where(QuiCach.id == qid))
    qc = r.scalar_one_or_none()
    if not qc: raise HTTPException(404, "Không tìm thấy qui cách")
    for k, v in body.model_dump().items(): setattr(qc, k, v)
    return qc

@qc_router.delete("/{qid}", response_model=MsgResponse)
async def delete_qui_cach(qid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(QuiCach).where(QuiCach.id == qid))
    qc = r.scalar_one_or_none()
    if not qc: raise HTTPException(404, "Không tìm thấy qui cách")
    await db.delete(qc)
    return {"message": "Đã xóa"}


# ════════════════════════════════════════════════════════
# DANH MỤC — HÓA CHẤT
# ════════════════════════════════════════════════════════
hc_router = APIRouter(prefix="/hoa-chat", tags=["Danh mục"])

@hc_router.get("", response_model=List[HoaChatOut])
async def list_hoa_chat(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(HoaChat).where(HoaChat.is_active == True))
    return r.scalars().all()

@hc_router.post("", response_model=HoaChatOut, status_code=201)
async def create_hoa_chat(body: HoaChatCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    hc = HoaChat(**body.model_dump()); db.add(hc); await db.flush(); return hc

@hc_router.put("/{hcid}", response_model=HoaChatOut)
async def update_hoa_chat(hcid: int, body: HoaChatCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(HoaChat).where(HoaChat.id == hcid))
    hc = r.scalar_one_or_none()
    if not hc: raise HTTPException(404, "Không tìm thấy hóa chất")
    for k, v in body.model_dump().items(): setattr(hc, k, v)
    return hc

@hc_router.delete("/{hcid}", response_model=MsgResponse)
async def delete_hoa_chat(hcid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(HoaChat).where(HoaChat.id == hcid))
    hc = r.scalar_one_or_none()
    if not hc: raise HTTPException(404, "Không tìm thấy hóa chất")
    hc.is_active = False
    return {"message": "Đã ẩn hóa chất"}


# ════════════════════════════════════════════════════════
# DANH MỤC — KHÁCH HÀNG
# ════════════════════════════════════════════════════════
kh_router = APIRouter(prefix="/khach-hang", tags=["Danh mục"])

@kh_router.get("", response_model=List[KhachHangOut])
async def list_kh(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(KhachHang).where(KhachHang.is_active == True).order_by(KhachHang.ten))
    return r.scalars().all()

@kh_router.post("", response_model=KhachHangOut, status_code=201)
async def create_kh(body: KhachHangCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd","ql_sx"))):
    kh = KhachHang(**body.model_dump()); db.add(kh); await db.flush(); return kh

@kh_router.put("/{kid}", response_model=KhachHangOut)
async def update_kh(kid: int, body: KhachHangCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd"))):
    r = await db.execute(select(KhachHang).where(KhachHang.id == kid))
    kh = r.scalar_one_or_none()
    if not kh: raise HTTPException(404, "Không tìm thấy khách hàng")
    for k, v in body.model_dump().items(): setattr(kh, k, v)
    return kh

@kh_router.delete("/{kid}", response_model=MsgResponse)
async def delete_kh(kid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd"))):
    r = await db.execute(select(KhachHang).where(KhachHang.id == kid))
    kh = r.scalar_one_or_none()
    if not kh: raise HTTPException(404, "Không tìm thấy khách hàng")
    kh.is_active = False
    return {"message": "Đã ẩn khách hàng"}


# ════════════════════════════════════════════════════════
# HỢP ĐỒNG
# ════════════════════════════════════════════════════════
hd_router = APIRouter(prefix="/hop-dong", tags=["Hợp đồng"])

@hd_router.get("", response_model=List[HopDongOut])
async def list_hd(
    loai: Optional[str] = None,
    trang_thai: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0, limit: int = 100,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    q = select(HopDong)
    if loai:        q = q.where(HopDong.loai == loai)
    if trang_thai:  q = q.where(HopDong.trang_thai == trang_thai)
    if search:
        q = q.where(or_(
            HopDong.so_hd.ilike(f"%{search}%"),
            HopDong.khach_hang_ten.ilike(f"%{search}%"),
        ))
    q = q.order_by(HopDong.created_at.desc()).offset(skip).limit(limit)
    r = await db.execute(q)
    return r.scalars().all()

@hd_router.post("", response_model=HopDongOut, status_code=201)
async def create_hd(body: HopDongCreate, db: AsyncSession = Depends(get_db), cu=Depends(require_roles("admin","kd","ql_sx"))):
    hd = HopDong(**body.model_dump(), created_by=cu.id)
    db.add(hd); await db.flush(); return hd

@hd_router.get("/{hid}", response_model=HopDongOut)
async def get_hd(hid: int, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(HopDong).where(HopDong.id == hid))
    hd = r.scalar_one_or_none()
    if not hd: raise HTTPException(404, "Không tìm thấy hợp đồng")
    return hd

@hd_router.put("/{hid}", response_model=HopDongOut)
async def update_hd(hid: int, body: HopDongUpdate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd","ql_sx"))):
    r = await db.execute(select(HopDong).where(HopDong.id == hid))
    hd = r.scalar_one_or_none()
    if not hd: raise HTTPException(404, "Không tìm thấy hợp đồng")
    for k, v in body.model_dump(exclude_none=True).items(): setattr(hd, k, v)
    return hd

@hd_router.delete("/{hid}", response_model=MsgResponse)
async def delete_hd(hid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd"))):
    r = await db.execute(select(HopDong).where(HopDong.id == hid))
    hd = r.scalar_one_or_none()
    if not hd: raise HTTPException(404, "Không tìm thấy hợp đồng")
    await db.delete(hd); return {"message": "Đã xóa"}


# ════════════════════════════════════════════════════════
# LỊCH HÀNG
# ════════════════════════════════════════════════════════
lh_router = APIRouter(prefix="/lich-hang", tags=["Lịch hàng"])

@lh_router.get("", response_model=List[LichHangOut])
async def list_lh(
    loai: Optional[str] = None,
    trang_thai: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    q = select(LichHang)
    if loai:       q = q.where(LichHang.loai == loai)
    if trang_thai: q = q.where(LichHang.trang_thai == trang_thai)
    if search:     q = q.where(or_(LichHang.so_hd.ilike(f"%{search}%"), LichHang.khach_hang_ten.ilike(f"%{search}%")))
    r = await db.execute(q.order_by(LichHang.created_at.desc()))
    return r.scalars().all()

@lh_router.post("", response_model=LichHangOut, status_code=201)
async def create_lh(body: LichHangCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd","ql_sx"))):
    lh = LichHang(**body.model_dump()); db.add(lh); await db.flush(); return lh

@lh_router.put("/{lid}", response_model=LichHangOut)
async def update_lh(lid: int, body: LichHangUpdate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd","ql_sx"))):
    r = await db.execute(select(LichHang).where(LichHang.id == lid))
    lh = r.scalar_one_or_none()
    if not lh: raise HTTPException(404, "Không tìm thấy lịch hàng")
    for k, v in body.model_dump(exclude_none=True).items(): setattr(lh, k, v)
    return lh

@lh_router.delete("/{lid}", response_model=MsgResponse)
async def delete_lh(lid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","kd"))):
    r = await db.execute(select(LichHang).where(LichHang.id == lid))
    lh = r.scalar_one_or_none()
    if not lh: raise HTTPException(404, "Không tìm thấy lịch hàng")
    await db.delete(lh); return {"message": "Đã xóa"}


# ════════════════════════════════════════════════════════
# PHIẾU CÂN
# ════════════════════════════════════════════════════════
can_router = APIRouter(prefix="/phieu-can", tags=["Phiếu cân"])

@can_router.get("", response_model=List[PhieuCanOut])
async def list_phieu_can(
    trang_thai: Optional[str] = None,
    chua_gan: Optional[bool] = None,   # True = chỉ lấy phiếu chưa gán hồ nào
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    q = select(PhieuCan)
    if trang_thai: q = q.where(PhieuCan.trang_thai == trang_thai)
    if chua_gan:   q = q.where(PhieuCan.ho_id == None)
    r = await db.execute(q.order_by(PhieuCan.thoi_gian.desc()))
    return r.scalars().all()

@can_router.post("", response_model=PhieuCanOut, status_code=201)
async def create_phieu_can(body: PhieuCanCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","can","ql_sx"))):
    from app.core.config import settings as cfg
    ma = body.ma_phieu or f"PC-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    pc = PhieuCan(
        ma_phieu=ma, so_xe=body.so_xe, trong_luong=body.trong_luong,
        ham_luong=body.ham_luong, nguon=NguonPhieuCan.manual,
        thoi_gian=body.thoi_gian or datetime.utcnow(),
        ghi_chu=body.ghi_chu,
    )
    db.add(pc); await db.flush(); return pc

@can_router.post("/sync-api", response_model=List[PhieuCanOut])
async def sync_from_api(db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","can","ql_sx"))):
    """Fetch phiếu cân từ thiết bị cân xe qua API"""
    from app.core.config import settings as cfg
    if not cfg.PHIEU_CAN_API_URL:
        raise HTTPException(400, "Chưa cấu hình URL API cân xe")
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            headers = {"X-API-Key": cfg.PHIEU_CAN_API_KEY} if cfg.PHIEU_CAN_API_KEY else {}
            resp = await client.get(cfg.PHIEU_CAN_API_URL, headers=headers)
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        raise HTTPException(502, f"Không thể kết nối API cân xe: {e}")

    created = []
    for item in data if isinstance(data, list) else data.get("data", []):
        ma = str(item.get("id") or item.get("ma_phieu") or "")
        if not ma:
            continue
        exists = await db.execute(select(PhieuCan).where(PhieuCan.ma_phieu == ma))
        if exists.scalar_one_or_none():
            continue
        pc = PhieuCan(
            ma_phieu=ma,
            so_xe=str(item.get("soXe") or item.get("so_xe", "")),
            trong_luong=float(item.get("trongLuong") or item.get("trong_luong", 0)),
            ham_luong=float(item.get("hamLuong") or item.get("ham_luong", 0)),
            thoi_gian=datetime.fromisoformat(str(item.get("thoiGian") or item.get("thoi_gian") or datetime.now().isoformat())),
            nguon=NguonPhieuCan.api,
        )
        db.add(pc)
        created.append(pc)
    await db.flush()
    return created

@can_router.patch("/{pid}/confirm", response_model=PhieuCanOut)
async def confirm_phieu_can(pid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","can","ql_sx"))):
    r = await db.execute(select(PhieuCan).where(PhieuCan.id == pid))
    pc = r.scalar_one_or_none()
    if not pc: raise HTTPException(404, "Không tìm thấy phiếu cân")
    pc.trang_thai = TrangThaiPhieuCan.da_gan
    return pc

@can_router.patch("/{pid}/doi-ho", response_model=PhieuCanOut)
async def doi_ho_phieu_can(
    pid: int,
    ho_id: Optional[int] = None,   # None = hủy gán
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin","can","ql_sx")),
):
    """Đổi hoặc hủy gán hồ cho phiếu cân"""
    r = await db.execute(select(PhieuCan).where(PhieuCan.id == pid))
    pc = r.scalar_one_or_none()
    if not pc: raise HTTPException(404, "Không tìm thấy phiếu cân")

    # Nếu có ho_id mới, kiểm tra hồ tồn tại
    if ho_id is not None:
        rh = await db.execute(select(HoChua).where(HoChua.id == ho_id))
        if not rh.scalar_one_or_none():
            raise HTTPException(404, "Không tìm thấy hồ")

    pc.ho_id = ho_id
    pc.trang_thai = TrangThaiPhieuCan.da_gan if ho_id else TrangThaiPhieuCan.cho_duyet
    await db.flush()
    return pc


# ════════════════════════════════════════════════════════
# SẢN XUẤT — HỒ CHỨA
# ════════════════════════════════════════════════════════
ho_router = APIRouter(prefix="/ho-chua", tags=["Sản xuất"])

@ho_router.get("", response_model=List[HoChuaOut])
async def list_ho(
    trang_thai: Optional[str] = None,
    ngay_tu: Optional[str] = None,
    ngay_den: Optional[str] = None,
    vu_san_xuat_id: Optional[int] = None,
    quy_trinh: Optional[str] = None,
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    q = select(HoChua).options(
        selectinload(HoChua.phieu_can_list),
        selectinload(HoChua.hoa_chat_list),
    )
    if trang_thai: q = q.where(HoChua.trang_thai == trang_thai)
    if vu_san_xuat_id: q = q.where(HoChua.vu_san_xuat_id == vu_san_xuat_id)
    if quy_trinh: q = q.where(HoChua.quy_trinh == quy_trinh)
    r = await db.execute(q.order_by(HoChua.created_at.desc()))
    return r.scalars().all()

@ho_router.post("", response_model=HoChuaOut, status_code=201)
async def create_ho(body: HoChuaCreate, db: AsyncSession = Depends(get_db), cu=Depends(require_roles("admin","ql_sx"))):
    # Auto-generate ma_ho: H{ho_so:02d}-{YYMMDD} e.g. H02-251001
    # Fallback to sequential if ho_so not provided
    ngay_dt = body.ngay if isinstance(body.ngay, datetime) else datetime.fromisoformat(str(body.ngay))
    if body.ho_so:
        date_str = ngay_dt.strftime("%y%m%d")
        ma_ho = f"H{body.ho_so:02d}-{date_str}"
        # ensure unique by appending suffix if collision
        exists = await db.execute(select(HoChua.id).where(HoChua.ma_ho == ma_ho))
        if exists.scalar_one_or_none():
            ma_ho = f"H{body.ho_so:02d}-{date_str}-{ngay_dt.strftime('%H%M')}"
    else:
        seq_res = await db.execute(select(func.count(HoChua.id)))
        seq = (seq_res.scalar() or 0) + 1
        ma_ho = f"HO-{ngay_dt.strftime('%Y%m%d')}-{seq:03d}"

    ho = HoChua(
        ma_ho=ma_ho, ho_so=body.ho_so, ngay=body.ngay, ca=body.ca,
        san_pham_du_kien=body.san_pham_du_kien,
        ds_muong=body.ds_muong or [],
        ham_luong_do=body.ham_luong_do, ph_do=body.ph_do,
        trang_thai=TrangThaiHo.tiep_nhan,
        vu_san_xuat_id=body.vu_san_xuat_id,
        quy_trinh=body.quy_trinh,
        ghi_chu=body.ghi_chu, created_by=cu.id,
    )
    db.add(ho)
    await db.flush()

    # Attach phiếu cân
    for pc_id in body.phieu_can_ids:
        pc_res = await db.execute(select(PhieuCan).where(PhieuCan.id == pc_id))
        pc = pc_res.scalar_one_or_none()
        if pc:
            pc.ho_id = ho.id
            pc.trang_thai = TrangThaiPhieuCan.da_gan

    # Hóa chất
    for hc in body.hoa_chat_list:
        db.add(HoHoaChat(ho_id=ho.id, **hc.model_dump()))

    await db.flush()
    await db.refresh(ho, ["phieu_can_list", "hoa_chat_list"])
    return ho

@ho_router.put("/{hid}", response_model=HoChuaOut)
async def update_ho(hid: int, body: HoChuaUpdate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(HoChua).options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list)).where(HoChua.id == hid))
    ho = r.scalar_one_or_none()
    if not ho: raise HTTPException(404, "Không tìm thấy hồ chứa")
    for k, v in body.model_dump(exclude_none=True).items(): setattr(ho, k, v)
    return ho

@ho_router.patch("/{hid}/trang-thai", response_model=HoChuaOut)
async def update_ho_status(hid: int, trang_thai: TrangThaiHo, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(HoChua).options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list)).where(HoChua.id == hid))
    ho = r.scalar_one_or_none()
    if not ho: raise HTTPException(404, "Không tìm thấy hồ chứa")
    ho.trang_thai = trang_thai
    return ho

@ho_router.post("/{hid}/scan", response_model=HoChuaOut)
async def scan_phieu_can(hid: int, body: ScanRequest, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx","can"))):
    """Quét barcode phiếu cân và gán vào hồ"""
    r = await db.execute(select(HoChua).options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list)).where(HoChua.id == hid))
    ho = r.scalar_one_or_none()
    if not ho: raise HTTPException(404, "Hồ không tồn tại")

    r2 = await db.execute(select(PhieuCan).where(PhieuCan.ma_phieu == body.ma_phieu))
    pc = r2.scalar_one_or_none()
    if not pc:
        raise HTTPException(404, f"Không tìm thấy phiếu cân: {body.ma_phieu}")
    if pc.ho_id and pc.ho_id != hid:
        raise HTTPException(400, "Phiếu cân này đã được gán cho hồ khác. Dùng chức năng 'Đổi hồ' trên trang Phiếu cân để chuyển.")

    pc.ho_id = hid
    pc.trang_thai = TrangThaiPhieuCan.da_gan
    await db.flush()
    await db.refresh(ho, ["phieu_can_list", "hoa_chat_list"])
    return ho

@ho_router.delete("/{hid}", response_model=MsgResponse)
async def delete_ho(hid: int, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(HoChua).where(HoChua.id == hid))
    ho = r.scalar_one_or_none()
    if not ho: raise HTTPException(404, "Không tìm thấy hồ chứa")
    await db.delete(ho)
    return {"message": "Đã xóa hồ"}

@ho_router.put("/{hid}/hoa-chat", response_model=HoChuaOut)
async def update_ho_hoa_chat(hid: int, body: List[HoHoaChatIn], db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx","can"))):
    """Thay toàn bộ danh sách hóa chất của hồ"""
    r = await db.execute(select(HoChua).options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list)).where(HoChua.id == hid))
    ho = r.scalar_one_or_none()
    if not ho: raise HTTPException(404, "Không tìm thấy hồ chứa")

    await db.execute(delete(HoHoaChat).where(HoHoaChat.ho_id == hid))
    for hc_in in body:
        db.add(HoHoaChat(ho_id=hid, **hc_in.model_dump()))

    await db.flush()
    await db.refresh(ho, ["phieu_can_list", "hoa_chat_list"])
    return ho


# ════════════════════════════════════════════════════════
# SẢN XUẤT — THÙNG SẤY
# ════════════════════════════════════════════════════════
thung_router = APIRouter(prefix="/thung-say", tags=["Sản xuất"])

@thung_router.get("", response_model=List[ThungSayOut])
async def list_thung(
    trang_thai: Optional[str] = None,
    vu_san_xuat_id: Optional[int] = None,
    quy_trinh: Optional[str] = None,
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    q = select(ThungSay).options(selectinload(ThungSay.thung_ho_list))
    if trang_thai: q = q.where(ThungSay.trang_thai == trang_thai)
    if vu_san_xuat_id: q = q.where(ThungSay.vu_san_xuat_id == vu_san_xuat_id)
    if quy_trinh: q = q.where(ThungSay.quy_trinh == quy_trinh)
    r = await db.execute(q.order_by(ThungSay.created_at.desc()))
    return r.scalars().all()

@thung_router.post("", response_model=ThungSayOut, status_code=201)
async def create_thung(body: ThungSayCreate, db: AsyncSession = Depends(get_db), cu=Depends(require_roles("admin","ql_sx"))):
    seq_res = await db.execute(select(func.count(ThungSay.id)))
    seq = (seq_res.scalar() or 0) + 1
    ma = f"T{seq:03d}"
    thung = ThungSay(
        ma_thung=ma,
        thung_so=body.thung_so,
        san_pham_ten=body.san_pham_ten,
        ma_muong=body.ma_muong,
        thoi_gian_can=body.thoi_gian_can,
        thoi_gian_vao=body.thoi_gian_vao,
        thoi_gian_ra_lo=body.thoi_gian_ra_lo,
        nhi_do=body.nhi_do,
        nhi_do_2=body.nhi_do_2,
        nhi_do_3=body.nhi_do_3,
        so_lo=body.so_lo,
        lo_sx=body.lo_sx,
        ca_sx=body.ca_sx, so_nguoi=body.so_nguoi,
        vat_tu_phu=body.vat_tu_phu,
        trang_thai=TrangThaiThung.ra_lo if body.thoi_gian_ra_lo else TrangThaiThung.dang_xay,
        vu_san_xuat_id=body.vu_san_xuat_id,
        quy_trinh=body.quy_trinh,
        ghi_chu=body.ghi_chu, created_by=cu.id,
    )
    db.add(thung)
    await db.flush()
    for h in body.ho_list:
        db.add(ThungHo(thung_id=thung.id, ho_id=h.ho_id, so_hoc=h.so_hoc))
    await db.flush()
    await db.refresh(thung, ["thung_ho_list"])
    return thung

@thung_router.patch("/{tid}/ra-lo", response_model=ThungSayOut)
async def ra_lo(tid: int, body: RaLoRequest, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    r = await db.execute(select(ThungSay).options(selectinload(ThungSay.thung_ho_list)).where(ThungSay.id == tid))
    thung = r.scalar_one_or_none()
    if not thung: raise HTTPException(404, "Không tìm thấy thùng sấy")
    thung.thoi_gian_ra_lo = body.thoi_gian_ra_lo
    thung.nhi_do   = body.nhi_do
    thung.nhi_do_2 = body.nhi_do_2
    thung.nhi_do_3 = body.nhi_do_3
    thung.san_pham_ten = body.san_pham_ten
    thung.lo_sx = body.lo_sx
    thung.so_lo = body.so_lo
    thung.trang_thai = TrangThaiThung.ra_lo
    return thung


# ════════════════════════════════════════════════════════
# SẢN XUẤT — LÔ / KIỆN
# ════════════════════════════════════════════════════════
lo_router = APIRouter(prefix="/lo-san-xuat", tags=["Sản xuất"])

@lo_router.get("", response_model=List[LoSanXuatOut])
async def list_lo(
    vu_san_xuat_id: Optional[int] = None,
    quy_trinh: Optional[str] = None,
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    q = select(LoSanXuat).options(selectinload(LoSanXuat.kien_list))
    if vu_san_xuat_id: q = q.where(LoSanXuat.vu_san_xuat_id == vu_san_xuat_id)
    if quy_trinh: q = q.where(LoSanXuat.quy_trinh == quy_trinh)
    r = await db.execute(q.order_by(LoSanXuat.so_lo.desc()))
    return r.scalars().all()

@lo_router.post("", response_model=LoSanXuatOut, status_code=201)
async def create_lo(body: LoSanXuatCreate, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin","ql_sx"))):
    # so_lo resets per vu_san_xuat
    if body.vu_san_xuat_id:
        seq_res = await db.execute(select(func.count(LoSanXuat.id)).where(LoSanXuat.vu_san_xuat_id == body.vu_san_xuat_id))
    else:
        seq_res = await db.execute(select(func.count(LoSanXuat.id)))
    so_lo = (seq_res.scalar() or 0) + 1
    year = (body.ngay_sx or datetime.now()).strftime('%Y')
    ma_lo = f"L{year}-{so_lo:04d}"
    lo = LoSanXuat(
        ma_lo=ma_lo, so_lo=so_lo,
        san_pham_id=body.san_pham_id,
        san_pham_ten=body.san_pham_ten,
        ngay_sx=body.ngay_sx or datetime.now(timezone.utc),
        vu_san_xuat_id=body.vu_san_xuat_id,
        quy_trinh=body.quy_trinh,
        ghi_chu=body.ghi_chu,
    )
    db.add(lo)
    await db.flush()
    for k in body.kien_list:
        tong = k.so_banh * k.trong_luong_banh
        kien = KienBanh(
            ma_kien=f"K-{ma_lo}-{k.kien_ab}",
            lo_id=lo.id, kien_ab=k.kien_ab,
            thung_id=k.thung_id,
            so_banh=k.so_banh,
            trong_luong_banh=k.trong_luong_banh,
            tong_kg=tong,
            vat_tu_dong_goi=k.vat_tu_dong_goi,
        )
        db.add(kien)
    await db.flush()
    await db.refresh(lo, ["kien_list"])
    return lo


# ════════════════════════════════════════════════════════
# KHO
# ════════════════════════════════════════════════════════
kho_router = APIRouter(prefix="/kho", tags=["Kho"])

@kho_router.get("", response_model=List[PhieuKhoOut])
async def list_kho(loai: Optional[str] = None, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    q = select(PhieuKho)
    if loai: q = q.where(PhieuKho.loai == loai)
    r = await db.execute(q.order_by(PhieuKho.created_at.desc()))
    return r.scalars().all()

@kho_router.post("", response_model=PhieuKhoOut, status_code=201)
async def create_phieu_kho(body: PhieuKhoCreate, db: AsyncSession = Depends(get_db), cu=Depends(require_roles("admin","kho","ql_sx"))):
    prefix = "NK" if body.loai == LoaiKho.nhap else "XK"
    seq_res = await db.execute(select(func.count(PhieuKho.id)))
    seq = (seq_res.scalar() or 0) + 1
    pk = PhieuKho(
        ma_phieu=f"{prefix}-{datetime.now().strftime('%Y%m%d')}-{seq:04d}",
        created_by=cu.id, **body.model_dump(),
    )
    db.add(pk); await db.flush(); return pk


# ════════════════════════════════════════════════════════
# BÁO CÁO SẢN XUẤT
# ════════════════════════════════════════════════════════
report_router = APIRouter(prefix="/bao-cao", tags=["Báo cáo"])

@report_router.get("/san-xuat", response_model=BaoCaoSanXuatOut)
async def bao_cao_san_xuat(
    tu_ngay: str = Query(..., description="YYYY-MM-DD"),
    den_ngay: str = Query(..., description="YYYY-MM-DD"),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    tu = datetime.fromisoformat(tu_ngay)
    den = datetime.fromisoformat(den_ngay).replace(hour=23, minute=59)

    ho_res = await db.execute(
        select(HoChua)
        .options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list))
        .where(and_(HoChua.ngay >= tu, HoChua.ngay <= den))
        .order_by(HoChua.ngay)
    )
    ho_list = ho_res.scalars().all()

    lo_res = await db.execute(
        select(LoSanXuat).options(selectinload(LoSanXuat.kien_list))
        .where(and_(LoSanXuat.ngay_sx >= tu, LoSanXuat.ngay_sx <= den))
    )
    lo_list = lo_res.scalars().all()

    rows = []
    tong_nl = tong_banh = tong_kg = 0
    for ho in ho_list:
        nl = sum(p.trong_luong for p in ho.phieu_can_list)
        tong_nl += nl
        rows.append(BaoCaoHoRow(
            ngay=ho.ngay.strftime("%d/%m/%Y"),
            ma_ho=ho.ma_ho,
            san_pham=ho.san_pham_du_kien,
            tong_xe=len(ho.phieu_can_list),
            tong_nguyen_lieu_kg=nl,
            so_banh=0, loai_banh="33.33 kg", so_kg_tp=0,
        ))

    for lo in lo_list:
        sb = sum(k.so_banh for k in lo.kien_list)
        sk = sum(k.tong_kg for k in lo.kien_list)
        tong_banh += sb; tong_kg += sk

    return BaoCaoSanXuatOut(
        tu_ngay=tu_ngay, den_ngay=den_ngay, rows=rows,
        tong_nguyen_lieu=tong_nl, tong_banh=tong_banh, tong_kg_tp=tong_kg,
    )

@report_router.get("/nguyen-lieu")
async def bao_cao_nguyen_lieu(
    tu_ngay: str = Query(...), den_ngay: str = Query(...),
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    tu = datetime.fromisoformat(tu_ngay)
    den = datetime.fromisoformat(den_ngay).replace(hour=23, minute=59)
    res = await db.execute(
        select(PhieuCan)
        .where(and_(PhieuCan.thoi_gian >= tu, PhieuCan.thoi_gian <= den))
        .order_by(PhieuCan.thoi_gian.desc())
    )
    pcs = res.scalars().all()
    n = len(pcs)
    tong_kg = sum(p.trong_luong for p in pcs)
    tb_hl   = round(sum(p.ham_luong for p in pcs) / n, 2) if n else 0
    return {
        "tu_ngay": tu_ngay, "den_ngay": den_ngay,
        "tong_xe": n, "tong_kg": tong_kg, "tb_ham_luong": tb_hl,
        "rows": [{"ngay": p.thoi_gian.strftime("%d/%m/%Y %H:%M"),
                  "ma_phieu": p.ma_phieu, "so_xe": p.so_xe,
                  "trong_luong": p.trong_luong, "ham_luong": p.ham_luong,
                  "nguon": p.nguon, "trang_thai": p.trang_thai} for p in pcs],
    }

@report_router.get("/kho")
async def bao_cao_kho(
    tu_ngay: str = Query(...), den_ngay: str = Query(...),
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    tu = datetime.fromisoformat(tu_ngay)
    den = datetime.fromisoformat(den_ngay).replace(hour=23, minute=59)
    res = await db.execute(
        select(PhieuKho)
        .where(and_(PhieuKho.created_at >= tu, PhieuKho.created_at <= den))
        .order_by(PhieuKho.created_at.desc())
    )
    pks = res.scalars().all()
    nhap = [p for p in pks if p.loai == "nhap"]
    xuat = [p for p in pks if p.loai == "xuat"]
    return {
        "tu_ngay": tu_ngay, "den_ngay": den_ngay,
        "so_phieu_nhap": len(nhap), "tong_nhap_kg": sum(p.sl_kg for p in nhap),
        "so_phieu_xuat": len(xuat), "tong_xuat_kg": sum(p.sl_kg for p in xuat),
        "ton_kho_kg": sum(p.sl_kg for p in nhap) - sum(p.sl_kg for p in xuat),
        "rows": [{"ngay": (p.ngay or p.created_at).strftime("%d/%m/%Y"),
                  "ma_phieu": p.ma_phieu, "loai": p.loai,
                  "san_pham": p.san_pham, "sl_kg": p.sl_kg,
                  "so_hd": p.so_hd, "ghi_chu": p.ghi_chu} for p in pks],
    }

@report_router.get("/hop-dong")
async def bao_cao_hop_dong(
    tu_ngay: str = Query(...), den_ngay: str = Query(...),
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    tu = datetime.fromisoformat(tu_ngay)
    den = datetime.fromisoformat(den_ngay).replace(hour=23, minute=59)
    res = await db.execute(
        select(HopDong)
        .where(and_(HopDong.created_at >= tu, HopDong.created_at <= den))
        .order_by(HopDong.created_at.desc())
    )
    hds = res.scalars().all()
    return {
        "tu_ngay": tu_ngay, "den_ngay": den_ngay,
        "so_hop_dong": len(hds),
        "tong_so_luong_tan": sum(h.so_luong or 0 for h in hds),
        "tong_gia_tri_usd": sum(h.gia_tri_usd or 0 for h in hds),
        "rows": [{"ngay_ky": h.created_at.strftime("%d/%m/%Y") if h.created_at else "",
                  "so_hd": h.so_hd, "khach_hang": h.khach_hang_ten,
                  "san_pham": h.san_pham_ten, "so_luong_tan": h.so_luong or 0,
                  "gia_tri_usd": h.gia_tri_usd or 0, "trang_thai": h.trang_thai} for h in hds],
    }

@report_router.get("/chi-phi")
async def bao_cao_chi_phi(
    tu_ngay: str = Query(...), den_ngay: str = Query(...),
    db: AsyncSession = Depends(get_db), _=Depends(get_current_user),
):
    tu = datetime.fromisoformat(tu_ngay)
    den = datetime.fromisoformat(den_ngay).replace(hour=23, minute=59)

    # Load cost-rate settings
    s_res = await db.execute(select(SystemSetting).where(SystemSetting.key.in_([
        "cost_gia_mua_mu", "cost_phi_hoa_chat", "cost_phi_nc_kg", "cost_phi_dien_kg",
    ])))
    s_map = {s.key: float(s.value or 0) for s in s_res.scalars().all()}
    rate_mu   = s_map.get("cost_gia_mua_mu",   0)   # VNĐ/kg mủ nguyên liệu
    rate_hc   = s_map.get("cost_phi_hoa_chat", 0)   # VNĐ/lít hoá chất
    rate_nc   = s_map.get("cost_phi_nc_kg",    0)   # VNĐ/kg NL (nhân công gộp)
    rate_dien = s_map.get("cost_phi_dien_kg",  0)   # VNĐ/kg NL (điện năng)

    ho_res = await db.execute(
        select(HoChua)
        .options(selectinload(HoChua.phieu_can_list), selectinload(HoChua.hoa_chat_list))
        .where(and_(HoChua.ngay >= tu, HoChua.ngay <= den))
        .order_by(HoChua.ngay)
    )
    ho_list = ho_res.scalars().all()

    rows = []
    tong_nl = tong_cp_nl = tong_cp_hc = tong_cp_nc = tong_cp_dien = tong_cp = 0

    for ho in ho_list:
        nl_kg   = sum(p.trong_luong for p in ho.phieu_can_list)
        hc_lit  = sum(h.so_luong or 0 for h in ho.hoa_chat_list)
        cp_nl   = round(nl_kg * rate_mu,   0)
        cp_hc   = round(hc_lit * rate_hc,  0)
        cp_nc   = round(nl_kg * rate_nc,   0)
        cp_dien = round(nl_kg * rate_dien, 0)
        cp_tong = cp_nl + cp_hc + cp_nc + cp_dien

        tong_nl     += nl_kg
        tong_cp_nl  += cp_nl
        tong_cp_hc  += cp_hc
        tong_cp_nc  += cp_nc
        tong_cp_dien+= cp_dien
        tong_cp     += cp_tong

        rows.append({
            "ngay":     ho.ngay.strftime("%d/%m/%Y"),
            "ma_ho":    ho.ma_ho,
            "san_pham": ho.san_pham_du_kien or "",
            "so_xe":    len(ho.phieu_can_list),
            "nl_kg":    nl_kg,
            "hc_lit":   hc_lit,
            "cp_nl":    cp_nl,
            "cp_hc":    cp_hc,
            "cp_nc":    cp_nc,
            "cp_dien":  cp_dien,
            "cp_tong":  cp_tong,
            "cp_per_kg": round(cp_tong / nl_kg, 0) if nl_kg else 0,
        })

    return {
        "tu_ngay": tu_ngay, "den_ngay": den_ngay,
        "tong_nl_kg":    tong_nl,
        "tong_cp":       tong_cp,
        "cp_per_kg":     round(tong_cp / tong_nl, 0) if tong_nl else 0,
        "breakdown": {
            "nguyen_lieu": tong_cp_nl,
            "hoa_chat":    tong_cp_hc,
            "nhan_cong":   tong_cp_nc,
            "dien_nang":   tong_cp_dien,
        },
        "rows": rows,
    }


@report_router.get("/dashboard")
async def dashboard_stats(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    hd_sx  = await db.execute(select(func.count(HopDong.id)).where(HopDong.trang_thai == "dangsanxuat"))
    ho_xl  = await db.execute(select(func.count(HoChua.id)).where(HoChua.trang_thai == "dangxuly"))
    thung_say = await db.execute(select(func.count(ThungSay.id)).where(ThungSay.trang_thai == "dangxay"))
    kien_kho  = await db.execute(select(func.count(KienBanh.id)).where(KienBanh.trang_thai == "nhapkho"))
    pc_cho    = await db.execute(select(func.count(PhieuCan.id)).where(PhieuCan.trang_thai == "choduyet"))
    tot_usd   = await db.execute(select(func.sum(HopDong.gia_tri_usd)))
    return {
        "hd_dang_sx": hd_sx.scalar() or 0,
        "ho_dang_xl": ho_xl.scalar() or 0,
        "thung_dang_say": thung_say.scalar() or 0,
        "kien_nhap_kho": kien_kho.scalar() or 0,
        "phieu_can_cho_duyet": pc_cho.scalar() or 0,
        "tong_gia_tri_usd": float(tot_usd.scalar() or 0),
    }


# ════════════════════════════════════════════════════════
# SETTINGS
# ════════════════════════════════════════════════════════
settings_router = APIRouter(prefix="/settings", tags=["Cài đặt"])

@settings_router.get("", response_model=List[SettingOut])
async def get_settings(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    r = await db.execute(select(SystemSetting))
    return r.scalars().all()

@settings_router.put("/{key}", response_model=SettingOut)
async def upsert_setting(key: str, body: SettingUpsert, db: AsyncSession = Depends(get_db), _=Depends(require_roles("admin"))):
    r = await db.execute(select(SystemSetting).where(SystemSetting.key == key))
    s = r.scalar_one_or_none()
    if s:
        s.value = body.value
        if body.mo_ta: s.mo_ta = body.mo_ta
    else:
        s = SystemSetting(key=key, value=body.value, mo_ta=body.mo_ta)
        db.add(s)
    await db.flush()
    return s


# ════════════════════════════════════════════════════════
# VẬT TƯ THEO CA
# ════════════════════════════════════════════════════════
vattu_router = APIRouter(prefix="/vat-tu-ca", tags=["Vật tư ca"])

@vattu_router.get("", response_model=List[VatTuCaOut])
async def list_vattu_ca(
    ngay_tu: Optional[str] = Query(None),
    ngay_den: Optional[str] = Query(None),
    ca: Optional[str] = Query(None),
    vu_san_xuat_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    q = select(VatTuCa).order_by(VatTuCa.ngay.desc(), VatTuCa.id.desc())
    if ngay_tu:
        q = q.where(VatTuCa.ngay >= datetime.fromisoformat(ngay_tu))
    if ngay_den:
        q = q.where(VatTuCa.ngay <= datetime.fromisoformat(ngay_den).replace(hour=23, minute=59))
    if ca:
        q = q.where(VatTuCa.ca == ca)
    if vu_san_xuat_id:
        q = q.where(VatTuCa.vu_san_xuat_id == vu_san_xuat_id)
    r = await db.execute(q)
    return r.scalars().all()

@vattu_router.post("", response_model=VatTuCaOut, status_code=201)
async def create_vattu_ca(
    body: VatTuCaCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    row = VatTuCa(**body.model_dump())
    db.add(row)
    await db.flush()
    return row

@vattu_router.put("/{rid}", response_model=VatTuCaOut)
async def update_vattu_ca(
    rid: int, body: VatTuCaCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    r = await db.execute(select(VatTuCa).where(VatTuCa.id == rid))
    row = r.scalar_one_or_none()
    if not row: raise HTTPException(404, "Không tìm thấy bản ghi vật tư ca")
    for k, v in body.model_dump().items(): setattr(row, k, v)
    return row

@vattu_router.delete("/{rid}", response_model=MsgResponse)
async def delete_vattu_ca(
    rid: int,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "ql_sx")),
):
    r = await db.execute(select(VatTuCa).where(VatTuCa.id == rid))
    row = r.scalar_one_or_none()
    if not row: raise HTTPException(404, "Không tìm thấy bản ghi vật tư ca")
    await db.delete(row)
    return {"message": "Đã xóa"}
