# GCP Compute Engine 部署指南（路線 A）

使用 **e2-micro 免費 VM** 部署 O-Learning，保留 SQLite，無需改資料庫。

## 架構

```
瀏覽器 → GCP 防火牆 (80) → Nginx → Next.js (3000) → SQLite (/var/lib/o-learning/dev.db)
```

## 事前準備

1. [Google Cloud](https://console.cloud.google.com/) 帳號（新帳號有 $300 / 90 天試用額度）
2. 專案已推上 **GitHub**（公開或私有 repo 皆可）
3. 本機確認可建置：`npm run build`

---

## 步驟一：建立 VM

1. 進入 GCP Console → **Compute Engine** → **VM instances** → **Create instance**
2. 建議設定：

| 項目 | 建議值 |
|------|--------|
| Name | `o-learning` |
| Region | `us-west1` / `us-central1` / `us-east1`（e2-micro 永久免費區域） |
| Machine type | `e2-micro`（1 vCPU, 1 GB RAM） |
| Boot disk | Ubuntu 22.04 LTS，10–20 GB |
| Firewall | ✅ Allow HTTP traffic |

3. 點 **Create**

> **注意**：e2-micro 永久免費僅限特定美國區域，且每個帳號 1 台。其他區域可能收費。

---

## 步驟二：SSH 連線到 VM

在 GCP Console 點 VM 旁的 **SSH**，或使用本機：

```bash
gcloud compute ssh o-learning --zone=us-central1-a
```

（zone 依你建立的為準）

---

## 步驟三：首次安裝

在 VM 上執行（將 URL 換成你的 GitHub repo）：

```bash
curl -fsSL https://raw.githubusercontent.com/你的帳號/o-learning/main/deploy/setup-vm.sh -o setup-vm.sh
# 若 repo 尚未推送，可先 git clone 後在專案目錄執行：
sudo bash deploy/setup-vm.sh https://github.com/你的帳號/o-learning.git
```

或手動 clone 後執行：

```bash
git clone https://github.com/你的帳號/o-learning.git /tmp/o-learning
cd /tmp/o-learning
sudo bash deploy/setup-vm.sh https://github.com/你的帳號/o-learning.git
```

安裝腳本會自動：
- 安裝 Node.js 22、Nginx、Git
- 克隆程式到 `/var/www/o-learning`
- 建立 `.env` 與隨機 `SESSION_SECRET`
- 執行 Prisma migration + seed
- 建置 Next.js
- 設定 systemd 開機自啟
- 設定 Nginx 反向代理

---

## 步驟四：開啟網站

1. 在 GCP Console 查看 VM 的 **外部 IP (External IP)**
2. 確認防火牆已開放 **TCP 80**（建立 VM 時勾選 Allow HTTP，或到 VPC → Firewall 新增）
3. 瀏覽器開啟：`http://<外部IP>`

### Demo 帳號

| 角色 | Email | 密碼 |
|------|-------|------|
| 管理員 | admin@example.com | admin123456 |
| 學員 | student@example.com | student123456 |

---

## 步驟五：之後更新程式

本地 push 到 GitHub 後，在 VM 執行：

```bash
cd /var/www/o-learning
sudo bash deploy/deploy.sh
```

---

## 常用維運指令

```bash
# 查看服務狀態
sudo systemctl status o-learning

# 查看即時日誌
sudo journalctl -u o-learning -f

# 手動重啟
sudo systemctl restart o-learning

# 資料庫位置（備份用）
ls -la /var/lib/o-learning/dev.db
```

### 備份資料庫

```bash
sudo cp /var/lib/o-learning/dev.db /var/lib/o-learning/dev.db.backup.$(date +%Y%m%d)
```

---

## 綁定網域與 HTTPS（選用）

1. 將網域 A record 指向 VM 外部 IP
2. 編輯 Nginx 設定：

```bash
sudo nano /etc/nginx/sites-available/o-learning
# 將 server_name 改成你的網域
sudo nginx -t && sudo systemctl reload nginx
```

3. 安裝免費 SSL（Let's Encrypt）：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 費用說明

| 項目 | 免費額度 | 說明 |
|------|----------|------|
| e2-micro VM | 1 台/月（特定美國區） | 永久免費層 |
| 外部 IP | 1 個靜態 IP 在運行中 VM 上免費 | 閒置 IP 可能收費 |
| 流量 | 每月 1 GB 出站（北美） | Demo 通常夠用 |
| 硬碟 | 30 GB 標準永久免費 | 10 GB 開機碟在額度內 |

超出免費額度或選錯區域可能產生費用，請在 GCP **Billing** 設定預算提醒。

---

## 疑難排解

### 網站無法開啟
- 檢查防火牆是否開放 TCP 80
- `sudo systemctl status o-learning`
- `sudo systemctl status nginx`
- `curl http://localhost:3000`

### 建置失敗（記憶體不足）
e2-micro 只有 1GB RAM，建置時可能 OOM。解法：

```bash
# 建立 2GB swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# 再執行建置
cd /var/www/o-learning
sudo -u www-data npm run build
sudo systemctl restart o-learning
```

### 資料庫權限問題

```bash
sudo chown -R www-data:www-data /var/lib/o-learning
```
