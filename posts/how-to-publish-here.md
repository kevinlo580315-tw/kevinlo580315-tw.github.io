# 30 秒發佈新作品：這個個人創作網站的維護筆記

這個網站刻意設計成**零建置門檻的純靜態架構**（HTML + CSS + Vanilla JS + Markdown），不需要安裝複雜的前端框架，就能在 GitHub Pages 上快速載入與更新。

## 新增一篇作品或日誌的 2 個步驟

### 步驟 1：新增 Markdown 檔案
在儲存庫的 `posts/` 資料夾裡新增一個 `.md` 檔案，例如 `posts/my-first-story.md`，用一般的 Markdown 寫內容。

### 步驟 2：在 `data/content.json` 登記一筆資料
打開 `data/content.json`，在 `entries` 陣列的最上方加入一筆紀錄：

```json
{
  "slug": "my-first-story",
  "title": "你的作品或文章標題",
  "date": "2026-12-23",
  "category": "writing",
  "featured": true,
  "readTime": "4 分鐘閱讀",
  "tags": ["創作", "隨筆"],
  "summary": "一句話介紹這篇內容，會顯示在首頁卡片上。",
  "file": "./posts/my-first-story.md"
}
```

## 可用的分類代碼（`category`）

- `writing`：文字寫作
- `audio-video`：聲音與影音
- `visual`：視覺設計
- `tech`：AI 與技術

儲存並 Commit 推上 `main` 分支後，約 1 分鐘內網站就會自動更新上線！
