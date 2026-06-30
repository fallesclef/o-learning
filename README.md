# O-Learning

互動式線上學習平台 (LMS) Demo，使用 Next.js、Prisma、SQLite 建置。

## 技術棧

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Prisma + SQLite
- bcryptjs
- YouTube IFrame Player API

## 快速開始

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)

## Demo 帳號

| 角色 | Email | 密碼 |
|------|-------|------|
| 管理員 | admin@example.com | admin123456 |
| 學員 | student@example.com | student123456 |

## 功能概覽

### 後台 (/admin)
- 儀表板統計
- 課程 / 影片 / 測驗點管理
- 學員帳號與課程權限
- 成績報表

### 前台 (/student)
- 已授權課程列表
- YouTube 影片播放（自訂控制介面）
- 互動測驗（影片暫停出題）
- 學習進度追蹤

## 指令

```bash
npm run dev        # 開發伺服器
npm run build      # 建置
npm run db:migrate # 執行 migration（開發）
npm run db:deploy  # 執行 migration（正式環境）
npm run db:seed    # 載入 seed 資料
npm run db:reset   # 重置資料庫並重新 seed
```

## GCP 部署（Compute Engine + SQLite）

保留 SQLite、使用 e2-micro 免費 VM 部署，詳見：

**[deploy/GCP.md](./deploy/GCP.md)**

快速流程：
1. 專案推上 GitHub
2. 建立 GCP e2-micro VM（Ubuntu，開放 HTTP）
3. SSH 進 VM 執行：`sudo bash deploy/setup-vm.sh https://github.com/你的帳號/o-learning.git`
4. 用瀏覽器開啟 `http://<VM外部IP>`
