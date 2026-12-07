import { useState, useMemo } from 'react'

const WD = ['日','一','二','三','四','五','六']

function getNextDow(base, dow) {
  const d = new Date(base)
  let diff = dow - d.getDay()
  if (diff <= 0) diff += 7
  d.setDate(d.getDate() + diff)
  return d
}
function fmtMD(d) { return (d.getMonth()+1) + '/' + d.getDate() }
function fmtWD(d) { return '週' + WD[d.getDay()] }
function fmtYMD(d) { return d.getFullYear() + '/' + (d.getMonth()+1) + '/' + d.getDate() }
// 本次應排程日一定是禮拜五：預設＝今天以前最近的禮拜五（禮拜一才排，也是選上週五）
function lastFriday(from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  d.setDate(d.getDate() - (d.getDay() + 2) % 7)
  return d
}

const ICONS = { work:'📋', dry:'🧂', pkg:'📦', cold:'🧊', norm:'🌡️', add:'🧪', freeze:'❄️' }

export default function PickingPage() {
  // 可以選的禮拜五：最近的禮拜五（第 9 個）往前 8 週、往後 4 週
  const fridays = useMemo(() => {
    const f = lastFriday()
    return Array.from({ length: 13 }, (_, i) => { const d = new Date(f); d.setDate(f.getDate() + (i - 8) * 7); return fmtYMD(d) })
  }, [])
  const [orderDate, setOrderDate] = useState(() => fmtYMD(lastFriday()))
  const [orderName, setOrderName] = useState('生產工單')
  const [copied, setCopied] = useState('')

  const types = useMemo(() => {
    const [y, m, dd] = orderDate.split('/').map(Number)
    const base = new Date(y, m - 1, dd)
    if (isNaN(base.getTime())) return []
    // 全部從本次應排程日（禮拜五）後面的週一往後推：12/4（五）→ 12/7
    const nMon = getNextDow(base, 1)
    const day = n => { const d = new Date(nMon); d.setDate(nMon.getDate() + n); return d }
    const W = [4, 10] // 生產工單：下週五～下下週四（12/11～12/17）

    return [
      { key:'work',   label: orderName, isWork: true,  s: day(W[0]), e: day(W[1]), note:'建立日期', wh: [] },
      { key:'dry',    label:'乾粉',      isWork: false, s: day(0), e: day(4), note:'領出日期', wh:[{code:'B2N2',name:'乾粉儲藏庫'}] },   // 12/7～12/11
      { key:'pkg',    label:'包材',      isWork: false, s: day(0), e: day(4), note:'領出日期', wh:[{code:'A2N3',name:'貼紙包裝區'}] },   // 12/7～12/11
      { key:'cold',   label:'冷藏',      isWork: false, s: day(1), e: day(7), note:'領出日期', wh:[{code:'A1C1',name:'原料冷藏庫'}] },   // 12/8～12/14
      { key:'norm',   label:'常溫',      isWork: false, s: day(1), e: day(7), note:'領出日期', wh:[{code:'A2N1',name:'元次料常溫庫'}] }, // 12/8～12/14
      // 添加物：生產日的前一天要領好 → 生產工單的日期各往前一天（12/10～12/16）
      { key:'add',    label:'添加物',    isWork: false, s: day(W[0] - 1), e: day(W[1] - 1), note:'領出日期（生產日前一天要領好）', wh:[{code:'A2N5',name:'食品添加物區'}] },
      { key:'freeze', label:'冷凍',      isWork: false, s: day(2), e: day(8), note:'領出日期', wh:[{code:'A1C3',name:'原料冷凍庫'}] },   // 12/9～12/15
    ]
  }, [orderDate, orderName])

  function cp(text, key) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key)
      setTimeout(() => setCopied(''), 1500)
    })
  }

  return (
    <div>
      <div className="card">
        <div className="card-title" style={{ marginBottom: 10 }}>輸入工單資訊</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <div style={{ fontSize: 15, color: '#94a3b8', marginBottom: 4, fontWeight: 700 }}>本次應排程日（禮拜五）</div>
            <select value={orderDate} onChange={e => setOrderDate(e.target.value)} className="inp" style={{ appearance: 'auto' }} aria-label="本次應排程日（禮拜五）">
              {fridays.map((f, i) => <option key={f} value={f}>{f}（五）{i === 8 ? '　最近的禮拜五' : ''}</option>)}
            </select>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>只能選禮拜五；晚幾天才排，也選原本那個禮拜五</div>
          </div>
          <div>
            <div style={{ fontSize: 15, color: '#94a3b8', marginBottom: 4, fontWeight: 700 }}>工單名稱</div>
            <input type="text" value={orderName} onChange={e => setOrderName(e.target.value)} className="inp" placeholder="生產工單" />
          </div>
        </div>
      </div>

      {types.map(t => {
        const erpText = t.isWork
          ? `${fmtMD(t.s)}~${fmtMD(t.e)}${orderName}使用`
          : `${fmtMD(t.s)}~${fmtMD(t.e)}生產使用`
        const erpKey = `erp-${t.key}`

        return (
          <div key={t.key} className="pick-block">
            <div className="pick-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 18 }}>{ICONS[t.key]}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{t.label}</div>
                  <div style={{ fontSize: 15, color: '#94a3b8' }}>{t.note}</div>
                </div>
              </div>
            </div>

            <div style={{ padding: '12px 14px' }}>
              {/* 大字日期 */}
              <div style={{ marginBottom: 10 }}>
                <div className="big-date">
                  {fmtMD(t.s)} <span style={{ fontSize: 16, fontWeight: 400, color: '#94a3b8' }}>→</span> {fmtMD(t.e)}
                </div>
                <div className="big-sub" style={{fontSize:14}}>{fmtWD(t.s)} ～ {fmtWD(t.e)}</div>
              </div>

              {/* ERP 日期文字 — 一個複製按鈕 */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 10px', borderRadius: 8, marginBottom: t.wh.length > 0 ? 6 : 0 }}>
                <span style={{ fontFamily: 'monospace', fontSize: 15, color: '#2563eb' }}>{erpText}</span>
                <button onClick={() => cp(erpText, erpKey)}
                  style={{ fontSize: 14, padding: '4px 11px', borderRadius: 8, border: '1px solid #e2e8f0', background: copied===erpKey?'#1e293b':'#fff', color: copied===erpKey?'#fff':'#475569', fontWeight: 700, cursor: 'pointer', transition: 'all .12s', flexShrink: 0, marginLeft: 8 }}>
                  {copied===erpKey ? '✓ 已複製' : '複製'}
                </button>
              </div>

              {/* 倉庫位置 — 分開複製，只複製英文代號 */}
              {t.wh.map((w, wi) => {
                const locKey = `loc-${t.key}-${wi}`
                return (
                  <div key={wi} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0f9ff', padding: '8px 10px', borderRadius: 8, marginTop: 4 }}>
                    <div>
                      <span style={{ fontFamily: 'monospace', fontSize: 15, fontWeight: 700, color: '#0369a1' }}>{w.code}</span>
                      <span style={{ fontSize: 14, color: '#64748b', marginLeft: 8 }}>{w.name}</span>
                    </div>
                    <button onClick={() => cp(w.code, locKey)}
                      style={{ fontSize: 14, padding: '4px 11px', borderRadius: 8, border: '1px solid #bae6fd', background: copied===locKey?'#0369a1':'#fff', color: copied===locKey?'#fff':'#0369a1', fontWeight: 700, cursor: 'pointer', transition: 'all .12s', flexShrink: 0, marginLeft: 8 }}>
                      {copied===locKey ? '✓ 已複製' : '複製位置'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
