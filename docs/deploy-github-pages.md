# 部署到 GitHub Pages

1. 在 GitHub 建立新的 repository（可設為 Public；GitHub Pages 免費方案需 Public）。
2. 上傳 `future-me-2035` 資料夾內的**所有檔案**（`index.html` 必須在 repository 根目錄）。
   - 網頁上傳：repository 頁面 → Add file → Upload files → 拖曳全部檔案 → Commit。
   - 或使用指令：
     ```bash
     git init && git add . && git commit -m "Future Me 2035"
     git branch -M main
     git remote add origin https://github.com/<你的帳號>/<repo>.git
     git push -u origin main
     ```
3. Settings → Pages → Build and deployment → Source 選「Deploy from a branch」，Branch 選 `main`、資料夾 `/ (root)` → Save。
4. 約 1–3 分鐘後頁面上方會顯示網址：`https://<你的帳號>.github.io/<repo>/`。
5. 更新內容：修改檔案後再次 commit／push，Pages 會自動更新。若瀏覽器顯示舊版，按 Ctrl＋F5（macOS：Cmd＋Shift＋R）強制重新整理。

注意：網站為純靜態，無後端、無 API Key，不需要任何環境變數或建置步驟。學生資料只存在各自的瀏覽器，不會上傳到 GitHub。
