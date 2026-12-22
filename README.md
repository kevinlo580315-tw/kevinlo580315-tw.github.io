# Kevin 創作誌（`kevinlo580315-tw.github.io`）

這是 Kevin 的個人創作網站與作品集，使用純靜態 HTML / CSS / JavaScript 打造並託管於 **GitHub Pages**。

🌐 **網站網址**：https://kevinlo580315-tw.github.io

---

## 網站結構

```text
kevinlo580315-tw.github.io/
├── index.html          # 主頁結構
├── styles.css          # 紙本誌風格設計系統（支援深淺色切換）
├── app.js              # 分類篩選、搜尋與內建 Markdown 閱讀器
├── data/
│   └── content.json    # 作品與文章清單（新增內容只需編輯這裡）
├── posts/              # 所有公開文章與作品介紹的 Markdown 原檔
├── assets/             # 網站插畫與配圖
└── .nojekyll           # 讓 GitHub Pages 直接提供靜態檔
```

---

## 如何新增一篇文章或作品

1. 在 `posts/` 資料夾新增一個 `.md` 檔案（例如 `posts/new-work.md`）。
2. 打開 `data/content.json`，在 `entries` 最上方新增對應的項目：
   - `category` 可填入：`writing`（文字寫作）、`audio-video`（聲音與影音）、`visual`（視覺設計）、`tech`（AI 與技術）。
3. Commit 並 Push 到 `main` 分支，等待約 1 分鐘即可在網站上看到更新。

> 小技巧：在 GitHub 網頁版直接按鍵盤 `.`（句點鍵），就能在瀏覽器裡直接新增文章與修改 `data/content.json`，完全免裝軟體。
