#!/usr/bin/env bash
# O-Learning GCP VM 首次安裝腳本（在 VM 上以 root 或 sudo 執行）
# 用法: sudo bash deploy/setup-vm.sh <GitHub repo URL>
# 範例: sudo bash deploy/setup-vm.sh https://github.com/yourname/o-learning.git

set -euo pipefail

REPO_URL="${1:-}"
APP_DIR="/var/www/o-learning"
DATA_DIR="/var/lib/o-learning"
SERVICE_NAME="o-learning"

if [[ -z "$REPO_URL" ]]; then
  echo "用法: sudo bash deploy/setup-vm.sh <GitHub repo URL>"
  exit 1
fi

if [[ "$EUID" -ne 0 ]]; then
  echo "請使用 sudo 執行此腳本"
  exit 1
fi

echo "==> 安裝系統套件..."
apt-get update -qq
apt-get install -y -qq git curl nginx

echo "==> 安裝 Node.js 22..."
if ! command -v node &>/dev/null || [[ "$(node -v)" != v22* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
fi

echo "==> 建立目錄..."
mkdir -p "$APP_DIR" "$DATA_DIR"
chown -R www-data:www-data "$DATA_DIR"

echo "==> 克隆專案..."
if [[ -d "$APP_DIR/.git" ]]; then
  echo "專案目錄已存在，改為 git pull..."
  cd "$APP_DIR"
  sudo -u www-data git pull
else
  rm -rf "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
  chown -R www-data:www-data "$APP_DIR"
fi

cd "$APP_DIR"

if [[ ! -f .env ]]; then
  echo "==> 建立 .env..."
  cp .env.production.example .env
  SECRET=$(openssl rand -base64 32)
  sed -i "s|SESSION_SECRET=.*|SESSION_SECRET=\"$SECRET\"|" .env
  chown www-data:www-data .env
  echo "已自動產生 SESSION_SECRET"
else
  echo "==> .env 已存在，跳過"
fi

echo "==> 安裝依賴與建置..."
sudo -u www-data npm ci
sudo -u www-data npx prisma generate
sudo -u www-data npx prisma migrate deploy

if [[ ! -f "$DATA_DIR/dev.db" ]]; then
  echo "==> 首次部署，載入 seed 資料..."
  sudo -u www-data npm run db:seed
else
  echo "==> 資料庫已存在，跳過 seed"
fi

sudo -u www-data npm run build

echo "==> 設定 systemd 服務..."
cp deploy/o-learning.service /etc/systemd/system/${SERVICE_NAME}.service
systemctl daemon-reload
systemctl enable ${SERVICE_NAME}
systemctl restart ${SERVICE_NAME}

echo "==> 設定 Nginx..."
cp deploy/nginx-o-learning.conf /etc/nginx/sites-available/${SERVICE_NAME}
ln -sf /etc/nginx/sites-available/${SERVICE_NAME} /etc/nginx/sites-enabled/${SERVICE_NAME}
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo ""
echo "============================================"
echo "  O-Learning 安裝完成！"
echo "============================================"
echo "  應用狀態: systemctl status ${SERVICE_NAME}"
echo "  查看日誌: journalctl -u ${SERVICE_NAME} -f"
echo "  資料庫:   ${DATA_DIR}/dev.db"
echo ""
echo "  請在 GCP Console 防火牆開放 TCP 80"
echo "  瀏覽器開啟: http://<VM外部IP>"
echo ""
echo "  Demo 帳號:"
echo "    管理員: admin@example.com / admin123456"
echo "    學員:   student@example.com / student123456"
echo "============================================"
