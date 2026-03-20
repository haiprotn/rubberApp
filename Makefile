.PHONY: up down build logs ps restart seed

# Khởi động toàn bộ hệ thống
up:
	cp -n .env.example .env || true
	docker compose up -d --build

# Chỉ khởi động không build lại
start:
	docker compose up -d

# Dừng
down:
	docker compose down

# Xem logs
logs:
	docker compose logs -f

logs-be:
	docker compose logs -f backend

logs-fe:
	docker compose logs -f frontend

# Trạng thái containers
ps:
	docker compose ps

# Build lại frontend (sau khi sửa code)
build-fe:
	docker compose build frontend
	docker compose up -d frontend

# Build lại backend
build-be:
	docker compose build backend
	docker compose up -d backend

# Restart service
restart:
	docker compose restart

# Xóa toàn bộ data (cẩn thận!)
clean:
	docker compose down -v
	docker system prune -f

# Kết nối vào PostgreSQL
db-shell:
	docker compose exec postgres psql -U hhh_user -d hhh_rubber

# Xem backend logs realtime
be-shell:
	docker compose exec backend bash

# Mở Swagger UI
docs:
	@echo "Swagger UI: http://localhost/api/docs"
	@echo "ReDoc:      http://localhost/api/redoc"
	@open http://localhost/api/docs 2>/dev/null || xdg-open http://localhost/api/docs 2>/dev/null || true
