import { useEffect, useRef } from 'react'

// 預排客訂 SOP（快速上手）：客訂管理 →「預排客訂」分頁，搜尋框右邊的「📖 SOP」打開
// 截圖放在 public/sop/（網址 /sop/…）。流程或畫面有改：重拍截圖，並在 SOP_REVISIONS 最上面加一行，更新日期會跟著變
export const SOP_REVISIONS = [
  { date: '2026-12-18', note: '排程看到貨日：等待排程、生產排程頁的代工清單照到貨日排，14 天內要到還沒排會提醒；排入行程寫到貨日、日期要自己選；確認訂單時「約」的量可以改、可以取消「約」' },
  { date: '2026-12-18', note: '預排客訂：同品項好幾批合成一張「分批卡」（照到貨日排、一個客服追蹤、一次確認）；代工品客戶說「1 批」可以帶上次的量' },
  { date: '2026-12-18', note: '新增客訂：代工品也在品項清單；可以填到貨日；客戶已確定就勾「✅ 客戶已經確定要了」直接進等待排程；同品項分批到貨按「＋ 加一批」' },
  { date: '2026-12-17', note: '「等你定出貨日」搬到新的「打單出貨」分頁（銷貨科：完成備貨後通知客人、打銷貨單，再交給出貨交運科）' },
  { date: '2026-12-07', note: '畫面整理：新增只填客戶、品項、數量、預計出貨日，按一次「存檔」就好（同一個客戶多個品項按「＋ 存好，再加一個品項」）；到貨日、結帳方式、付款日、併櫃改到「確認訂單」才填；刪除移到「改單」最下面；上方改成「今天」一行和「🚚 等你定出貨日」，每月成效收到最下面' },
  { date: '2026-11-16', note: '到貨日：確認訂單、定出貨日可以填到貨日，Google 日曆寫「里仁出貨11/30到貨」' },
  { date: '2026-11-16', note: '結帳方式：每張單選「先付款／固定結帳」；先付款沒付款，卡片標「等付款」' },
  { date: '2026-11-16', note: '代工：生產區間改在「確認訂單」時填；新增只記「大概什麼時候做」' },
  { date: '2026-11-16', note: '初版：新增、記一筆追蹤、確認訂單、未成交；代工的生產區間與約略數量' },
]
export const SOP_UPDATED = SOP_REVISIONS[0].date
export const sopDate = iso => String(iso || '').replace(/-/g, '/')

const C = { main: '#0e7490', dark: '#164e63', soft: '#ecfeff', line: '#a5f3fc', text: '#1e293b', sub: '#64748b' }

// 截圖：檔名 → 原始像素（2 倍圖，顯示寬度＝一半）
const IMG = {
  'preorder-01-overview.png': [1600, 800],
  'preorder-02-form-top.png': [944, 1126],
  'preorder-03-form-bottom.png': [944, 1316],
  'preorder-04-card.png': [952, 832],
  'preorder-05-followup.png': [900, 734],
  'preorder-06-confirm.png': [840, 1366],
  'preorder-07-lost.png': [720, 718],
  'preorder-08-oem-card.png': [952, 682],
  'preorder-09-oem-list.png': [1600, 419],
  'preorder-10-oem-new.png': [856, 258],
  'preorder-11-oem-confirm.png': [840, 1584],
  'preorder-12-oem-pending.png': [956, 464],
  'preorder-13-terms.png': [856, 328],
  'preorder-14-waitpay.png': [956, 380],
  'preorder-15-direct-batches.png': [896, 760],
  'preorder-16-batch-card.png': [1556, 1044],
  'preorder-17-batch-confirm.png': [820, 1236],
}

const SECTIONS = [
  ['sop-what', '流程'],
  ['sop-new', '1 新增'],
  ['sop-log', '2 追蹤'],
  ['sop-ok', '3 確認訂單'],
  ['sop-pay', '結帳方式'],
  ['sop-lost', '4 未成交'],
  ['sop-oem', '代工'],
  ['sop-faq', '常見問題'],
]

const H = ({ id, children }) => (
  <h3 id={id} style={{ scrollMarginTop: 118, fontSize: 19, fontWeight: 900, color: C.dark, margin: '30px 0 10px', paddingBottom: 6, borderBottom: `2px solid ${C.line}` }}>{children}</h3>
)
const P = ({ children, style }) => <p style={{ margin: '0 0 10px', lineHeight: 1.75, ...style }}>{children}</p>
const Ol = ({ items, start }) => (
  <ol start={start} style={{ margin: '0 0 12px', paddingLeft: 24, lineHeight: 1.75 }}>
    {items.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}
  </ol>
)
const Ul = ({ items }) => (
  <ul style={{ margin: '0 0 12px', paddingLeft: 22, lineHeight: 1.75 }}>
    {items.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}
  </ul>
)
const Shot = ({ src, alt, cap }) => {
  const [w, h] = IMG[src] || [800, 500]
  return (
    <figure style={{ margin: '8px 0 18px', textAlign: 'center' }}>
      {/* 點圖開新分頁看原尺寸（手機上圖太小時用） */}
      <a href={`/sop/${src}`} target="_blank" rel="noopener noreferrer" title="點圖放大">
        <img src={`/sop/${src}`} alt={alt} width={w} height={h} loading="lazy" style={{ width: '100%', maxWidth: Math.round(w / 2), height: 'auto', border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff', cursor: 'zoom-in' }} />
      </a>
      <figcaption style={{ fontSize: 14, color: C.sub, marginTop: 6, lineHeight: 1.6 }}>{cap}</figcaption>
    </figure>
  )
}
const Table = ({ head, rows }) => (
  <div style={{ overflowX: 'auto', margin: '4px 0 14px' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14.5, lineHeight: 1.6 }}>
      <thead>
        <tr>{head.map(t => <th key={t} style={{ textAlign: 'left', background: C.soft, color: C.dark, padding: '8px 10px', borderBottom: `2px solid ${C.line}`, whiteSpace: 'nowrap' }}>{t}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j} style={{ padding: '8px 10px', borderBottom: '1px solid #e2e8f0', verticalAlign: 'top', fontWeight: j === 0 ? 700 : 400 }}>{c}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
)

// 流程圖：電腦一列、手機直排
const Flow = () => (
  <div className="sop-flow" aria-label="預排客訂流程">
    <div className="sop-node">① 新增客訂<small>客戶一問就先建一筆</small></div>
    <div className="sop-arr" aria-hidden="true">→</div>
    <div className="sop-node">② 記一筆追蹤<small>每次聯絡都記，排下次追蹤日；還沒確定就再追</small></div>
    <div className="sop-arr" aria-hidden="true">→</div>
    <div className="sop-q">客戶確定了？</div>
    <div className="sop-arr" aria-hidden="true">→</div>
    <div className="sop-split">
      <div className="sop-node sop-yes"><span className="sop-tag">確定了</span>③ 確認訂單<small>轉到「等待排程」，生產排程科排生產</small></div>
      <div className="sop-node"><span className="sop-tag sop-tag-no">不要了</span>④ 未成交<small>收到最下面「未成交紀錄」，可恢復</small></div>
    </div>
  </div>
)

export default function PreorderSop({ onClose }) {
  const box = useRef(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden' // 背後的客訂清單不要跟著捲
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [])
  const go = id => box.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div ref={box} className="sop-overlay" role="dialog" aria-modal="true" aria-label="預排客訂 SOP" onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(15,23,42,.55)', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <style>{`
        .sop-flow { display: flex; align-items: center; gap: 6px; margin: 10px 0 18px; }
        .sop-node { flex: 1 1 0; min-width: 0; background: #fff; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 10px 8px; text-align: center; font-weight: 800; color: #1e293b; font-size: 15px; }
        .sop-node small { display: block; font-weight: 500; color: #64748b; font-size: 12.5px; margin-top: 3px; line-height: 1.45; }
        .sop-yes { border: 2px solid #0e7490; background: #ecfeff; }
        .sop-q { flex: 0 0 auto; padding: 9px 12px; border: 1.5px dashed #94a3b8; border-radius: 999px; font-weight: 800; color: #334155; font-size: 14px; white-space: nowrap; }
        .sop-arr { flex: 0 0 auto; color: #94a3b8; font-weight: 900; font-size: 18px; }
        .sop-split { flex: 1.35 1 0; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
        .sop-tag { display: inline-block; font-size: 11.5px; font-weight: 800; color: #fff; background: #0e7490; border-radius: 6px; padding: 0 6px; margin-right: 6px; vertical-align: 1px; }
        .sop-tag-no { background: #94a3b8; }
        .sop-chip { flex: 0 0 auto; padding: 5px 12px; border-radius: 20px; border: 1px solid #a5f3fc; background: #fff; color: #0e7490; font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; white-space: nowrap; }
        .sop-chip:hover { background: #ecfeff; }
        @media (max-width: 640px) {
          .sop-flow { flex-direction: column; align-items: stretch; }
          .sop-arr { align-self: center; transform: rotate(90deg); line-height: 1; }
          .sop-q { align-self: center; }
        }
      `}</style>
      <div style={{ maxWidth: 860, margin: '0 auto', minHeight: '100%', background: '#fff', boxShadow: '0 0 40px rgba(0,0,0,.25)' }}>
        {/* 標題列（捲動時固定在上面） */}
        <div style={{ position: 'sticky', top: 0, zIndex: 2, background: '#fff', borderBottom: `1px solid ${C.line}`, padding: '12px 16px 10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: C.dark }}>📖 預排客訂 SOP・快速上手</div>
              <div style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>客戶服務科 · 更新日期 <b className="sop-updated" style={{ color: C.dark }}>{sopDate(SOP_UPDATED)}</b></div>
            </div>
            <button type="button" onClick={onClose} aria-label="關閉 SOP" style={{ flex: '0 0 auto', background: '#f1f5f9', border: 'none', borderRadius: 20, padding: '8px 14px', fontWeight: 800, color: '#475569', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }}>✕ 關閉</button>
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 10, paddingBottom: 2 }}>
            {SECTIONS.map(([id, label]) => <button key={id} type="button" className="sop-chip" onClick={() => go(id)}>{label}</button>)}
          </div>
        </div>

        <div style={{ padding: '2px 18px 48px', color: C.text, fontSize: 15.5 }}>
          <H id="sop-what">預排客訂是什麼</H>
          <P>新接的單一律先放「預排客訂」，由客服追蹤到客戶確定；確定了按「確認訂單」，才會轉給生產排程科排生產。</P>
          <P>入口：公司入口點「生產排程」→ 上方「客訂管理」→ 第一個分頁「預排客訂」。從入口點進來會自動登入，負責人、追蹤紀錄都會記成你的名字。</P>
          <P style={{ marginBottom: 0 }}>客服在這裡只做四件事：</P>
          <Flow />
          <Shot src="preorder-01-overview.png" alt="預排客訂畫面" cap="① 新增客訂　② 預排客訂分頁（數字＝要處理的件數）　③ 這份 SOP（下面是更新日期）　④ 今天：要追蹤、追蹤逾期、出貨日快到的件數" />
          <P>再往下是「📞 預排客訂」卡片；最下面還有「📊 本月成效」（一行，按「看明細」展開）和「未成交紀錄」。</P>

          <H id="sop-new">步驟 1　新增一筆預排</H>
          <P>客戶一問就先建一筆：只要填客戶、品項、數量；到貨日知道就填，不知道先空著。客戶已經確定要了（例如直接給到貨日和數量），勾「✅ 客戶已經確定要了」，存檔就直接進「等待排程」，不用再做步驟 2、3。</P>
          <Ol items={[
            '按右上「新增客訂」。',
            '依序填：客戶名稱 → 品項規格 → 訂購數量。打品項名稱（或從清單選，代工品標「🏭 代工品」）會自動帶入每袋重量、箱子、包材等固定規格。',
            '數量還不確定，就勾數量旁邊的「約（大概的量）」。',
            '代工品客戶說「1 批」：按數量上面的紫色按鈕（客戶說「1 批」：按這裡帶上次的量），會帶入上次這個品項一批的量、自動勾「約」；看一眼數字對不對。',
            '客戶已經確定要了 → 勾「✅ 客戶已經確定要了」（到貨日就變必填）；還在問、還沒確定就不要勾。',
            '到貨日：客戶說哪天要到就填，不知道先空著；預計出貨日選填。代工品還沒說到貨日，會多一格「🗓 大概什麼時候做」（見「代工」）。',
            '同一個品項分好幾批到貨（例如 1/19 到 1400 袋、1/28 到 1400 袋）→ 按「＋ 加一批」，每批填到貨日和數量；第 2 批起的數量會先帶第 1 批的，不一樣再改（點進去會自動選起來，直接打就換掉）。存檔會變成幾張單，一批一張；在「預排客訂」會合成一張分批卡（見步驟 2、3）。',
            '特殊備註、「🚛 包裝與理貨」（物流、麥頭、外箱貼、包材、併箱）：有特殊需求才打開改，固定品項已經帶好。',
            '按「存檔」就好。同一個客戶還要別的品項，按「＋ 存好，再加一個品項」：客戶、日期會留著，接著填下一個。',
          ]} />
          <Shot src="preorder-02-form-top.png" alt="新增客訂表單：上半" cap="① 客戶名稱　② 品項規格（打字搜尋）　③ 訂購數量　④ 約（大概的量）" />
          <Shot src="preorder-03-form-bottom.png" alt="新增客訂表單：下半" cap="① 客戶已經確定要了才勾　② 到貨日（不知道可以空著）　③ 預計出貨日（選填）　④ 包裝與理貨（有特殊需求才打開）　⑤ 存檔　⑥ 同一個客戶還要別的品項" />
          <Shot src="preorder-15-direct-batches.png" alt="客戶已確定、分兩批到貨" cap="① 勾了：存檔直接進「等待排程」　② 第 2 批的到貨日和數量　③ 再加一批" />
          <P>存好後卡片會出現在「預排客訂」（勾了客戶已確定的在「等待排程」），負責人就是你。結帳方式、付款日、併櫃新增時不用填，客戶確定了按「確認訂單」再填（見步驟 3）；勾了客戶已確定的，結帳方式會帶入這位客戶平常的，要改就在卡片按 ✏️。分批的單在「預排客訂」合成一張「分批卡」：每批一列、照到貨日排；確認後到了「等待排程」，才變成一批一張卡，各寫自己的「📦 M/D 到貨」。</P>

          <H id="sop-log">步驟 2　每次聯絡客戶，記一筆追蹤</H>
          <P>每張卡片都有「📞 客服追蹤」框；聯絡完就記一筆，並排好下次追蹤日。分批卡只有一個追蹤框，記一筆會記到每一批。新單的下次追蹤日預設是明天，遇到週六、週日會跳到週一。</P>
          <Shot src="preorder-04-card.png" alt="預排客訂卡片" cap="① 追蹤提醒　② 記一筆追蹤　③ 確認訂單　④ 未成交　⑤ 改單（建錯單要刪也在這裡）" />
          <Ol items={[
            '按卡片上的「＋ 記一筆追蹤」。',
            '寫這次的結果，例如：已報價，等客戶回覆。',
            '選下次追蹤日：直接點「明天／後天／3 天後／下週一」，或自己選日期。',
            '按「存追蹤紀錄」。',
          ]} />
          <Shot src="preorder-05-followup.png" alt="記一筆追蹤" cap="① 寫這次的結果　② 選下次追蹤日　③ 存追蹤紀錄" />
          <P>客服追蹤框裡的提醒：</P>
          <Table head={['框裡顯示', '意思', '要做什麼']} rows={[
            ['⚠ 追蹤逾期 N 天（紅）', '過了追蹤日還沒記錄', '今天就聯絡，記一筆'],
            ['🔔 今天要追蹤（橘）', '今天是排定的追蹤日', '今天聯絡，記一筆'],
            ['下次追蹤 M/D（藍）', '已經排好', '到那天再追'],
            ['還沒排下次追蹤日（灰）', '沒排日期', '記一筆，順便排日期'],
          ]} />
          <P>預計出貨日快到、還沒確認訂單，框裡會多一行紅字提醒。頁面上方「👩‍💼 今天」一行看得到今天要追幾件、逾期幾件、出貨日快到幾件；按卡片上的「紀錄（N）」看全部歷史。</P>

          <H id="sop-ok">步驟 3　客戶確定 → 按「確認訂單」</H>
          <P>客戶確定品項和數量，就按卡片右下「確認訂單 ›」；單會轉到「等待排程」，由生產排程科排生產日。</P>
          <Ol items={[
            '按「確認訂單 ›」。',
            <>視窗裡的欄位都是選填：
              <Ul items={[
                '客戶指定生產區間：代工品會直接打開（見「代工」）；一般品項客戶有指定日期，才點「＋ 客戶有指定生產區間？」。',
                '出貨日：會帶入新增時填的預計出貨日；不知道就先空著，排好生產再定。',
                '到貨日：客戶要幾號到貨就填（選填），Google 日曆會寫「里仁出貨11/30到貨」；勾了併櫃的不用填。',
                '併櫃：這批要跟別的貨一起上櫃才勾。',
                '結帳方式：會帶入這位客戶平常的；這張不一樣就點另一個（見「結帳方式」）。',
                '付款日：先付款的單收到款再填（可以先空著），填了自動算交期（付款日後 20 個工作天）；固定結帳不用填。',
                '數量是「約」的單：視窗會多一格數量（有箱數的填箱數），客戶給了確定的量就改數字、把「約」取消；還是大概的就留著。',
              ]} />
            </>,
            '按視窗下方的「確認訂單」。',
          ]} />
          <Shot src="preorder-06-confirm.png" alt="確認訂單視窗" cap="① 客戶有指定生產區間才點開　② 出貨日（帶入預計出貨日）　③ 到貨日（選填）　④ 結帳方式（帶入這位客戶平常的）　⑤ 確認訂單" />
          <P>出貨日先空著的單：等生產排程科排好生產日，會列在「打單出貨」分頁（銷貨科）上方的「🚚 等你定出貨日」，按「🚚 定出貨日」補上；每張卡片上的「🚚 定出貨日」也可以直接按。</P>
          <P>分批卡（同品項好幾批）：按卡片右下「確認訂單（N 批）›」，每一批一起轉到「等待排程」。視窗會列出每批的到貨日和箱數（客戶給了確定的量就改箱數、把「約」取消），再選結帳方式（先付款的可以填付款日）；每批的出貨日不一樣，排好生產後再到卡片按「🚚 定出貨日」。客戶只確定其中幾批：不要的先按那一批的「未成交」，要改數量或到貨日按那一批的「✏️ 改」，再確認。</P>
          <Shot src="preorder-16-batch-card.png" alt="分批卡" cap="分批卡：每批一列、照到貨日排，每批可以自己「✏️ 改」「未成交」；只有一個客服追蹤；右下「確認訂單（N 批）」一次確認" />
          <Shot src="preorder-17-batch-confirm.png" alt="確認分批卡" cap="確認分批卡：每批的箱數可以改；客戶給了確定的量就取消「約」；選結帳方式" />

          <H id="sop-pay">結帳方式：先付款／固定結帳</H>
          <P>每張單都有「💳 結帳方式」兩個選項：按「確認訂單」或「🚚 定出貨日」時選，已確認的單按 ✏️ 也改得到；新增預排時不用選。</P>
          <Table head={['結帳方式', '例如', '付款日', '卡片']} rows={[
            ['先付款', '外銷、其他代工', '收到款再填；填了自動算交期（付款日後 20 個工作天）', '還沒填付款日 → 等待排程卡片標「💰 等付款」，生產排程科先別排'],
            ['固定結帳', '里仁', '不用填', '—'],
          ]} />
          <Ul items={[
            '同一個客戶選過一次，之後的單自動帶入（旁邊寫「帶入 ○○ 平常的」）。',
            '這張跟平常不一樣 → 直接點另一個，只改這一張；要改成以後都這樣，勾「以後 ○○ 都用…」。',
            '客戶名稱要打得一樣才帶得到（「里仁」和「里仁公司」會被當成兩個客戶）。',
            '收到款 → 按 ✏️（或 🚚 定出貨日）填付款日，「等付款」就消失、改顯示交期。',
          ]} />
          <Shot src="preorder-13-terms.png" alt="結帳方式：這張改先付款" cap="① 這張改成先付款（只改這張）　② 勾了才改成這位客戶以後都用" />
          <Shot src="preorder-14-waitpay.png" alt="等付款卡片" cap="① 先付款的單還沒填付款日：等付款" />

          <H id="sop-lost">步驟 4　沒成交 → 按「未成交」</H>
          <P>客戶不要了，按卡片下方「未成交」，選原因（價格／交期／數量／客戶取消／其他），可以補充說明，再按「確認未成交」。</P>
          <Shot src="preorder-07-lost.png" alt="標記未成交" cap="① 選原因　② 確認未成交" />
          <Ul items={[
            '單不會刪掉，會移到「預排客訂」最下面的「未成交紀錄」，之後可以恢復。',
            '未成交會算進每月的確認率（確認 ÷（確認＋未成交）），所以客戶沒要的單請按「未成交」，不要刪掉。',
          ]} />

          <H id="sop-oem">代工（里仁等）要多做的</H>
          <P>代工客戶常先說大概的時間（例如「月底要做」）和大概的數量，日期快到了才給「幾號～幾號之間做」。所以<b>新增時只記大概，確認訂單時才填生產區間</b>。</P>
          <P>客戶直接給到貨日和數量（例如「1/19 到 1400 袋、1/28 到 1400 袋」）：新增時勾「✅ 客戶已經確定要了」、用「＋ 加一批」一次建好（見步驟 1）。生產日由生產排程科照到貨日排，客服不用填；到貨前 14 天還沒排生產，「異常狀態」和生產排程頁都會提醒。</P>
          <Ol items={[
            '新增：數量還不確定就勾「約（大概的量）」；「🗓 大概什麼時候做」照客戶說的寫，例如「月底」。',
            '下次追蹤日排在那之前幾天，提醒自己去問確切日期（「大概」是文字，系統不會自動提醒）。',
          ]} />
          <Shot src="preorder-10-oem-new.png" alt="新增客訂：大概什麼時候做" cap="① 大概什麼時候做（代工品才有這格）" />
          <Shot src="preorder-08-oem-card.png" alt="代工預排卡片" cap="① 大概的時間（生產排程頁的代工清單也看得到）　② 約的數量" />
          <Ol start={3} items={[
            '客戶給了幾號～幾號 → 按卡片上的「確認訂單 ›」，視窗最上面「🗓 客戶指定生產區間」填開始～結束（只有一天就兩格填一樣），再按「確認訂單」。',
          ]} />
          <Shot src="preorder-11-oem-confirm.png" alt="確認訂單：填客戶指定生產區間" cap="① 填客戶給的幾號～幾號（上面會提示客戶原本說的）　② 到貨日：Google 日曆寫「里仁出貨12/30到貨」　③ 里仁是固定結帳：不用付款日　④ 確認訂單" />
          <Ol start={4} items={[
            '確認後卡片顯示「🗓 生產區間 M/D～M/D」：快到了變橘色，過了還沒排變紅色。客戶改日期 → 按 ✏️ 改區間。',
            '生產排程科在「生產排程」頁的「🏭 代工」清單看得到（沒有區間的寫「M/D 到貨」、照到貨日排；14 天內要到貨還沒排生產會跳 ⏰）；按「排入行程」時會先帶區間第一天（沒有區間就自己選日期，視窗會寫到貨日），排到區間外或到貨日當天之後會紅字警告。',
          ]} />
          <Shot src="preorder-12-oem-pending.png" alt="等待排程的代工卡片" cap="① 生產區間（快到了變橘色）" />
          <Shot src="preorder-09-oem-list.png" alt="生產排程頁的代工清單" cap="生產排程頁的「🏭 代工」清單：大概的時間、區間、排定的生產日、提醒" />
          <P style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '8px 12px', color: '#92400e', fontWeight: 700 }}>⚠ 生產區間不要只寫在追蹤紀錄或備註裡，系統讀不到；客戶給了日期就按「確認訂單」填進去。</P>

          <H id="sop-faq">常見問題</H>
          <Table head={['問題', '怎麼做']} rows={[
            ['負責人顯示「使用者」', '登入功能上線前建的舊單；之後新建、新記的都會是真名'],
            ['看到登入畫面', '從公司入口點「生產排程」進來會自動登入；直接開網址就用入口的帳號密碼'],
            ['要改數量、品項、日期', '預排的單按卡片上的「✏️ 改單」，已確認的單按 ✏️；改完按「存檔」'],
            ['代工客戶改了生產日期', '已確認的單按 ✏️，改「客戶指定生產區間」'],
            ['先付款的客戶付款了', '按 ✏️（或 🚚 定出貨日）填付款日，「等付款」就會消失'],
            ['結帳方式帶錯了', '這張點另一個；要以後都改，勾「以後 ○○ 都用…」'],
            ['新增時找不到到貨日、結帳方式', '新增預排不用填；客戶確定了按「確認訂單」再填'],
            ['同一個客戶訂好幾個品項', '新增時按「＋ 存好，再加一個品項」，客戶、日期會留著'],
            ['Google 日曆的出貨要寫到貨日', '確認訂單或 🚚 定出貨日填「到貨日」；已經加過日曆的，要到日曆手動改標題'],
            ['建錯單', '按「✏️ 改單」，最下面「🗑 刪除這筆」（會先問你確定，刪了救不回來）；客戶沒要的單請用「未成交」'],
            ['未成交的單客戶又要了', '到最下面「未成交紀錄」恢復'],
            ['每月成效（確認率）在哪', '「預排客訂」最下面「📊 本月成效」，按「看明細」看各人的數字'],
            ['共用電腦、平板', '用完按右上角「登出」，下一個人才不會記成你的名字'],
          ]} />

          <H id="sop-rev">修訂紀錄</H>
          <Table head={['日期', '內容']} rows={SOP_REVISIONS.map(r => [sopDate(r.date), r.note])} />
        </div>
      </div>
    </div>
  )
}
