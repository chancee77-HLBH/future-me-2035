# Future Me 2035｜AI 未來職涯實驗室

純前端（HTML/CSS/ES6/SVG）教學網站，無後端、無 API Key、無帳號。LocalStorage 僅在學生同意後儲存非敏感學習資料。

**線上版：https://chancee77-hlbh.github.io/future-me-2035/**

## 啟動
- **最簡單**：雙擊 `future-me-2035-offline.html` 或 `index.html`（兩者都是內嵌所有程式的單檔版）。
- **macOS**：`cd future-me-2035 && python3 -m http.server 8035` → 開 http://localhost:8035
- **Windows**：`cd future-me-2035` 然後 `py -m http.server 8035` → 開 http://localhost:8035
- **修改內容**：編輯 `source.html`、`css/`、`js/`（`source.html` 可透過本機伺服器直接預覽），再執行 `node build-single.js` 重新產生 `index.html` 與離線版；執行測試：`node tests/run-tests.js`

## 文件
- [教師手冊](docs/teacher-manual.md)
- [學生手冊](docs/student-manual.md)
- [兩節課流程](docs/lesson-plan.md)
- [GitHub Pages 部署](docs/deploy-github-pages.md)
- [完整測試報告](docs/test-report.md)

## 教師使用
網站一律以學生模式開啟；右上「學生模式」按鈕輸入教師密碼後切換為教師模式（更換密碼：`node set-password.js 新密碼`），右側面板有計時器、講稿、章節跳轉、字級、示範資料、重設模擬器、兩節課流程。詳見教師手冊。

## 測試摘要
單元測試 48/48 通過；桌面與手機寬度（375px）的所有頁面都實際操作過；單檔離線版已驗證。未測：實體 Chromebook／iPad、Edge／Safari／Firefox、實際列印、剪貼簿權限、螢幕報讀器。詳見測試報告。

## 已知限制
- 所有建議為「規則式模擬」，非真實 LLM；職業資料無薪資，未經線上查證之內容已標示。
- 資料只存在單一瀏覽器，換裝置不會同步；共用電腦下課前請清除資料。
- 教師密碼只能防止學生隨手切換，無法阻擋會使用開發者工具的人。
- 網站不連接任何 AI；「模擬開發介面」為流程播放，真正 AI 開發需使用外部工具。
- 部分瀏覽器以 file:// 開啟時可能限制 LocalStorage，此時進度無法保存但功能可用；建議用本機伺服器或 GitHub Pages。

## 未來擴充
- 教師端匯出班級彙整（需後端與個資／隱私審查）
- 由學校自行架設的 AI 代理伺服器，讓 Prompt 可在站內送出（API Key 只放伺服器端）
- 更多職業、人生事件與在地（台灣）產業案例，並附經查證的資料來源
- 英文版與多語系
- 匯出 PDF 學習歷程檔案
