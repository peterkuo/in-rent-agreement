# in-rent-agreement 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IN 11-Month Rent Check（中文：印度 11 個月租約與押金清單）
- **Slug / Repo**：`in-rent-agreement` / `peterkuo/in-rent-agreement`（預計）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 投遞標記 `data-region="IN"`）。
- **語系政策**：依 `webapp-kit/languages.md` (A) 類 Beta 期規範，產品內文 UI 提供 `hi`（印地文）+ `en`（英文），其餘首選語系回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印度地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-rent-agreement --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-rent-agreement
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成 `git init -b main` 與首版 `v001 · Beta` 乾淨本機提交；Local 測試清單已透過 `catalog.mjs --add in-rent-agreement "IN 11-Month Rent Check"` 登記。
- **待辦交接（GH 單線解耦）**：**待「GH 發布員」統一建倉（`peterkuo/in-rent-agreement`）、推送 `origin/main`、啟用 Pages（`main` `/` 根目錄）並投遞 `directory-queue`（附 `data-region="IN"` 與 `Beta` 標籤）**。本次開發對話依規範未執行 `gh repo create` 或 `git push`。
- **預計正式網址**：`https://peterkuo.github.io/in-rent-agreement/`

## 已測項目與結果
- `node tools/icons.mjs`：PASS（生成 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 五邦印花稅/押金/漲幅/Sec 194-IB 2% TDS 邊界單元測試、`(A)` 類 `hi`+`en` 語系回退、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-rent-agreement --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-rent-agreement`（含併發閘門槽位保護）：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）
- 無頭 Edge 深度互動與 Hit-Test（`390x844` 手機、切換 `hi` 印地文與 `mh`/12m/₹60k、清單勾選重載還原、`file://offline.html`）：ALL PASS（29 個可見按鈕全 ≥ 44×44px、0 溢位、0 遮擋）

## 免責與法規常數依據（2025–2026）
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規常數依據：
  - **Registration Act, 1908 s.17(1)(d)**：不超過 11 個月租約免強制中央登記；達 12 個月起須強制登記。
  - **各邦印花稅與強制電子登記**：MH Art. 36A（0.25% 含 10% 押金設算息，進位百盧比）＋ s.55 強制電子登記 ₹1,000；KA Art. 30（0.5%，最低 ₹500）；DL Art. 35（年租 2% 正式基準，附 11 個月實務 ₹100–₹500 e-Stamp 提醒）；TG Art. 31（0.4%）；TN Art. 35（1%）＋ TNRRRLT 2017 線上租賃登記。
  - **Model Tenancy Act, 2021**：住宅押金上限 2 個月參考線對照。
  - **Income Tax Act Sec 194-IB（Finance (No. 2) Act 2024）**：月租超過 ₹50,000 適用 2% TDS（2024 年 10 月起由 5% 調降為 2%）。

## 已知限制與下一步
- 本機開發與驗收已完成並封存；待 GH 發布員排隊建倉、推送與啟用 Pages。
- 未來轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:47:46.361Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-rent-agreement（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-rent-agreement/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-rent-agreement --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
