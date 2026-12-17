# adv-schedule（生產排程整合系統）— Claude Code 工作說明

> 這份放在 repo 根目錄，Claude Code 每次開這個專案都會先讀。
> 詳細的功能規格、資料欄位、待辦事項在 `docs/HANDOFF-2026-11.md`；預排客訂 SOP 在 `docs/SOP-預排客訂.md`。
> 整理日期：2026-11-24（以 GitHub main 2a77fe0「11/16 17:07」為準）；2026-12-07 預排客訂畫面整理後更新（見 HANDOFF 3.8）

---

## 1. 跟使用者合作的方式（最重要，先讀）

- **一律用繁體中文回覆**。直接、精簡、講結論；不要客套、不要附和。
- **每次提方案都附「反方意見」**（這樣做的風險、限制、會壞掉的情況）。
- **問問題前先附圖**：每個問題先給現在的畫面、各個選項的畫面（截圖或示意圖），再問。
- 使用者是公司負責人兼品保，**不寫程式**，都用瀏覽器操作；Claude 是唯一的工程師。
- **改系統的流程：先預覽 → 等使用者回「OK」→ 才正式修改並推上 GitHub。**
  - 預覽＝畫面截圖或清楚的文字說明（改哪裡、長什麼樣、會影響什麼）。
  - 使用者已授權 Claude 直接改程式並推到 GitHub（不用再讓使用者自己上傳檔案）。
  - 推之前一定先 `npm run build` 確認沒錯；推到 `main` 後 Vercel 1～2 分鐘自動上線。
  - 上線後請使用者按 F5（必要時 Ctrl+F5）確認。
- **畫面文字給工廠同仁看**：白話、短句，用他們習慣的詞（預排客訂、排入行程、桶、包、袋、箱、併櫃、代工、非常規包裝…）。按鈕、欄位的 `aria-label` 也用中文。
- **改到「客訂管理 → 預排客訂」相關畫面，要同步更新 SOP**（見第 7 節）。
- 刪資料、改設定、清空這類**不能回復的操作先問**。根目錄的舊檔也是先問再刪。

---

## 2. 系統概要

| 項目 | 內容 |
|---|---|
| 網址 | https://adv-schedule.vercel.app |
| GitHub | `NaturalVegetarian/adv-schedule`（branch `main`，push 後 Vercel 自動部署） |
| 技術 | React 18 + Vite 5 + `@supabase/supabase-js` 2（沒有其他套件） |
| Supabase | 公司共用專案 `nature-veg-system`（ref `gxpcnasitosnjgcxemcm`），本系統資料表前綴 `adv_` |
| 環境變數 | `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`（要用 legacy JWT 格式 `eyJ…`，不是 `sb_publishable_…`） |
| 入口網站 | https://company-portal-dusky.vercel.app（repo `NaturalVegetarian/company-portal`） |

頁籤（`src/App.jsx` 的 `TABS`）：

| 頁籤 | 檔案 | 負責科 |
|---|---|---|
| ① 銷售計畫 | `src/pages/SalesPage.jsx` | 銷貨科 |
| ② 庫存狀況 | `src/pages/InventoryPage.jsx` | 成品倉庫管理科 |
| ③ 生產排程 | `src/pages/SchedulePage.jsx` | 生產排程科 |
| 客訂管理 | `src/pages/OrdersPage.jsx` | 各科（依流程分頁） |
| 領料工具 | `src/pages/PickingPage.jsx` | — |

---

## 3. 檔案地圖

| 檔案 | 內容 |
|---|---|
| `src/App.jsx` | 頁籤、登入（入口 SSO＋帳密登入）、右上「👤 姓名 · 角色」、登出、返回入口 |
| `src/pages/OrdersPage.jsx`（約 2500 行） | 客訂管理：流程分頁、卡片、新增／改單表單、確認訂單、排入行程、定出貨日、Google 日曆、異常狀態、SOP 入口 |
| `src/pages/PreorderSop.jsx` | 預排客訂 SOP（系統內閱讀器），`SOP_REVISIONS` 決定「更新日期」 |
| `src/pages/SchedulePage.jsx`（約 1400 行） | 生產排程表、非常規包裝、客訂出貨／扣除、🏭 代工清單、⚙ 每桶幾包、⚙ 袋→包換算、生產 Google 日曆 |
| `src/pages/SalesPage.jsx` | 銷售計畫；`export flavorGroups()`（口味清單，其他頁也用） |
| `src/lib/flavors.js` | 日期工具、`DEFAULT_MAIN`／`DEFAULT_SUB` 口味、`DEFAULT_PPB` 每桶幾包預設 |
| `src/lib/pageSave.jsx` | `adv_page_config` 讀寫（`loadPage`／`savePage`／`savePageData`）、`adv_adjust_log` 調整紀錄 |
| `src/lib/supabase.js` | Supabase client（不要改它的設定，資料讀寫都靠它） |
| `public/sop/*.png` | SOP 截圖 14 張（網址 `/sop/xxx.png`） |

**注意：**
- 根目錄的 `PickingPage.jsx`、`SalesPage.jsx`、`SchedulePage.jsx`、`supabase.js`、`download` 是以前誤傳的舊檔，跟 `src/` 裡的不一樣，build 沒用到。**要清掉先問使用者。**
- `supabase_setup.sql` 是最早的版本：裡面的 `adv_orders` 沒有 `cs`、`pack`、`weight_per_bag` 等欄位，也沒有 `adv_page_config`、`adv_schedule_config`、`adv_adjust_log`。**以實際資料庫為準**，不要拿這個檔案重建資料表。

---

## 4. 資料

### `adv_orders`（一筆客訂）
常用欄位：`id`、`status`、`customer_name`、`item_name`、`quantity`（袋數）、`weight_per_bag`、`unit`、`box_type`、`items_per_box`、`box_count`、`target_date`（出貨日）、`scheduled_date`（排程生產日）、`notes`、`created_by`、`pack`（jsonb 包材）、`cs`（jsonb 流程／客服資料）。
（另有 camelCase 的 generated 欄位如 `customerName`、`targetDate`，程式兩種都會讀。）

**`status` 流程**：`preorder` 預排客訂（客戶服務科）→ `pending` 等待排程（生產排程科）→ `packaging` 包材準備（原物料倉庫管理科）→ `scheduled` 完成備貨（包裝科）→ `invoicing` 打單出貨（銷貨科，2026-12-17 新增：照實際備貨數量通知客人、打銷貨單；「🚚 等你定出貨日」也在這一頁上方）→ `prepared` 確認出貨（出貨交運科）→ `shipped` 完成出貨。`cancelled`＝未成交（不刪除，可恢復）。

**`cs`（jsonb）**：不是資料庫欄位的東西都放這裡。完整說明見 HANDOFF 第 4 節，常用的：
`payDate` 付款日、`leadDays`、`due` 交期、`terms` 結帳方式（`prepay`／`fixed`）、`merge` 併櫃、`arrive` 到貨日、`prodFrom`／`prodTo` 客戶指定生產區間、`prodHint` 大概什麼時候做、`qtyApprox` 數量是大概的、`barrels` 桶數、`owner`、`logs` 追蹤紀錄、`next` 下次追蹤日、`confirmedAt/By`、`lostAt/By/Reason`、`receivedAt`、`prodCalAt/Date`。

### 設定與排程
| 位置 | 內容 |
|---|---|
| `adv_page_config` id=`orders` | `{ itemSpecs, places, custTerms }`：品項固定規格（含 `oem` 代工品）、併櫃地點、客戶平常的結帳方式 |
| `adv_page_config` id=`yield` | 每桶幾包 `{ 口味: 包數 }`（蓋過 `DEFAULT_PPB`） |
| `adv_page_config` id=`convert` | 袋→包換算 `{ baseG: 800, rules: [{ f, g, p }] }` |
| `adv_page_config` id=`sales`／`inventory`／`pack` | 銷售計畫、庫存狀況、包裝設定 |
| `adv_schedule_config` id=`default` | `sch_data`（生產列；扣除列 `kind:'out'`；生產列 `also[]`＝非常規包裝）、`rules`、`veg_data`、`extra_rules`、`bi`、`start_date` |
| `adv_adjust_log` | 調整紀錄（哪一頁改了什麼） |

---

## 5. 重要商業規則（寫程式時要守）

- **庫存單位是「包」**：1 包＝800g（大包）。營業用 5250g 一袋＝6.5 包；400g＝0.5 包；其他重量＝g ÷ 800。可在生產排程頁 ⚙ 袋→包換算加固定規則（口味＋重量＝幾包）。
- **每桶幾包**：`DEFAULT_PPB`＋生產排程頁「⚙ 各品項產量（每桶幾包）」的設定。
- **交期**＝付款日＋20 個工作天（`LEAD_DAYS`）。**併櫃**：出貨日＝併櫃日前 2 個工作天（`MERGE_LEAD`）。
- **結帳方式**：每張單 `cs.terms`；沒選就帶客戶平常的（`custTerms`）。里仁＝固定結帳（不用付款日）；外銷、其他代工＝先付款（收到款才排生產）。
- **代工**：客戶先講大概（例：月底）→ 新增時記 `cs.prodHint`；給了幾號～幾號 → 「確認訂單」時填 `cs.prodFrom/prodTo`；生產排程科在區間內排。
- **非常規包裝**：生產那天要做的特殊包裝，扣庫存扣在那一列的入庫日；同一筆客訂只扣一次（最早那天）。
- **生產排程每週五定案，排到下下週四**；下週排程原則上不再動。
- **領料工具**（`PickingPage.jsx`）：上面選「本次應排程日」，只能選禮拜五（預設＝今天以前最近的禮拜五；禮拜一才排也選上週五），從它後面的週一往後推。12/4（五）→ 生產工單 12/11～12/17（下週五～下下週四）；乾粉、包材 12/7～12/11；冷藏、常溫 12/8～12/14；冷凍 12/9～12/15；添加物＝生產日前一天（12/10～12/16）。
- **Google 日曆**只是打開「新增活動」頁面，資料改了日曆不會自動更新（要請使用者手動改）。格式見 HANDOFF 第 5 節。

---

## 6. 測試與上線檢查

- repo 裡**沒有自動測試**。之前在雲端環境用 Playwright＋假資料庫跑過 24 組、600 多項檢查，那個環境已經清掉（做法見 HANDOFF 第 8 節，需要時可重建到 `tests/`）。
- 每次推之前最少：`npm install`（第一次）→ `npm run build` 要過。
- 改到畫面：用 `npm run dev` 或 `npm run preview` 開起來看，截圖給使用者確認（預覽）。
- 測試選元素優先用中文 `aria-label` 和 class（例如 `.op-pay`、`.op-terms`、`.op-arrive`、`.op-barrels`、`.op-sop-bar`、`.op-save`、`.op-save-next`、`.op-form-delete`、`.cs-today`、`.cs-ship-todo`）。

---

## 7. SOP 要跟著系統改

改到「預排客訂／確認訂單／結帳方式／到貨日／代工」這些客服會用到的畫面時：
1. 改 `src/pages/PreorderSop.jsx` 的文字。
2. 重拍有變的截圖放 `public/sop/`（2 倍解析度、壓成 256 色 PNG，檔名照舊或新增，`IMG` 表要填尺寸）。
3. `SOP_REVISIONS` 最上面加一筆（日期＋改了什麼），「更新日期」會自動跟著變。
4. 同步改 `docs/SOP-預排客訂.md`，並提醒使用者 Claude 上那份 SOP 文件也要同步（連結在 HANDOFF）。

---

## 8. 相關系統

- **公司入口 company-portal**：提供 SSO（入口 `SSO_SYSTEMS` 白名單要有 `https://adv-schedule.vercel.app`）。細節見 HANDOFF 第 2 節與 `company-portal/CLAUDE.md`。
- 同一個 Supabase 還有其他系統（品質異常、採購、代墊款、蔬菜採購、水餃追蹤、蔬菜秤重、貼紙庫存…），**資料表都有前綴，不要動到別的前綴的表**。
