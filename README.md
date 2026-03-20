# 🎩 HHH Rubber — Hệ thống Quản lý Sản xuất Mủ Cao su

Hệ thống quản lý toàn diện cho dây chuyền sản xuất mủ cao su (cốm & latex):
phiếu cân xe → hồ tiếp nhận → thùng sấy → kiện/lô thành phẩm → kho → xuất hàng.

## 🏗️ Kiến trúc

```
┌─────────────────────────────────────────────┐
│                   Nginx :80                  │
│          (Reverse Proxy + Static)            │
└──────────┬───────────────────────┬──────────┘
           │ /api/*                │ /*
    ┌──────▼──────┐         ┌──────▼──────┐
    │  FastAPI    │         │  React SPA  │
    │  :8000      │         │  (Nginx)    │
    └──────┬──────┘         └─────────────┘
           │
    ┌──────▼──────┐   ┌─────────────┐
    │ PostgreSQL  │   │   Redis     │
    │  :5432      │   │   :6379     │
    └─────────────┘   └─────────────┘
```

## 🚀 Khởi động nhanh

```bash
# 1. Clone / giải nén project
cd hhh-rubber

# 2. Tạo file .env (chỉnh sửa nếu cần)
cp .env.example .env

# 3. Build & chạy
docker compose up -d --build

# 4. Chờ ~30s để seed data xong, rồi mở browser
open http://localhost
```

## 🔐 Tài khoản mặc định

| Username    | Password    | Vai trò         |
|-------------|-------------|-----------------|
| admin       | admin@2026  | Quản trị viên   |
| qlsx        | qlsx@2026   | QL Sản Xuất     |
| kinhdoanh   | kd@2026     | Kinh Doanh      |
| thukho      | kho@2026    | Thủ Kho         |
| canxe       | can@2026    | Nhân viên cân   |

## 📋 Chức năng

### ⚖️ Phiếu cân
- Kết nối API cân xe tự động (`POST /api/phieu-can/sync-api`)
- Nhập thủ công
- Hiển thị barcode visual
- Xác nhận & gán vào hồ

### 🏭 Sản xuất
| Bước | Mô tả |
|------|-------|
| Hồ tiếp nhận | Nhận mủ từ xe, pha trộn HC, bơm xuống mương |
| Thùng sấy | Cán → Băm → Sấy; 1 thùng từ nhiều hồ |
| Ra lò | Ghi nhận nhiệt độ, số lô tăng dần |
| Kiện/Lô | 1 Lô = 2 Kiện (A+B), 1 kiện = 36 bành × 33.33kg |

### 📋 Hợp đồng
- XK / NK / Nội địa Bán / Nội địa Mua
- Tự tính giá trị USD/VND
- Filter theo loại, trạng thái

### 🚢 Lịch hàng (5 tab)
- SI / Lịch tàu / Xuất hàng / Thanh toán / Complaint

### 🏪 Kho
- Phiếu nhập/xuất kho
- Tổng tồn kho theo sản phẩm

### 📊 Báo cáo sản xuất
- Mẫu IV: Sản lượng từng hồ
- Lọc theo khoảng thời gian

### ⚙️ Cài đặt
- Quản lý user & phân quyền 5 vai trò
- Thông tin công ty, vụ SX
- Thông số SX (số mương, hồ, thùng, bành)
- Cấu hình API cân xe

## 🔗 API Endpoints

```
GET  /api/docs            → Swagger UI
GET  /api/redoc           → ReDoc

POST /api/auth/login      → Đăng nhập
GET  /api/auth/me         → Thông tin user

GET  /api/san-pham        → Danh sách sản phẩm
GET  /api/qui-cach        → Danh sách qui cách
GET  /api/khach-hang      → Danh sách khách hàng
GET  /api/hoa-chat        → Danh sách hóa chất

GET  /api/hop-dong        → Hợp đồng
GET  /api/lich-hang       → Lịch hàng
GET  /api/phieu-can       → Phiếu cân
POST /api/phieu-can/sync-api → Đồng bộ từ API cân xe

GET  /api/ho-chua         → Hồ tiếp nhận
GET  /api/thung-say       → Thùng sấy
GET  /api/lo-san-xuat     → Lô/kiện thành phẩm
GET  /api/kho             → Kho

GET  /api/bao-cao/dashboard  → Dashboard stats
GET  /api/bao-cao/san-xuat   → Báo cáo SX
GET  /api/settings           → Cài đặt hệ thống
```

## 🔧 Cấu hình API Cân xe

Chỉnh trong `.env`:
```env
PHIEU_CAN_API_URL=http://192.168.1.100:8080/api/phieucan
PHIEU_CAN_API_KEY=your-key
```

API cân xe cần trả về JSON dạng:
```json
[
  {
    "id": "PC-001",
    "soXe": "52H-12345",
    "trongLuong": 4850,
    "hamLuong": 62.5,
    "thoiGian": "2026-03-12T07:15:00"
  }
]
```

## 📁 Cấu trúc thư mục

```
hhh-rubber/
├── docker-compose.yml
├── .env.example
├── Makefile
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py              # FastAPI entry
│       ├── core/
│       │   ├── config.py        # Settings
│       │   ├── database.py      # SQLAlchemy async
│       │   └── security.py      # JWT auth
│       ├── models/
│       │   └── all_models.py    # ORM models
│       ├── schemas/
│       │   └── all_schemas.py   # Pydantic schemas
│       ├── api/
│       │   └── routes.py        # All API routes
│       └── services/
│           └── seed.py          # Initial data seed
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx             # Router entry
│       ├── api/index.js         # Axios API client
│       ├── store/auth.js        # Zustand auth store
│       ├── components/
│       │   ├── ui.jsx           # Shared UI components
│       │   └── AppLayout.jsx    # App shell
│       └── pages/
│           ├── LoginPage.jsx
│           ├── DashboardPage.jsx
│           ├── HopDongPage.jsx
│           ├── PhieuCanPage.jsx
│           ├── SanXuatPage.jsx
│           ├── LichHangPage.jsx
│           └── OtherPages.jsx   # Kho, DanhMuc, CaiDat, BaoCao
└── nginx/
    └── nginx.conf
```

## 🛠️ Lệnh hữu ích

```bash
make up          # Khởi động toàn bộ
make down        # Dừng
make logs        # Xem logs
make logs-be     # Logs backend
make db-shell    # Vào PostgreSQL
make clean       # Xóa toàn bộ (cẩn thận!)
make docs        # Mở Swagger UI
```

## 🌐 Ports

| Service    | Port  | Mô tả              |
|------------|-------|--------------------|
| Nginx      | 80    | Entry point chính  |
| Backend    | 8000  | FastAPI (direct)   |
| PostgreSQL | 5432  | Database           |
| Redis      | 6379  | Cache              |
