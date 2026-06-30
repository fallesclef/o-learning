#!/usr/bin/env bash
# O-Learning 更新部署腳本（在 VM 上執行）
# 用法: sudo bash deploy/deploy.sh

set -euo pipefail

APP_DIR="/var/www/o-learning"
SERVICE_NAME="o-learning"

if [[ "$EUID" -ne 0 ]]; then
  echo "請使用 sudo 執行"
  exit 1
fi

cd "$APP_DIR"

echo "==> 拉取最新程式碼..."
sudo -u www-data git pull

echo "==> 安裝依賴..."
sudo -u www-data npm ci

echo "==> 資料庫 migration..."
sudo -u www-data npx prisma generate
sudo -u www-data npx prisma migrate deploy

echo "==> 建置..."
sudo -u www-data npm run build

echo "==> 重啟服務..."
systemctl restart ${SERVICE_NAME}

echo "部署完成！"
