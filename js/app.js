import {
  BANK_LOANS,
  BEAN_SUPPLIERS,
  CafeBusinessEngine,
  DELIVERY_POLICIES,
  MENU_ITEMS,
  MILK_SUPPLIERS,
  PASTRY_SUPPLIERS,
  SEAT_POLICIES,
  STORE_EQUIPMENT_CATALOG,
  calcMonthlyPayment
} from './engine.js';

const engine = new CafeBusinessEngine();
engine.load();

let currentView = 'overview';
let currentFinTab = 'pnl'; // 'pnl' | 'balance' | 'cashflow' | 'stores'
let pnlPeriodMode = 'month'; // 'month' | 'ytd'
let inboxFilter = 'all'; // 'all' | 'pending' | 'resolved'
let recordFilter = 'all'; // 'all' | 'supply' | 'equipment' | 'quote' | 'franchise' | 'finance'
let recordQuery = '';
let selectedArchiveId = 'latest'; // 'latest' | 'YYYY-MM'
let saveNotice = null; // { ok: boolean, msg: string } | null

const fmtNT = (n) => {
  const sign = n < 0 ? '-' : '';
  return `${sign}NT$${Math.abs(Math.round(n)).toLocaleString()}`;
};

// Formal Taiwanese Accounting Number Formatting: negative numbers in parentheses (NT$12,345)
const fmtAcct = (n) => {
  const val = Math.round(n || 0);
  if (val === 0) return '—';
  if (val < 0) return `(${Math.abs(val).toLocaleString()})`;
  return val.toLocaleString();
};

const fmtPct = (num, denom) => {
  if (!denom || denom <= 0) return '—';
  return `${((num / denom) * 100).toFixed(1)}%`;
};

// =========================================================================
// Reusable Bespoke Custom Dropdown Component
// =========================================================================
function renderCustomSelect({ id, label, options, value }) {
  const active = options.find((o) => o.id === value) || options[0];
  return `
    <div class="cselect" data-cselect="${id}">
      ${label ? `<span class="cselect-label">${label}</span>` : ''}
      <button type="button" class="cselect-trigger" aria-haspopup="listbox" aria-expanded="false">
        <span class="cselect-value-wrap">
          <span class="cselect-value-title">${active.label}</span>
          ${active.sub ? `<span class="cselect-value-sub">${active.sub}</span>` : ''}
        </span>
        <svg class="cselect-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 8 10 12 14 8"></polyline>
        </svg>
      </button>
      <div class="cselect-menu" role="listbox">
        ${options
          .map((opt) => {
            const isSel = opt.id === value;
            return `
              <button type="button" class="cselect-option ${isSel ? 'selected' : ''}" data-value="${opt.id}" ${opt.disabled ? 'disabled' : ''}>
                <span class="cselect-opt-text">
                  <span class="cselect-opt-title">${opt.label}</span>
                  ${opt.sub ? `<span class="cselect-opt-sub">${opt.sub}</span>` : ''}
                </span>
                ${
                  isSel
                    ? `<svg class="cselect-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 10.5 8 14.5 16 6.5"></polyline></svg>`
                    : ''
                }
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function bindCustomSelect(container, id, onChange) {
  const root = container.querySelector(`[data-cselect="${id}"]`);
  if (!root) return;
  const trigger = root.querySelector('.cselect-trigger');
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasOpen = root.classList.contains('open');
    closeAllDropdowns();
    if (!wasOpen) {
      root.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
  root.querySelectorAll('.cselect-option').forEach((optBtn) => {
    optBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (optBtn.disabled) return;
      closeAllDropdowns();
      onChange(optBtn.dataset.value);
    });
  });
}

function closeAllDropdowns() {
  document.querySelectorAll('.cselect.open').forEach((el) => {
    el.classList.remove('open');
    el.querySelector('.cselect-trigger')?.setAttribute('aria-expanded', 'false');
  });
}

document.addEventListener('click', closeAllDropdowns);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllDropdowns();
});

// =========================================================================
// Clean Accounting Trend Chart (SVG)
// =========================================================================
function renderFinancialTrendSvg() {
  const hist = engine.history;
  if (!hist.length) {
    return `<div class="text-muted" style="font-size:13px; padding:12px 0;">完成第一個月帳務結算後，此處將顯示近半年未稅營收與稅後淨利趨勢。</div>`;
  }
  const w = 520;
  const h = 140;
  const maxVal = Math.max(200000, ...hist.map((x) => Math.max(x.revenue, Math.abs(x.netProfit))));
  const padX = 34;
  const padY = 20;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const barW = Math.min(34, plotW / Math.max(3, hist.length) - 18);
  const bars = hist
    .map((item, idx) => {
      const cx = hist.length === 1 ? w / 2 : padX + (idx / (hist.length - 1)) * plotW;
      const revH = Math.max(4, (item.revenue / maxVal) * plotH);
      const netH = Math.max(3, (Math.max(0, item.netProfit) / maxVal) * plotH);
      return `
        <rect x="${cx - barW / 2 - 4}" y="${h - padY - revH}" width="${barW * 0.55}" height="${revH}" rx="2" fill="var(--border-strong)" />
        <rect x="${cx + 2}" y="${h - padY - netH}" width="${barW * 0.55}" height="${netH}" rx="2" fill="${item.netProfit >= 0 ? 'var(--positive)' : 'var(--negative)'}" />
        <text x="${cx}" y="${h - 4}" text-anchor="middle" fill="var(--ink-muted)" font-size="11" font-family="var(--font-mono)">${item.label}</text>
      `;
    })
    .join('');

  return `
    <div style="width:100%; overflow-x:auto;">
      <svg viewBox="0 0 ${w} ${h}" style="width:100%; max-width:560px; height:auto; display:block;">
        <line x1="${padX - 10}" y1="${h - padY}" x2="${w - padX + 10}" y2="${h - padY}" stroke="var(--border-light)" stroke-width="1" />
        ${bars}
      </svg>
      <div style="display:flex; gap:16px; font-size:12px; color:var(--ink-secondary); margin-top:6px;">
        <span>■ 灰柱：月未稅總營收</span>
        <span class="text-pos">■ 綠柱：月稅後淨利</span>
      </div>
    </div>
  `;
}

// =========================================================================
// Header & Sidebar Sync
// =========================================================================
function renderChrome() {
  document.getElementById('sidebar-brand').textContent = engine.brandName;
  const modeMap = {
    independent: '獨立精品咖啡品牌',
    takeover: '獨立品牌（頂讓創業）',
    franchisee: '連鎖體系加盟門市（5% 權利金）'
  };
  document.getElementById('sidebar-mode').textContent = modeMap[engine.startMode] || '獨立精品咖啡品牌';

  document.getElementById('top-date').textContent = engine.dateLabel;
  const cashEl = document.getElementById('top-cash');
  cashEl.textContent = fmtNT(engine.cash);
  cashEl.className = `ledger-val ${engine.cash < 150000 ? 'text-neg' : ''}`;

  const profEl = document.getElementById('top-profit');
  if (!engine.lastPnl) {
    profEl.textContent = '尚待結算';
    profEl.className = 'ledger-val text-muted';
  } else {
    const ni = engine.lastPnl.netIncome;
    profEl.textContent = `${ni >= 0 ? '+' : ''}${fmtNT(ni)}`;
    profEl.className = `ledger-val ${ni >= 0 ? 'text-pos' : 'text-neg'}`;
  }

  document.getElementById('top-rating').textContent = `${engine.avgGoogleRating.toFixed(1)} ★ (${engine.totalReviews})`;
  document.getElementById('top-stores').textContent = `${engine.stores.length} / ${engine.franchisees.length}`;
  document.getElementById('top-debt').textContent = fmtNT(engine.totalDebt);

  const pendingMail = engine.inbox.filter((m) => !m.resolved && m.type !== 'notice').length;
  const badge = document.getElementById('nav-inbox-badge');
  if (pendingMail > 0) {
    badge.style.display = 'inline-block';
    badge.textContent = String(pendingMail);
  } else {
    badge.style.display = 'none';
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === currentView);
  });
}

// =========================================================================
// View 1: Overview & Inbox
// =========================================================================
function renderOverview(root) {
  const lastRev = engine.lastPnl ? fmtNT(engine.lastPnl.totalRevenueNet) : '尚未結算';
  const lastCfo = engine.lastCashFlow
    ? `${engine.lastCashFlow.cfo >= 0 ? '+' : ''}${fmtNT(engine.lastCashFlow.cfo)}`
    : '尚未結算';
  const bs = engine.getBalanceSheet();

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>營運總覽與老闆收件匣</h1>
        <p>檢視公司現金流、淨值、門市口碑與待處理的商業提案（加盟合作、企業叫豆、稅務申報與人事）</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="stat-tile">
        <span>上月營業收入淨額（未稅）</span>
        <strong>${lastRev}</strong>
      </div>
      <div class="stat-tile">
        <span>上月營業活動現金流 (CFO)</span>
        <strong class="${engine.lastCashFlow && engine.lastCashFlow.cfo < 0 ? 'text-neg' : 'text-pos'}">${lastCfo}</strong>
      </div>
      <div class="stat-tile">
        <span>公司帳面淨值（股東權益）</span>
        <strong>${fmtNT(bs.totalEquity)}</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>提案、報價與營運信件收件匣</span>
        <div class="seg-toggle">
          <button data-ib-f="all" class="${inboxFilter === 'all' ? 'active' : ''}">全部 (${engine.inbox.length})</button>
          <button data-ib-f="pending" class="${inboxFilter === 'pending' ? 'active' : ''}">待處理 (${engine.inbox.filter((m) => !m.resolved && m.type !== 'notice').length})</button>
          <button data-ib-f="resolved" class="${inboxFilter === 'resolved' ? 'active' : ''}">已處理歷史 (${engine.inbox.filter((m) => m.resolved || m.type === 'notice').length})</button>
        </div>
      </div>
      <div id="inbox-list" class="inbox-list"></div>
    </div>

    <div class="card">
      <div class="card-title"><span>近半年未稅營收與稅後淨利趨勢</span></div>
      ${renderFinancialTrendSvg()}
    </div>
  `;

  root.querySelectorAll('[data-ib-f]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inboxFilter = btn.dataset.ibF;
      render();
    });
  });

  const filteredInbox = engine.inbox.filter((m) => {
    if (inboxFilter === 'pending') return !m.resolved && m.type !== 'notice';
    if (inboxFilter === 'resolved') return m.resolved || m.type === 'notice';
    return true;
  });

  const inboxEl = document.getElementById('inbox-list');
  inboxEl.innerHTML =
    filteredInbox.length === 0
      ? `<p class="text-muted" style="font-size:13px;">此分類目前無信件紀錄。</p>`
      : filteredInbox
          .map((m) => {
      let bodyExtra = '';
      let actionsHtml = '';

      if (m.type === 'franchise_proposal') {
        const p = m.payload;
        bodyExtra = `
          <div class="mail-terms">
            <span><strong>預定地點：</strong>${p.city}</span>
            <span><strong>對方開價加盟金：</strong><span class="font-mono">${fmtNT(p.proposedJoinFee)}</span></span>
            <span><strong>每月營收權利金：</strong><span class="font-mono">${(p.proposedRoyalty * 100).toFixed(1)}%</span></span>
            <span><strong>預估單店月營收：</strong><span class="font-mono">~${fmtNT(p.estMonthlyRev)}</span></span>
          </div>
        `;
        if (!m.resolved) {
          actionsHtml = `
            <div class="mail-actions">
              <button class="btn btn-accent btn-sm" data-fr-act="accept" data-uid="${m.uid}">同意此條件簽約（收 ${fmtNT(p.proposedJoinFee)}）</button>
              <button class="btn btn-sm" data-fr-act="counter" data-uid="${m.uid}">反提案還價（加盟金 +12萬・權利金 +1%）</button>
              <button class="btn btn-danger btn-sm" data-fr-act="reject" data-uid="${m.uid}">婉拒提案</button>
            </div>
          `;
        }
      } else if (m.type === 'b2b_proposal') {
        const p = m.payload;
        bodyExtra = `
          <div class="mail-terms">
            <span><strong>每月供豆量：</strong><span class="font-mono">${p.poundsPerMonth} 磅</span></span>
            <span><strong>批發單價：</strong><span class="font-mono">NT$${p.pricePerPound}/磅</span></span>
            <span><strong>合約期間：</strong>${p.durationMonths} 個月</span>
            <span><strong>月採購額：</strong><span class="font-mono">${fmtNT(p.poundsPerMonth * p.pricePerPound)}</span></span>
          </div>
        `;
        if (!m.resolved) {
          actionsHtml = `
            <div class="mail-actions">
              <button class="btn btn-primary btn-sm" data-b2b-act="accept" data-uid="${m.uid}">簽署企業供豆合約</button>
              <button class="btn btn-sm" data-b2b-act="reject" data-uid="${m.uid}">婉拒報價</button>
            </div>
          `;
        }
      } else if (m.type === 'ops_mail' && !m.resolved) {
        actionsHtml = `
          <div class="mail-actions">
            ${m.choices
              .map(
                (ch, idx) =>
                  `<button class="btn ${idx === 0 ? 'btn-primary' : ''} btn-sm" data-ops-idx="${idx}" data-uid="${m.uid}">${ch.label}</button>`
              )
              .join('')}
          </div>
        `;
      }

      const tagClass =
        m.category === '加盟提案'
          ? 'tag-accent'
          : m.category === '企業合作' || m.category === '稅務申報'
            ? 'tag-info'
            : m.category === '設備維修'
              ? 'tag-neg'
              : '';

      return `
        <article class="mail-card ${m.unread && !m.resolved ? 'unread' : ''}">
          <div class="mail-meta">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="tag ${tagClass}">${m.category}</span>
              <span>${m.sender}</span>
            </div>
            <span class="font-mono">${m.date}</span>
          </div>
          <div class="mail-title">${m.title}</div>
          <p class="mail-body">${m.body}</p>
          ${bodyExtra}
          ${actionsHtml}
          ${m.outcome ? `<div class="mail-outcome"><strong>處理紀錄：</strong>${m.outcome}</div>` : ''}
        </article>
      `;
    })
    .join('');

  inboxEl.querySelectorAll('button[data-fr-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.respondFranchiseProposal(btn.dataset.uid, btn.dataset.frAct);
      render();
    });
  });

  inboxEl.querySelectorAll('button[data-b2b-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.respondB2bProposal(btn.dataset.uid, btn.dataset.b2bAct === 'accept');
      render();
    });
  });

  inboxEl.querySelectorAll('button[data-ops-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.respondOperationalMail(btn.dataset.uid, Number(btn.dataset.opsIdx));
      render();
    });
  });
}

// =========================================================================
// View 2: Stores, Staffing, Real Equipment Procurement & Store Policies
// =========================================================================
function renderStores(root) {
  const st = engine.stores.find((s) => s.id === engine.selectedStoreId) || engine.stores[0];
  const cap = engine.getStoreCapacity(st);
  const payroll = engine.getStorePayroll(st);
  const lm = st.lastMonth;
  const equipBookVal = st.equipCost - st.accumDepEquip;
  const estSalvage = Math.round(equipBookVal * 0.48);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>直營門市與現場營運管理</h1>
        <p>檢視各店租約、正兼職人員排班負荷、商用器材採購（計提折舊），以及內用與外送平台規範</p>
      </div>
    </div>

    <div class="store-tabs">
      ${engine.stores
        .map(
          (s) => `
          <button class="store-tab ${s.id === st.id ? 'active' : ''}" data-sel-store="${s.id}">
            <span>${s.name}</span>
            <span class="font-mono" style="font-size:11.5px;">${s.googleRating.toFixed(1)}★</span>
          </button>
        `
        )
        .join('')}
    </div>

    <div class="card">
      <div class="card-title">
        <div>
          <span style="font-size:15.5px;">${st.name}</span>
          <span class="text-muted" style="font-weight:400; font-size:12.5px; margin-left:8px;">${st.district} · ${st.address}</span>
        </div>
        ${
          engine.stores.length > 1
            ? `<button id="btn-close-store" class="btn btn-danger btn-sm">結束營業並頂讓設備（估回收 ${fmtNT(estSalvage)}）</button>`
            : `<span class="tag">創始門市</span>`
        }
      </div>

      <div class="grid-3">
        <div class="stat-tile">
          <span>店租條件（剩餘租期 ${st.leaseMonthsLeft} 個月）</span>
          <strong>${fmtNT(st.rent)} / 月 ${st.mallCut > 0 ? `+ ${(st.mallCut * 100).toFixed(0)}%抽成` : ''}</strong>
        </div>
        <div class="stat-tile">
          <span>Google 評分與熟客回訪率</span>
          <strong>${st.googleRating.toFixed(2)} ★ · 回訪 ${(st.repeatRate * 100).toFixed(0)}%</strong>
        </div>
        <div class="stat-tile">
          <span>上月單店營業淨利（含折舊）</span>
          <strong class="${!lm ? 'text-muted' : lm.profit >= 0 ? 'text-pos' : 'text-neg'}">${lm ? (lm.profit >= 0 ? '+' : '') + fmtNT(lm.profit) : '尚待結算'}</strong>
        </div>
      </div>

      <div style="font-size:12px; color:var(--ink-secondary); padding:9px 12px; background:var(--bg-subtle); border-radius:var(--radius-sm); display:flex; flex-wrap:wrap; gap:14px;">
        <span><strong>本店原始建置成本：</strong></span>
        <span>設備原價 <strong class="font-mono">${fmtNT(st.equipCost)}</strong>（累折 ${fmtNT(st.accumDepEquip)}）</span>
        <span>裝潢原價 <strong class="font-mono">${fmtNT(st.leaseCost)}</strong>（累攤 ${fmtNT(st.accumAmortLease)}）</span>
        <span>租賃押金 <strong class="font-mono">${fmtNT(st.depositPaid)}</strong></span>
        <span>原始投入合計 <strong class="font-mono">${fmtNT(st.equipCost + st.leaseCost + st.depositPaid)}</strong></span>
      </div>

      ${
        lm
          ? `<div style="font-size:12.5px; color:var(--ink-secondary); padding:10px 12px; background:var(--bg-subtle); border-radius:var(--radius-sm); display:flex; flex-wrap:wrap; gap:16px;">
              <span>上月出杯／點單：<strong>${lm.served.toLocaleString()}</strong>（產能上限 ${cap.toLocaleString()}）</span>
              <span>尖峰負荷率：<strong class="${lm.utilizationPct > 105 ? 'text-neg' : 'text-pos'}">${lm.utilizationPct}%</strong>${lm.lostOrders > 0 ? `（排隊流失約 ${lm.lostOrders.toLocaleString()} 單）` : ''}</span>
              <span>單店損益兩平點：<strong>每日 ${lm.breakEvenDailyCups} 杯</strong></span>
              ${lm.deliveryCommission > 0 ? `<span>外送抽成：<strong class="text-neg">-${fmtNT(lm.deliveryCommission)}</strong></span>` : ''}
            </div>`
          : ''
      }
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">
          <span>門市排班與人事編制</span>
          <span class="font-mono text-muted" style="font-size:12.5px;">月人事 ${fmtNT(payroll)}</span>
        </div>
        <table class="data-table">
          <tbody>
            <tr>
              <td>
                <strong>駐店店長</strong>
                <div class="text-muted" style="font-size:11.5px;">本薪 NT$48,000＋勞健保勞退 NT$8,600</div>
              </td>
              <td class="num" style="white-space:nowrap;">
                <button class="btn btn-sm" data-staff="manager" data-d="-1">-</button>
                <span style="display:inline-block; width:28px; text-align:center; font-weight:600;">${st.managerCount}</span>
                <button class="btn btn-sm" data-staff="manager" data-d="1">+</button>
              </td>
            </tr>
            <tr>
              <td>
                <strong>正職咖啡師</strong>
                <div class="text-muted" style="font-size:11.5px;">本薪 NT$38,000＋勞健保勞退 NT$6,800</div>
              </td>
              <td class="num" style="white-space:nowrap;">
                <button class="btn btn-sm" data-staff="fullTime" data-d="-1">-</button>
                <span style="display:inline-block; width:28px; text-align:center; font-weight:600;">${st.fullTimeCount}</span>
                <button class="btn btn-sm" data-staff="fullTime" data-d="1">+</button>
              </td>
            </tr>
            <tr>
              <td>
                <strong>計時兼職夥伴 (PT)</strong>
                <div class="text-muted" style="font-size:11.5px;">月排薪資 NT$17,500＋勞保勞退 NT$3,000</div>
              </td>
              <td class="num" style="white-space:nowrap;">
                <button class="btn btn-sm" data-staff="partTime" data-d="-1">-</button>
                <span style="display:inline-block; width:28px; text-align:center; font-weight:600;">${st.partTimeCount}</span>
                <button class="btn btn-sm" data-staff="partTime" data-d="1">+</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="card-title"><span>內用座位與外送平台策略</span></div>
        ${renderCustomSelect({
          id: 'store-seat-policy',
          label: '內用座位與寄杯規則（本門市獨立設定）',
          options: SEAT_POLICIES,
          value: st.seatPolicy
        })}
        ${renderCustomSelect({
          id: 'store-delivery-policy',
          label: '外送平台合作方案（Uber Eats / foodpanda）',
          options: DELIVERY_POLICIES,
          value: st.deliveryPolicy
        })}
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>商用吧台器材與設備採購（列帳固定資產・5年直線折舊）</span>
        <span class="text-muted font-mono" style="font-size:12px; font-weight:400;">設備原價 ${fmtNT(st.equipCost)} → 淨值 ${fmtNT(equipBookVal)} · 裝潢原價 ${fmtNT(st.leaseCost)} → 淨值 ${fmtNT(st.leaseCost - st.accumAmortLease)}</span>
      </div>
      <div class="grid-2">
        ${STORE_EQUIPMENT_CATALOG.map((eq) => {
          const owned = st.equipment.includes(eq.id);
          return `
            <div style="border:1px solid var(--border-light); border-radius:var(--radius-sm); padding:13px 14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <strong style="font-size:13.5px;">${eq.name}</strong>
                  ${owned ? `<span class="tag tag-pos">已進駐安裝</span>` : `<span class="font-mono" style="font-size:13px; font-weight:600;">${fmtNT(eq.price)}</span>`}
                </div>
                <p class="text-muted" style="font-size:12px; margin-top:5px;">${eq.desc}</p>
              </div>
              ${
                owned
                  ? ''
                  : `<div><button class="btn btn-primary btn-sm" data-buy-eq="${eq.id}" ${engine.cash >= eq.price ? '' : 'disabled'}>向設備商採購並安裝</button></div>`
              }
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  root.querySelectorAll('[data-sel-store]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.selectedStoreId = btn.dataset.selStore;
      render();
    });
  });

  root.querySelectorAll('[data-staff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.adjustStoreStaff(st.id, btn.dataset.staff, Number(btn.dataset.d));
      render();
    });
  });

  bindCustomSelect(root, 'store-seat-policy', (val) => {
    engine.setStorePolicy(st.id, 'seatPolicy', val);
    render();
  });

  bindCustomSelect(root, 'store-delivery-policy', (val) => {
    engine.setStorePolicy(st.id, 'deliveryPolicy', val);
    render();
  });

  root.querySelectorAll('[data-buy-eq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.buyStoreEquipment(st.id, btn.dataset.buyEq);
      render();
    });
  });

  document.getElementById('btn-close-store')?.addEventListener('click', () => {
    engine.closeStore(st.id);
    render();
  });
}

// =========================================================================
// View 3: Menu Pricing & Raw Material Suppliers
// =========================================================================
function renderMenu(root) {
  const beanOpts = BEAN_SUPPLIERS.map((b) => ({
    ...b,
    disabled: Boolean(b.requiresRoastery && !engine.hasRoasteryWorkshop)
  }));

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>菜單定價與原物料供應商</h1>
        <p>挑選豆商、鮮乳與甜點合作方案，並精算每一杯飲品的食材成本率與外送抽成實拿毛利</p>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>原物料配合廠商與供應鏈設定</span>
        ${
          engine.hasRoasteryWorkshop
            ? `<span class="tag tag-pos">自家烘豆工坊運作中</span>`
            : `<button id="btn-build-roastery" class="btn btn-sm" ${engine.cash >= 680000 ? '' : 'disabled'}>添購 15kg 商用烘豆機與排煙室（含稅 NT$680,000）</button>`
        }
      </div>
      <div class="grid-3">
        ${renderCustomSelect({
          id: 'sel-bean-supplier',
          label: '咖啡熟豆供應來源',
          options: beanOpts,
          value: engine.beanSupplier
        })}
        ${renderCustomSelect({
          id: 'sel-milk-supplier',
          label: '鮮乳與燕麥奶進貨規格',
          options: MILK_SUPPLIERS,
          value: engine.milkSupplier
        })}
        ${renderCustomSelect({
          id: 'sel-pastry-supplier',
          label: '輕食與甜點配合方式',
          options: PASTRY_SUPPLIERS,
          value: engine.pastrySupplier
        })}
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <div>
          <span>全品牌價目表與毛利試算（標示皆為含 5% 營業稅門市售價）</span>
          <span class="tag tag-info" style="margin-left:8px;">物價指數 ${(engine.priceIndex * 100).toFixed(1)}（較開業 +${((engine.priceIndex - 1) * 100).toFixed(1)}%${engine.lastMonthInflationPct > 0 ? ` · 上月 +${engine.lastMonthInflationPct}%` : ''}）</span>
        </div>
        <span class="text-muted" style="font-size:12px; font-weight:400;">市面參考價與原物料進價皆隨物價指數連動上漲・健康食材成本率 26%–33%</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>品項名稱</th>
              <th class="num">市面參考價（隨物價連動）</th>
              <th class="num">原先基礎成本</th>
              <th class="num">現行單份成本</th>
              <th class="num">食材成本率</th>
              <th class="num">店內實拿毛利</th>
              <th class="num">外送扣32%後毛利</th>
              <th class="num">店內售價調整</th>
            </tr>
          </thead>
          <tbody>
            ${Object.values(MENU_ITEMS)
              .map((it) => {
                const price = engine.prices[it.id];
                const curRef = engine.getMarketRef(it.id);
                const refDiff = curRef - it.marketRef;
                const baseUnitCost = Math.round(it.beanCost + it.milkCost + it.cupCost);
                const cost = engine.getItemUnitCost(it.id);
                const costDiff = cost - baseUnitCost;
                const costPct = ((cost / price) * 100).toFixed(1);
                const inMargin = price - cost;
                const delMargin = Math.round(price * 0.68 - cost);
                const parts = [];
                if (it.beanCost > 0) parts.push(`豆${it.beanCost}`);
                if (it.milkCost > 0) parts.push(it.id === 'pastry' ? `點心${it.milkCost}` : `乳${it.milkCost}`);
                parts.push(`杯材${it.cupCost}`);
                return `
                  <tr>
                    <td>
                      <strong>${it.name}</strong>
                      <div class="text-muted" style="font-size:11.5px;">${it.category}</div>
                    </td>
                    <td class="num">
                      <strong>NT$${curRef}</strong>
                      ${
                        refDiff > 0
                          ? `<div class="text-muted" style="font-size:10.5px;">原 NT$${it.marketRef}（+${refDiff}）</div>`
                          : `<div class="text-muted" style="font-size:10.5px;">開業基準價</div>`
                      }
                    </td>
                    <td class="num text-muted">
                      NT$${baseUnitCost}
                      <div style="font-size:10.5px;">${parts.join(' / ')}</div>
                    </td>
                    <td class="num">
                      <strong>NT$${cost}</strong>
                      ${
                        costDiff !== 0
                          ? `<div class="${costDiff < 0 ? 'text-pos' : 'text-neg'}" style="font-size:10.5px;">${costDiff > 0 ? '+' : ''}${costDiff}</div>`
                          : `<div class="text-muted" style="font-size:10.5px;">同原價</div>`
                      }
                    </td>
                    <td class="num ${cost / price <= 0.33 ? 'text-pos' : 'text-neg'}">${costPct}%</td>
                    <td class="num"><strong>NT$${inMargin}</strong></td>
                    <td class="num ${delMargin < 25 ? 'text-neg' : 'text-muted'}">NT$${delMargin}</td>
                    <td class="num" style="white-space:nowrap;">
                      <button class="btn btn-sm" data-p-id="${it.id}" data-d="-5">-5</button>
                      <span style="display:inline-block; width:58px; text-align:center; font-weight:700;">NT$${price}</span>
                      <button class="btn btn-sm" data-p-id="${it.id}" data-d="5">+5</button>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  bindCustomSelect(root, 'sel-bean-supplier', (v) => {
    engine.setBeanSupplier(v);
    render();
  });
  bindCustomSelect(root, 'sel-milk-supplier', (v) => {
    engine.setMilkSupplier(v);
    render();
  });
  bindCustomSelect(root, 'sel-pastry-supplier', (v) => {
    engine.setPastrySupplier(v);
    render();
  });

  document.getElementById('btn-build-roastery')?.addEventListener('click', () => {
    engine.buildRoasteryWorkshop();
    render();
  });

  root.querySelectorAll('button[data-p-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pId;
      engine.setPrice(id, engine.prices[id] + Number(btn.dataset.d));
      render();
    });
  });
}

// =========================================================================
// View 4: Real Estate Listings & Franchise Partners
// =========================================================================
function renderExpansion(root) {
  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>市場釋出物件與加盟分店管理</h1>
        <p>瀏覽商仲釋出的空屋與頂讓店面展店（押金入存出保證金、裝潢與設備計提折舊攤銷），並管理加盟分店</p>
      </div>
    </div>

    ${
      engine.startMode === 'franchisee'
        ? `<div class="card" style="border-left:3px solid var(--accent);">
            <div class="card-title"><span>原連鎖體系加盟主身分</span></div>
            <p class="text-muted" style="font-size:13px;">目前所有直營店每月須上繳 5% 營業額權利金，且原物料進貨成本較獨立採購高 15%。存足資金後可支付買斷與招牌更換費 NT$900,000 自立門戶。</p>
            <div><button id="btn-rebrand-indep" class="btn btn-accent" ${engine.cash >= 900000 ? '' : 'disabled'}>支付 NT$900,000 買斷合約・獨立創立品牌</button></div>
          </div>`
        : ''
    }

    <div class="card">
      <div class="card-title">
        <span>本月商仲釋出店面物件（招租／頂讓）</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">裝潢與設備含 5% 進項稅額，可作為營業稅留抵稅額</span>
      </div>
      <div class="grid-2">
        ${engine.listings
          .map((L) => {
            const dep = L.rent * L.depositMonths;
            const pFee = engine.startMode === 'franchisee' ? 280000 : 0;
            const upfront = dep + L.transferFee + L.renovationCost + pFee;
            const canAfford = engine.cash >= upfront;
            return `
              <div style="border:1px solid var(--border-light); border-radius:var(--radius-md); padding:15px 16px; display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
                <div>
                  <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:6px;">
                    <span class="tag">${L.district}</span>
                    <span class="tag">${L.areaPing} 坪 · ${L.seats} 席</span>
                    ${L.transferFee > 0 ? `<span class="tag tag-pos">前手頂讓省裝潢</span>` : ''}
                    ${L.mallCut > 0 ? `<span class="tag tag-accent">百貨抽成 ${(L.mallCut * 100).toFixed(0)}%</span>` : ''}
                  </div>
                  <div style="font-weight:700; font-size:14px;">${L.address}</div>
                  <p class="text-muted" style="font-size:12.5px; margin-top:5px;">${L.note}</p>
                </div>

                <div>
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:12px; padding:9px 10px; background:var(--bg-subtle); border-radius:var(--radius-sm); margin-bottom:10px;">
                    <span>月租：<strong class="font-mono">${fmtNT(L.rent)}</strong></span>
                    <span>押金(${L.depositMonths}月)：<strong class="font-mono">${fmtNT(dep)}</strong></span>
                    ${
                      L.transferFee > 0
                        ? `<span>頂讓金：<strong class="font-mono">${fmtNT(L.transferFee)}</strong></span>`
                        : `<span>預估客流：<strong class="font-mono">~${L.monthlyBaseOrders.toLocaleString()}單/月</strong></span>`
                    }
                    <span>裝潢設備：<strong class="font-mono">${fmtNT(L.renovationCost)}</strong></span>
                  </div>
                  <button class="btn btn-primary" style="width:100%;" data-sign-listing="${L.id}" ${canAfford ? '' : 'disabled'}>
                    簽約承租並開分店（初期備款 ${fmtNT(upfront)}）
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>已簽約加盟分店管理（${engine.franchisees.length} 家）</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">外部創業者會主動寄送加盟提案至「營運總覽與收件匣」</span>
      </div>
      ${
        engine.franchisees.length === 0
          ? `<p class="text-muted" style="font-size:13px;">目前尚無加盟分店。維持門市 Google 評分（4.2★ 以上）並穩定經營，將陸續收到各地創業主的加盟合作提案信。</p>`
          : `<div style="display:flex; flex-direction:column; gap:12px;">
              ${engine.franchisees
                .map(
                  (f) => `
                  <div style="border:1px solid var(--border-light); border-radius:var(--radius-sm); padding:14px; display:flex; flex-direction:column; gap:10px;">
                    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; align-items:center;">
                      <div>
                        <strong>${f.city}</strong>
                        <span class="text-muted" style="font-size:12px; margin-left:8px;">加盟主：${f.owner} · 權利金 ${(f.royaltyRate * 100).toFixed(1)}%</span>
                      </div>
                      <button class="btn btn-danger btn-sm" data-term-fr="${f.id}">終止授權合約</button>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:18px; font-size:12.5px;">
                      <span>上月權利金：<strong class="font-mono text-pos">+${fmtNT(f.lastRoyalty)}</strong></span>
                      <span>熟豆供貨毛利：<strong class="font-mono text-pos">+${fmtNT(f.lastBeanProfit)}</strong></span>
                      <span class="text-muted">${f.lastAuditNote}</span>
                    </div>
                    <div style="max-width:380px;">
                      ${renderCustomSelect({
                        id: `fr-sup-${f.id}`,
                        label: '總部巡店品管頻率',
                        options: [
                          { id: 'standard', label: '每月派督導實地巡店（月費 NT$14,000）', sub: '維持標準萃取與鮮乳配方，業績與品牌口碑穩定' },
                          { id: 'minimal', label: '僅定期視訊報表查核（月費 NT$5,000）', sub: '省下人事出差費，但部分加盟主可能偷省原物料' }
                        ],
                        value: f.supervision
                      })}
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>`
      }
    </div>
  `;

  document.getElementById('btn-rebrand-indep')?.addEventListener('click', () => {
    engine.rebrandIndependent();
    render();
  });

  root.querySelectorAll('[data-sign-listing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (engine.signRealEstateListing(btn.dataset.signListing)) {
        currentView = 'stores';
        render();
      }
    });
  });

  engine.franchisees.forEach((f) => {
    bindCustomSelect(root, `fr-sup-${f.id}`, (val) => {
      engine.setFranchiseSupervision(f.id, val);
      render();
    });
  });

  root.querySelectorAll('[data-term-fr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.terminateFranchisee(btn.dataset.termFr);
      render();
    });
  });
}

// =========================================================================
// View 5: Corporate Banking & Loans
// =========================================================================
function renderBanking(root) {
  const availCredit = Math.max(0, engine.creditLimit - engine.totalDebt);
  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>企業往來銀行與融資借款</h1>
        <p>銀行依公司未稅營業額與負債比動態核定總授信額度，借款將於資產負債表依到期日區分一年內到期與長期負債</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="stat-tile">
        <span>往來銀行核定總額度</span>
        <strong>${fmtNT(engine.creditLimit)}</strong>
      </div>
      <div class="stat-tile">
        <span>目前尚可申貸餘額</span>
        <strong class="text-pos">${fmtNT(availCredit)}</strong>
      </div>
      <div class="stat-tile">
        <span>每月固定本息攤還</span>
        <strong class="${engine.monthlyDebtService > 0 ? 'text-neg' : ''}">${fmtNT(engine.monthlyDebtService)} / 月</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span>可申辦企業貸款專案</span></div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${BANK_LOANS.map((p) => {
          const pmt = calcMonthlyPayment(p.amount, p.annualRate, p.termMonths);
          const used = p.oneTime && engine.youthLoanUsed;
          const overLimit = engine.totalDebt + p.amount > engine.creditLimit;
          return `
            <div style="border:1px solid var(--border-light); border-radius:var(--radius-sm); padding:13px 15px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
              <div style="max-width:640px;">
                <div style="font-weight:700; font-size:14px;">${p.name}</div>
                <div style="font-size:12.5px; color:var(--ink-secondary); margin-top:3px;">
                  貸款金額 <strong class="font-mono">${fmtNT(p.amount)}</strong> · 年利率 <strong class="font-mono">${(p.annualRate * 100).toFixed(1)}%</strong> · 分 ${p.termMonths} 期（月付 <strong class="font-mono">${fmtNT(pmt)}</strong>）
                </div>
                <div class="text-muted" style="font-size:12px; margin-top:3px;">${p.desc}</div>
              </div>
              <button class="btn btn-primary" data-apply-loan="${p.id}" ${used || overLimit ? 'disabled' : ''}>
                ${used ? '已申辦過' : overLimit ? '超過授信額度' : '申請撥款'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span>現行貸款清冊與提前清償</span></div>
      ${
        engine.loans.length === 0
          ? `<p class="text-muted" style="font-size:13px;">目前公司無任何銀行負債。</p>`
          : `<table class="data-table">
              <thead>
                <tr>
                  <th>貸款專案</th>
                  <th class="num">年利率</th>
                  <th class="num">剩餘期數</th>
                  <th class="num">尚欠本金</th>
                  <th class="num">月付本息</th>
                  <th class="num">操作</th>
                </tr>
              </thead>
              <tbody>
                ${engine.loans
                  .map(
                    (ln) => `
                    <tr>
                      <td><strong>${ln.name}</strong></td>
                      <td class="num">${(ln.annualRate * 100).toFixed(1)}%</td>
                      <td class="num">${ln.remainingMonths} 期</td>
                      <td class="num">${fmtNT(ln.remainingPrincipal)}</td>
                      <td class="num">${fmtNT(ln.monthlyPayment)}</td>
                      <td class="num">
                        <button class="btn btn-sm" data-repay-loan="${ln.uid}" ${engine.cash >= ln.remainingPrincipal ? '' : 'disabled'}>全額清償</button>
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>`
      }
    </div>
  `;

  root.querySelectorAll('[data-apply-loan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.applyLoan(btn.dataset.applyLoan);
      render();
    });
  });

  root.querySelectorAll('[data-repay-loan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.repayLoan(btn.dataset.repayLoan);
      render();
    });
  });
}

// =========================================================================
// View 6: Orders, Quotes, Contracts & Historical Vouchers Archive
// =========================================================================
function renderRecords(root) {
  const typeMeta = {
    supply: { label: '原物料採購單', cls: '' },
    equipment: { label: '設備與展店單據', cls: 'tag-info' },
    quote: { label: 'B2B叫豆報價', cls: 'tag-pos' },
    franchise: { label: '加盟提案議價', cls: 'tag-accent' },
    finance: { label: '銀行與稅務憑證', cls: '' }
  };

  const countBy = (t) => (t === 'all' ? engine.records.length : engine.records.filter((r) => r.type === t).length);
  const q = recordQuery.trim().toLowerCase();
  const filtered = engine.records.filter((r) => {
    if (recordFilter !== 'all' && r.type !== recordFilter) return false;
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.date.toLowerCase().includes(q) ||
      r.counterparty.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.detail.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q)
    );
  });

  const totalGrossFiltered = filtered.reduce((s, r) => s + r.grossAmount, 0);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>歷史報價、採購訂單與憑證清冊</h1>
        <p>完整追溯過去所有原物料月結進貨單、設備與展店簽約單、企業 B2B 叫豆報價、加盟談判紀錄與銀行稅務憑證</p>
      </div>
      <button id="btn-export-records" class="btn btn-sm">匯出單據清冊 (.CSV)</button>
    </div>

    <div class="grid-3">
      <div class="stat-tile">
        <span>累計建檔單據總數</span>
        <strong>${engine.records.length} 筆</strong>
      </div>
      <div class="stat-tile">
        <span>採購單與設備展店單</span>
        <strong>${countBy('supply') + countBy('equipment')} 筆</strong>
      </div>
      <div class="stat-tile">
        <span>B2B 報價與加盟議價紀錄</span>
        <strong>${countBy('quote') + countBy('franchise')} 筆</strong>
      </div>
    </div>

    <div class="card">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <div class="fin-subtabs" style="border-bottom:none; padding-bottom:0;">
          <button class="fin-tab ${recordFilter === 'all' ? 'active' : ''}" data-rec-f="all">全部 (${countBy('all')})</button>
          <button class="fin-tab ${recordFilter === 'supply' ? 'active' : ''}" data-rec-f="supply">原物料進貨 (${countBy('supply')})</button>
          <button class="fin-tab ${recordFilter === 'equipment' ? 'active' : ''}" data-rec-f="equipment">設備與展店 (${countBy('equipment')})</button>
          <button class="fin-tab ${recordFilter === 'quote' ? 'active' : ''}" data-rec-f="quote">B2B 報價單 (${countBy('quote')})</button>
          <button class="fin-tab ${recordFilter === 'franchise' ? 'active' : ''}" data-rec-f="franchise">加盟提案 (${countBy('franchise')})</button>
          <button class="fin-tab ${recordFilter === 'finance' ? 'active' : ''}" data-rec-f="finance">銀行與稅務 (${countBy('finance')})</button>
        </div>
        <input id="rec-search" type="text" class="text-input" style="max-width:240px; padding:6px 10px; font-size:12.5px;" value="${recordQuery}" placeholder="搜尋單號、對象或關鍵字..." />
      </div>

      ${
        filtered.length === 0
          ? `<p class="text-muted" style="font-size:13px; padding:12px 0;">查無符合條件的歷史單據紀錄。</p>`
          : `<div style="overflow-x:auto;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>單據編號 / 日期</th>
                    <th>類別</th>
                    <th>交易對象與單據摘要</th>
                    <th class="num">未稅金額</th>
                    <th class="num">5% 稅額</th>
                    <th class="num">含稅總額</th>
                    <th class="num">狀態</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered
                    .map((r) => {
                      const meta = typeMeta[r.type] || { label: r.type, cls: '' };
                      const statusCls =
                        r.status.includes('婉拒') || r.status.includes('破局') || r.status.includes('終止') || r.status.includes('歇業')
                          ? 'tag-neg'
                          : r.status.includes('履約') || r.status.includes('完稅') || r.status.includes('清償') || r.status.includes('獨立')
                            ? 'tag-pos'
                            : 'tag-info';
                      return `
                        <tr>
                          <td style="white-space:nowrap;">
                            <div class="font-mono" style="font-weight:600; font-size:12px;">${r.id}</div>
                            <div class="text-muted font-mono" style="font-size:11px;">${r.date}</div>
                          </td>
                          <td style="white-space:nowrap;"><span class="tag ${meta.cls}">${meta.label}</span></td>
                          <td>
                            <div style="font-weight:600; font-size:13px;">${r.title}</div>
                            <div class="text-muted" style="font-size:11.5px;">對象：${r.counterparty} · ${r.detail}</div>
                          </td>
                          <td class="num">${fmtNT(r.netAmount)}</td>
                          <td class="num text-muted">${r.vatAmount > 0 ? fmtNT(r.vatAmount) : '—'}</td>
                          <td class="num"><strong>${fmtNT(r.grossAmount)}</strong></td>
                          <td class="num" style="white-space:nowrap;"><span class="tag ${statusCls}">${r.status}</span></td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
            <div style="font-size:12px; color:var(--ink-secondary); display:flex; justify-content:space-between; padding-top:4px;">
              <span>目前篩選顯示 ${filtered.length} 筆單據</span>
              <span class="font-mono">篩選含稅金額合計：<strong>${fmtNT(totalGrossFiltered)}</strong></span>
            </div>`
      }
    </div>
  `;

  root.querySelectorAll('[data-rec-f]').forEach((btn) => {
    btn.addEventListener('click', () => {
      recordFilter = btn.dataset.recF;
      render();
    });
  });

  const searchInp = document.getElementById('rec-search');
  if (searchInp) {
    searchInp.addEventListener('input', (e) => {
      recordQuery = e.target.value;
      render();
      const restored = document.getElementById('rec-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(recordQuery.length, recordQuery.length);
      }
    });
  }

  document.getElementById('btn-export-records')?.addEventListener('click', () => {
    const csv = engine.exportRecordsCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${engine.brandName}_歷史單據與報價清冊_${engine.dateLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

// =========================================================================
// View 7: Realistic Taiwanese 3-Statement Accounting Reports + Store KPIs
// =========================================================================
function getActiveFinancialArchive() {
  if (selectedArchiveId === 'latest' || !engine.monthlyArchives.length) return null;
  return engine.monthlyArchives.find((a) => a.id === selectedArchiveId) || null;
}

function renderFinancials(root) {
  const archive = getActiveFinancialArchive();
  const archiveOpts = [
    {
      id: 'latest',
      label: engine.lastPnl ? `最新關帳期別（${engine.lastPnl.label}）` : `當前期初建帳（${engine.dateLabel}）`,
      sub: '即時最新財務三表與資產負債試算'
    },
    ...engine.monthlyArchives.map((a) => ({
      id: a.id,
      label: `歷史歸檔：${a.label}`,
      sub: `未稅營收 ${fmtNT(a.pnl.totalRevenueNet)} · 稅後淨利 ${a.pnl.netIncome >= 0 ? '+' : ''}${fmtNT(a.pnl.netIncome)}`
    }))
  ];

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>財務會計報表（依台灣商業會計準則編製）</h1>
        <p>完整複式記帳三表勾稽：支援切換回溯過去任意已結算月份之損益表、資產負債表、現金流量表與單店 KPI</p>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <div style="min-width:255px;">
          ${renderCustomSelect({
            id: 'sel-fin-archive',
            label: '',
            options: archiveOpts,
            value: archive ? archive.id : 'latest'
          })}
        </div>
        <button id="btn-export-csv" class="btn btn-sm">匯出三表 (.CSV)</button>
      </div>
    </div>

    <div class="fin-subtabs" role="tablist">
      <button class="fin-tab ${currentFinTab === 'pnl' ? 'active' : ''}" data-fin-tab="pnl">綜合損益表 (P&amp;L)</button>
      <button class="fin-tab ${currentFinTab === 'balance' ? 'active' : ''}" data-fin-tab="balance">資產負債表 (B/S)</button>
      <button class="fin-tab ${currentFinTab === 'cashflow' ? 'active' : ''}" data-fin-tab="cashflow">現金流量表 (C/F 間接法)</button>
      <button class="fin-tab ${currentFinTab === 'stores' ? 'active' : ''}" data-fin-tab="stores">單店損益與餐飲 KPI</button>
    </div>

    <div id="fin-tab-body" style="display:flex; flex-direction:column; gap:16px;"></div>
  `;

  bindCustomSelect(root, 'sel-fin-archive', (v) => {
    selectedArchiveId = v;
    if (v !== 'latest') pnlPeriodMode = 'month';
    render();
  });

  root.querySelectorAll('[data-fin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFinTab = btn.dataset.finTab;
      render();
    });
  });

  document.getElementById('btn-export-csv')?.addEventListener('click', () => {
    const csv = engine.exportFinancialsCsv(archive ? archive.id : null);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${engine.brandName}_財務三表_${archive ? archive.label : engine.lastPnl ? engine.lastPnl.label : engine.dateLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  const body = document.getElementById('fin-tab-body');
  if (currentFinTab === 'pnl') renderPnlSubtab(body, archive);
  else if (currentFinTab === 'balance') renderBalanceSheetSubtab(body, archive);
  else if (currentFinTab === 'cashflow') renderCashFlowSubtab(body, archive);
  else renderStoreKpiSubtab(body, archive);
}

function renderPnlSubtab(container, archive) {
  const basePnl = archive ? archive.pnl : engine.lastPnl;
  const p = !archive && pnlPeriodMode === 'ytd' ? engine.ytdPnl : basePnl;
  const prev = archive ? archive.prevPnl : pnlPeriodMode === 'month' ? engine.prevPnl : null;

  if (!basePnl) {
    container.innerHTML = `
      <div class="card">
        <div class="card-title"><span>綜合損益表 (Income Statement)</span></div>
        <p class="text-muted" style="font-size:13px;">點擊右上角「結算本月帳務 →」完成第一個月關帳作業後，系統將依權責發生制產出完整綜合損益表（含營業稅進銷項拆帳、折舊攤銷與營所稅估列）。</p>
      </div>
    `;
    return;
  }

  const isMonthMode = Boolean(archive || pnlPeriodMode === 'month');
  const rev = Math.max(1, p.totalRevenueNet);
  const momDelta = (cur, oldVal) => {
    if (!prev || typeof oldVal !== 'number') return '—';
    const d = cur - oldVal;
    if (d === 0) return '0';
    return `<span class="${d > 0 ? 'text-pos' : 'text-neg'}">${d > 0 ? '+' : ''}${fmtAcct(d)}</span>`;
  };

  container.innerHTML = `
    <div class="grid-3">
      <div class="stat-tile">
        <span>營業毛利率 (Gross Margin)</span>
        <strong>${fmtPct(p.grossProfit, rev)}</strong>
      </div>
      <div class="stat-tile">
        <span>稅息折舊攤銷前利潤 (EBITDA)</span>
        <strong class="${p.ebitda >= 0 ? 'text-pos' : 'text-neg'}">${fmtNT(p.ebitda)}</strong>
      </div>
      <div class="stat-tile">
        <span>稅後淨利率 (Net Margin)</span>
        <strong class="${p.netIncome >= 0 ? 'text-pos' : 'text-neg'}">${fmtPct(p.netIncome, rev)}</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <div>
          <span>${engine.brandName} · 綜合損益表 (單位：新台幣元)</span>
          <span class="text-muted font-mono" style="font-size:12px; font-weight:400; margin-left:8px;">期間：${p.label}</span>
        </div>
        ${
          archive
            ? `<span class="tag tag-accent">歷史歸檔單期</span>`
            : `<div class="seg-toggle">
                <button id="pnl-mode-m" class="${pnlPeriodMode === 'month' ? 'active' : ''}">本月單期</button>
                <button id="pnl-mode-y" class="${pnlPeriodMode === 'ytd' ? 'active' : ''}">本年度累計 (YTD)</button>
              </div>`
        }
      </div>

      <div style="overflow-x:auto;">
        <table class="acct-table">
          <thead>
            <tr>
              <th>會計科目</th>
              <th class="num">金額 (NT$)</th>
              <th class="num">佔營收 %</th>
              ${isMonthMode ? `<th class="num">較上月增減</th>` : ''}
            </tr>
          </thead>
          <tbody>
            <tr class="sec-row"><td colspan="${isMonthMode ? 4 : 3}">營業收入（未稅淨額・已扣除 5% 銷項營業稅）</td></tr>
            <tr class="sub-row">
              <td><span class="acct-code">4110</span>直營門市店內與外帶銷貨收入</td>
              <td class="num">${fmtAcct(p.inStoreRevNet)}</td>
              <td class="num text-muted">${fmtPct(p.inStoreRevNet, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.inStoreRevNet, prev?.inStoreRevNet)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">4120</span>外送平台銷貨收入（Uber Eats / foodpanda）</td>
              <td class="num">${fmtAcct(p.deliveryRevNet)}</td>
              <td class="num text-muted">${fmtPct(p.deliveryRevNet, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.deliveryRevNet, prev?.deliveryRevNet)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">4150</span>加盟權利金、加盟金與熟豆供貨收入</td>
              <td class="num">${fmtAcct(p.franchiseRoyaltyNet + p.franchiseSupplyNet + p.joinFeeNet)}</td>
              <td class="num text-muted">${fmtPct(p.franchiseRoyaltyNet + p.franchiseSupplyNet + p.joinFeeNet, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.franchiseRoyaltyNet + p.franchiseSupplyNet + p.joinFeeNet, prev ? prev.franchiseRoyaltyNet + prev.franchiseSupplyNet + prev.joinFeeNet : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">4160</span>企業茶水間 B2B 供豆淨收益</td>
              <td class="num">${fmtAcct(p.b2bBeanNet)}</td>
              <td class="num text-muted">${fmtPct(p.b2bBeanNet, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.b2bBeanNet, prev?.b2bBeanNet)}</td>` : ''}
            </tr>
            <tr class="subtotal-row">
              <td><span class="acct-code">4000</span>營業收入淨額合計</td>
              <td class="num">${fmtAcct(p.totalRevenueNet)}</td>
              <td class="num">100.0%</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.totalRevenueNet, prev?.totalRevenueNet)}</td>` : ''}
            </tr>

            <tr class="sec-row"><td colspan="${isMonthMode ? 4 : 3}">營業成本</td></tr>
            <tr class="sub-row">
              <td><span class="acct-code">5110</span>銷貨成本（熟豆、鮮乳、輕食與杯材耗損）</td>
              <td class="num text-neg">${fmtAcct(-p.cogs)}</td>
              <td class="num text-muted">${fmtPct(p.cogs, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.cogs, prev ? -prev.cogs : undefined)}</td>` : ''}
            </tr>
            <tr class="subtotal-row">
              <td><span class="acct-code">5900</span>營業毛利 (Gross Profit)</td>
              <td class="num">${fmtAcct(p.grossProfit)}</td>
              <td class="num">${fmtPct(p.grossProfit, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.grossProfit, prev?.grossProfit)}</td>` : ''}
            </tr>

            <tr class="sec-row"><td colspan="${isMonthMode ? 4 : 3}">營業費用（推銷及管理費用）</td></tr>
            <tr class="sub-row">
              <td><span class="acct-code">6110</span>外送平台服務抽成費 (32%)</td>
              <td class="num">${fmtAcct(-p.deliveryCommission)}</td>
              <td class="num text-muted">${fmtPct(p.deliveryCommission, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.deliveryCommission, prev ? -prev.deliveryCommission : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6120</span>門市租金支出與百貨商場抽成</td>
              <td class="num">${fmtAcct(-p.rentExpense)}</td>
              <td class="num text-muted">${fmtPct(p.rentExpense, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.rentExpense, prev ? -prev.rentExpense : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6210</span>薪資支出（店長、正職與計時 PT 薪資）</td>
              <td class="num">${fmtAcct(-p.baseSalaries)}</td>
              <td class="num text-muted">${fmtPct(p.baseSalaries, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.baseSalaries, prev ? -prev.baseSalaries : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6220</span>雇主負擔勞健保費與 6% 勞退提撥</td>
              <td class="num">${fmtAcct(-p.statutoryBenefits)}</td>
              <td class="num text-muted">${fmtPct(p.statutoryBenefits, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.statutoryBenefits, prev ? -prev.statutoryBenefits : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6230</span>水電費、冷氣瓦斯與門市清潔雜支</td>
              <td class="num">${fmtAcct(-p.utilities)}</td>
              <td class="num text-muted">${fmtPct(p.utilities, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.utilities, prev ? -prev.utilities : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6240</span>廣告行銷與加盟巡店督導費用</td>
              <td class="num">${fmtAcct(-p.marketingAndHq)}</td>
              <td class="num text-muted">${fmtPct(p.marketingAndHq, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.marketingAndHq, prev ? -prev.marketingAndHq : undefined)}</td>` : ''}
            </tr>
            ${
              p.parentRoyalty > 0
                ? `<tr class="sub-row">
                    <td><span class="acct-code">6250</span>上繳原連鎖總部品牌權利金 (5%)</td>
                    <td class="num text-neg">${fmtAcct(-p.parentRoyalty)}</td>
                    <td class="num text-muted">${fmtPct(p.parentRoyalty, rev)}</td>
                    ${isMonthMode ? `<td class="num">${momDelta(-p.parentRoyalty, prev ? -prev.parentRoyalty : undefined)}</td>` : ''}
                  </tr>`
                : ''
            }
            ${
              p.oneOffAndMaintenance > 0
                ? `<tr class="sub-row">
                    <td><span class="acct-code">6255</span>設備修繕、訓練補助與專案支出</td>
                    <td class="num">${fmtAcct(-p.oneOffAndMaintenance)}</td>
                    <td class="num text-muted">${fmtPct(p.oneOffAndMaintenance, rev)}</td>
                    ${isMonthMode ? `<td class="num">${momDelta(-p.oneOffAndMaintenance, prev ? -prev.oneOffAndMaintenance : undefined)}</td>` : ''}
                  </tr>`
                : ''
            }
            <tr class="sub-row">
              <td><span class="acct-code">6260</span>折舊費用（義式機、磨豆機與生財器具・5年）</td>
              <td class="num">${fmtAcct(-p.depreciationEquip)}</td>
              <td class="num text-muted">${fmtPct(p.depreciationEquip, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.depreciationEquip, prev ? -prev.depreciationEquip : undefined)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">6270</span>攤銷費用（店面租賃權益改良裝潢・3年）</td>
              <td class="num">${fmtAcct(-p.amortizationLease)}</td>
              <td class="num text-muted">${fmtPct(p.amortizationLease, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.amortizationLease, prev ? -prev.amortizationLease : undefined)}</td>` : ''}
            </tr>
            <tr class="subtotal-row">
              <td><span class="acct-code">6900</span>營業利益 (Operating Income / EBIT)</td>
              <td class="num ${p.operatingIncome >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(p.operatingIncome)}</td>
              <td class="num">${fmtPct(p.operatingIncome, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.operatingIncome, prev?.operatingIncome)}</td>` : ''}
            </tr>

            <tr class="sec-row"><td colspan="${isMonthMode ? 4 : 3}">營業外收入及支出與所得稅</td></tr>
            <tr class="sub-row">
              <td><span class="acct-code">7510</span>銀行借款利息費用</td>
              <td class="num">${fmtAcct(-p.interestExpense)}</td>
              <td class="num text-muted">${fmtPct(p.interestExpense, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.interestExpense, prev ? -prev.interestExpense : undefined)}</td>` : ''}
            </tr>
            ${
              p.nonOperatingOther !== 0
                ? `<tr class="sub-row">
                    <td><span class="acct-code">7590</span>處分固定資產損益及沒收押金損失</td>
                    <td class="num ${p.nonOperatingOther >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(p.nonOperatingOther)}</td>
                    <td class="num text-muted">${fmtPct(Math.abs(p.nonOperatingOther), rev)}</td>
                    ${isMonthMode ? `<td class="num">—</td>` : ''}
                  </tr>`
                : ''
            }
            <tr class="subtotal-row">
              <td><span class="acct-code">7900</span>稅前淨利 (EBT)</td>
              <td class="num">${fmtAcct(p.preTaxIncome)}</td>
              <td class="num">${fmtPct(p.preTaxIncome, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.preTaxIncome, prev?.preTaxIncome)}</td>` : ''}
            </tr>
            <tr class="sub-row">
              <td><span class="acct-code">7950</span>所得稅費用（暫估 20% 營利事業所得稅）</td>
              <td class="num">${fmtAcct(-p.incomeTaxExpense)}</td>
              <td class="num text-muted">${fmtPct(p.incomeTaxExpense, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(-p.incomeTaxExpense, prev ? -prev.incomeTaxExpense : undefined)}</td>` : ''}
            </tr>
            <tr class="grand-row">
              <td><span class="acct-code">8200</span>本期稅後淨利 (Net Income)</td>
              <td class="num ${p.netIncome >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(p.netIncome)}</td>
              <td class="num">${fmtPct(p.netIncome, rev)}</td>
              ${isMonthMode ? `<td class="num">${momDelta(p.netIncome, prev?.netIncome)}</td>` : ''}
            </tr>
          </tbody>
        </table>
      </div>

      <div style="font-size:12px; color:var(--ink-secondary); padding:10px 12px; background:var(--bg-subtle); border-radius:var(--radius-sm); display:flex; flex-wrap:wrap; gap:16px;">
        <span><strong>統一發票 5% 營業稅備忘：</strong></span>
        <span>含稅門市收銀總額 <strong class="font-mono">${fmtNT(p.grossTaxInclusiveSales)}</strong></span>
        <span>銷項稅額 <strong class="font-mono">${fmtNT(p.vatOutput)}</strong></span>
        <span>進項稅額抵扣 <strong class="font-mono">${fmtNT(p.vatInput)}</strong></span>
        ${p.vatRemittedCash > 0 ? `<span class="text-neg">本期雙月實繳國庫 <strong class="font-mono">${fmtNT(p.vatRemittedCash)}</strong></span>` : ''}
      </div>
    </div>
  `;

  document.getElementById('pnl-mode-m')?.addEventListener('click', () => {
    pnlPeriodMode = 'month';
    render();
  });
  document.getElementById('pnl-mode-y')?.addEventListener('click', () => {
    pnlPeriodMode = 'ytd';
    render();
  });
}

function renderBalanceSheetSubtab(container, archive) {
  const bs = archive ? archive.balanceSheet : engine.getBalanceSheet();
  const storeList = archive ? archive.storeSnapshots : engine.stores;
  const roastCost = archive ? archive.roasteryEquipCost : engine.roasteryEquipCost;
  const roastDep = archive ? archive.roasteryAccumDep : engine.roasteryAccumDep;

  container.innerHTML = `
    <div class="grid-3">
      <div class="stat-tile">
        <span>流動比率 (Current Ratio)</span>
        <strong class="${bs.currentRatio !== null && bs.currentRatio < 1.2 ? 'text-neg' : 'text-pos'}">${bs.currentRatio === null ? '無流動負債' : `${bs.currentRatio}x`}</strong>
      </div>
      <div class="stat-tile">
        <span>負債比率 (Debt Ratio)</span>
        <strong class="${bs.debtRatio > 60 ? 'text-neg' : ''}">${bs.debtRatio}%</strong>
      </div>
      <div class="stat-tile">
        <span>年化股東權益報酬率 (ROE)</span>
        <strong class="${bs.annualRoe !== null && bs.annualRoe < 0 ? 'text-neg' : 'text-pos'}">${bs.annualRoe === null ? '尚待結算' : `${bs.annualRoe}%`}</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>${engine.brandName} · 資產負債表 (Balance Sheet)${archive ? ` · 歷史歸檔` : ''}</span>
        <span class="text-muted font-mono" style="font-size:12px; font-weight:400;">基準日：${bs.asOf} · 單位：新台幣元</span>
      </div>

      <div class="grid-2" style="align-items:start;">
        <!-- Left Column: Assets -->
        <table class="acct-table">
          <thead>
            <tr><th>資產項目 (Assets)</th><th class="num">金額 (NT$)</th></tr>
          </thead>
          <tbody>
            <tr class="sec-row"><td colspan="2">流動資產 (Current Assets)</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1100</span>現金及銀行存款</td><td class="num">${fmtAcct(bs.cash)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1170</span>應收帳款（B2B／加盟月結）</td><td class="num">${fmtAcct(bs.accountsReceivable)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1300</span>原物料存貨（熟豆、鮮乳與杯材）</td><td class="num">${fmtAcct(bs.inventory)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1410</span>留抵營業稅額（5% 進項餘額）</td><td class="num">${fmtAcct(bs.vatInputCarryforward)}</td></tr>
            <tr class="subtotal-row"><td>流動資產小計</td><td class="num">${fmtAcct(bs.currentAssets)}</td></tr>

            <tr class="sec-row"><td colspan="2">非流動資產 (Non-Current Assets)</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1610</span>生財器具與商用設備（原始取得成本）</td><td class="num">${fmtAcct(bs.equipGross)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1619</span>減：累計折舊—生財器具</td><td class="num text-muted">${fmtAcct(-bs.accumDep)}</td></tr>
            <tr class="sub-row"><td style="color:var(--ink-secondary);"><span class="acct-code"></span>生財器具帳面淨額</td><td class="num">${fmtAcct(bs.equipNet)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1640</span>租賃權益改良（門市裝潢原始成本）</td><td class="num">${fmtAcct(bs.leaseGross)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1649</span>減：累計攤銷—租賃改良</td><td class="num text-muted">${fmtAcct(-bs.accumAmort)}</td></tr>
            <tr class="sub-row"><td style="color:var(--ink-secondary);"><span class="acct-code"></span>租賃權益改良帳面淨額</td><td class="num">${fmtAcct(bs.leaseNet)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">1920</span>存出保證金（各門市租賃押金）</td><td class="num">${fmtAcct(bs.deposits)}</td></tr>
            <tr class="subtotal-row"><td>非流動資產小計</td><td class="num">${fmtAcct(bs.nonCurrentAssets)}</td></tr>

            <tr class="grand-row">
              <td><span class="acct-code">1000</span>資產總計 (Total Assets)</td>
              <td class="num">${fmtAcct(bs.totalAssets)}</td>
            </tr>
          </tbody>
        </table>

        <!-- Right Column: Liabilities & Equity -->
        <table class="acct-table">
          <thead>
            <tr><th>負債及權益項目 (Liabilities &amp; Equity)</th><th class="num">金額 (NT$)</th></tr>
          </thead>
          <tbody>
            <tr class="sec-row"><td colspan="2">流動負債 (Current Liabilities)</td></tr>
            <tr class="sub-row"><td><span class="acct-code">2170</span>應付帳款（豆商／乳品月結貨款）</td><td class="num">${fmtAcct(bs.accountsPayable)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">2190</span>應付營業稅（待雙月申報繳納）</td><td class="num">${fmtAcct(bs.vatPayable)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">2230</span>應付所得稅（暫估 20%・五月繳納）</td><td class="num">${fmtAcct(bs.taxPayable)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">2320</span>一年內到期之長期銀行借款</td><td class="num">${fmtAcct(bs.currentDebt)}</td></tr>
            <tr class="subtotal-row"><td>流動負債小計</td><td class="num">${fmtAcct(bs.currentLiabilities)}</td></tr>

            <tr class="sec-row"><td colspan="2">非流動負債 (Non-Current Liabilities)</td></tr>
            <tr class="sub-row"><td><span class="acct-code">2540</span>長期銀行借款（一年以上到期）</td><td class="num">${fmtAcct(bs.longTermDebt)}</td></tr>
            <tr class="subtotal-row"><td>負債總計 (Total Liabilities)</td><td class="num">${fmtAcct(bs.totalLiabilities)}</td></tr>

            <tr class="sec-row"><td colspan="2">股東權益 (Equity)</td></tr>
            <tr class="sub-row"><td><span class="acct-code">3100</span>實收資本額（開業投入股本）</td><td class="num">${fmtAcct(bs.paidInCapital)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">3350</span>累積盈虧（前期保留盈餘）</td><td class="num">${fmtAcct(bs.retainedEarnings)}</td></tr>
            <tr class="sub-row"><td><span class="acct-code">3351</span>本期損益</td><td class="num ${bs.currentPeriodNetIncome >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(bs.currentPeriodNetIncome)}</td></tr>
            <tr class="subtotal-row"><td>股東權益總計 (Total Equity)</td><td class="num">${fmtAcct(bs.totalEquity)}</td></tr>

            <tr class="grand-row">
              <td><span class="acct-code">2+3</span>負債及權益總計</td>
              <td class="num">${fmtAcct(bs.totalLiabilities + bs.totalEquity)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="reconcile-bar">
        <span>✓ 會計恆等式試算平衡檢核：資產總計 (${fmtNT(bs.totalAssets)}) ＝ 負債總計 (${fmtNT(bs.totalLiabilities)}) ＋ 權益總計 (${fmtNT(bs.totalEquity)})</span>
        <span class="font-mono">差額：NT$${bs.balanceDiff}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>固定資產原始取得成本與折舊攤銷明細表 (Fixed Asset Schedule)</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">設備耐用 60 個月・裝潢依租期 36 個月直線攤銷</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="acct-table">
          <thead>
            <tr>
              <th>資產歸屬與項目</th>
              <th class="num">原始取得成本 (原價)</th>
              <th class="num">累計折舊／攤銷</th>
              <th class="num">帳面淨值</th>
              <th class="num">每月攤提</th>
            </tr>
          </thead>
          <tbody>
            ${storeList
              .map(
                (s) => `
                <tr>
                  <td><strong>${s.name}</strong> · 生財器具與吧台設備</td>
                  <td class="num">${fmtAcct(s.equipCost)}</td>
                  <td class="num text-muted">${fmtAcct(-s.accumDepEquip)}</td>
                  <td class="num"><strong>${fmtAcct(s.equipCost - s.accumDepEquip)}</strong></td>
                  <td class="num text-muted">${fmtAcct(Math.round(s.equipCost / 60))}/月</td>
                </tr>
                <tr>
                  <td><strong>${s.name}</strong> · 租賃權益改良（裝潢水電）</td>
                  <td class="num">${fmtAcct(s.leaseCost)}</td>
                  <td class="num text-muted">${fmtAcct(-s.accumAmortLease)}</td>
                  <td class="num"><strong>${fmtAcct(s.leaseCost - s.accumAmortLease)}</strong></td>
                  <td class="num text-muted">${fmtAcct(Math.round(s.leaseCost / 36))}/月</td>
                </tr>
              `
              )
              .join('')}
            ${
              roastCost > 0
                ? `<tr>
                    <td><strong>中央烘豆工坊</strong> · 15kg 商用烘豆機與排煙設備</td>
                    <td class="num">${fmtAcct(roastCost)}</td>
                    <td class="num text-muted">${fmtAcct(-roastDep)}</td>
                    <td class="num"><strong>${fmtAcct(roastCost - roastDep)}</strong></td>
                    <td class="num text-muted">${fmtAcct(Math.round(roastCost / 60))}/月</td>
                  </tr>`
                : ''
            }
            <tr class="subtotal-row">
              <td>固定資產與租賃改良合計</td>
              <td class="num">${fmtAcct(bs.equipGross + bs.leaseGross)}</td>
              <td class="num text-muted">${fmtAcct(-(bs.accumDep + bs.accumAmort))}</td>
              <td class="num">${fmtAcct(bs.equipNet + bs.leaseNet)}</td>
              <td class="num text-muted">${fmtAcct(Math.round(bs.equipGross / 60) + Math.round(bs.leaseGross / 36))}/月</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderCashFlowSubtab(container, archive) {
  const cf = archive ? archive.cashFlow : engine.lastCashFlow;
  if (!cf) {
    container.innerHTML = `
      <div class="card">
        <div class="card-title"><span>間接法現金流量表 (Statement of Cash Flows)</span></div>
        <p class="text-muted" style="font-size:13px;">點擊右上角「結算本月帳務 →」完成第一個月關帳作業後，系統將自動編製營業、投資、籌資三大活動之現金流量調節表。</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid-3">
      <div class="stat-tile">
        <span>營業活動現金流 (CFO)</span>
        <strong class="${cf.cfo >= 0 ? 'text-pos' : 'text-neg'}">${cf.cfo >= 0 ? '+' : ''}${fmtNT(cf.cfo)}</strong>
      </div>
      <div class="stat-tile">
        <span>投資活動現金流 (CFI)</span>
        <strong class="${cf.cfi >= 0 ? 'text-pos' : 'text-neg'}">${cf.cfi >= 0 ? '+' : ''}${fmtNT(cf.cfi)}</strong>
      </div>
      <div class="stat-tile">
        <span>籌資活動現金流 (CFF)</span>
        <strong class="${cf.cff >= 0 ? 'text-pos' : 'text-neg'}">${cf.cff >= 0 ? '+' : ''}${fmtNT(cf.cff)}</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>${engine.brandName} · 現金流量表—間接法 (Indirect Method)${archive ? ` · 歷史歸檔` : ''}</span>
        <span class="text-muted font-mono" style="font-size:12px; font-weight:400;">期間：${cf.label} · 單位：新台幣元</span>
      </div>

      <table class="acct-table">
        <thead>
          <tr><th>現金流量項目</th><th class="num">金額 (NT$)</th></tr>
        </thead>
        <tbody>
          <tr class="sec-row"><td colspan="2">一、營業活動之現金流量 (Operating Activities)</td></tr>
          <tr class="sub-row"><td>本期稅後淨利 (Net Income)</td><td class="num">${fmtAcct(cf.netIncome)}</td></tr>
          <tr class="sub-row"><td>加回：折舊與租賃改良攤銷（非現金費用）</td><td class="num text-pos">${fmtAcct(cf.depreciationAndAmort)}</td></tr>
          ${
            cf.nonCashDisposalAdjust !== 0
              ? `<tr class="sub-row"><td>調整：處分固定資產損益及沒收押金（非現金項目）</td><td class="num">${fmtAcct(cf.nonCashDisposalAdjust)}</td></tr>`
              : ''
          }
          <tr class="sub-row"><td>應收帳款（增加）／減少</td><td class="num">${fmtAcct(cf.cfDeltaAR)}</td></tr>
          <tr class="sub-row"><td>原物料存貨（增加）／減少</td><td class="num">${fmtAcct(cf.cfDeltaInv)}</td></tr>
          <tr class="sub-row"><td>應付貨款增加／（減少）</td><td class="num">${fmtAcct(cf.cfDeltaAP)}</td></tr>
          <tr class="sub-row"><td>營業稅留抵／應付營業稅及所得稅淨變動</td><td class="num">${fmtAcct(cf.cfDeltaVatAndTax)}</td></tr>
          <tr class="subtotal-row">
            <td>營業活動之淨現金流入／（流出）(CFO)</td>
            <td class="num ${cf.cfo >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(cf.cfo)}</td>
          </tr>

          <tr class="sec-row"><td colspan="2">二、投資活動之現金流量 (Investing Activities)</td></tr>
          <tr class="sub-row"><td>購置商用咖啡器材、烘豆機與生財設備（未稅）</td><td class="num">${fmtAcct(cf.investingEquipOut)}</td></tr>
          <tr class="sub-row"><td>新展門市裝潢工程與頂讓資本支出（未稅）</td><td class="num">${fmtAcct(cf.investingLeaseOut)}</td></tr>
          <tr class="sub-row"><td>存出保證金（新店租賃押金）增加</td><td class="num">${fmtAcct(cf.investingDepositOut)}</td></tr>
          <tr class="sub-row"><td>處分結束門市設備收回價款</td><td class="num">${fmtAcct(cf.investingDisposalIn)}</td></tr>
          <tr class="subtotal-row">
            <td>投資活動之淨現金流入／（流出）(CFI)</td>
            <td class="num ${cf.cfi >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(cf.cfi)}</td>
          </tr>

          <tr class="sec-row"><td colspan="2">三、籌資活動之現金流量 (Financing Activities)</td></tr>
          <tr class="sub-row"><td>舉借銀行青創／週轉／設備專案貸款</td><td class="num">${fmtAcct(cf.financingLoanIn)}</td></tr>
          <tr class="sub-row"><td>償還銀行貸款本金（含月付本金及提前清償）</td><td class="num">${fmtAcct(cf.financingLoanOut)}</td></tr>
          <tr class="subtotal-row">
            <td>籌資活動之淨現金流入／（流出）(CFF)</td>
            <td class="num ${cf.cff >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(cf.cff)}</td>
          </tr>

          <tr class="subtotal-row">
            <td>本期現金及約當現金淨增加／（減少）數</td>
            <td class="num ${cf.netCashChange >= 0 ? 'text-pos' : 'text-neg'}">${fmtAcct(cf.netCashChange)}</td>
          </tr>
          <tr class="sub-row">
            <td>加：期初現金及銀行存款餘額</td>
            <td class="num">${fmtAcct(cf.openingCash)}</td>
          </tr>
          <tr class="grand-row">
            <td>期末現金及銀行存款餘額</td>
            <td class="num">${fmtAcct(cf.endingCash)}</td>
          </tr>
        </tbody>
      </table>

      <div class="reconcile-bar">
        <span>✓ 現金流勾稽驗證：期末現金 (${fmtNT(cf.endingCash)}) 與資產負債表「1100 現金及銀行存款」完全一致</span>
        <span class="font-mono">誤差：NT$${cf.reconcileDiff}</span>
      </div>
    </div>
  `;
}

function renderStoreKpiSubtab(container, archive) {
  const storeList = archive ? archive.storeSnapshots : engine.stores;
  container.innerHTML = `
    <div class="card">
      <div class="card-title">
        <span>各直營門市單店管理損益與原始成本明細 (Unit Economics)${archive ? ` · 歷史歸檔（${archive.label}）` : ''}</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">主要成本率 (Prime Cost = 食材 + 人事) 餐飲業警戒線為 60%</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>門市名稱</th>
              <th class="num">未稅營收</th>
              <th class="num">食材成本 (比)</th>
              <th class="num">人事成本 (比)</th>
              <th class="num">主要成本率</th>
              <th class="num">租金成本 (比)</th>
              <th class="num">折舊與攤銷</th>
              <th class="num">含折舊淨利</th>
              <th class="num">日損益兩平</th>
            </tr>
          </thead>
          <tbody>
            ${storeList
              .map((s) => {
                const lm = s.lastMonth;
                if (!lm) {
                  return `<tr><td><strong>${s.name}</strong><div class="text-muted" style="font-size:11px;">原建置投入 ${fmtNT(s.equipCost + s.leaseCost + s.depositPaid)}</div></td><td colspan="8" class="num text-muted">尚待結算首月帳務</td></tr>`;
                }
                return `
                  <tr>
                    <td>
                      <strong>${s.name}</strong>
                      <div class="text-muted" style="font-size:11px;">出杯 ${lm.served.toLocaleString()} · 原投入 ${fmtNT(s.equipCost + s.leaseCost + s.depositPaid)}</div>
                    </td>
                    <td class="num">${fmtNT(lm.netRev)}</td>
                    <td class="num ${lm.foodCostPct > 33 ? 'text-neg' : ''}">
                      ${fmtNT(lm.cogs)}
                      <div class="text-muted" style="font-size:10.5px;">${lm.foodCostPct}%</div>
                    </td>
                    <td class="num">
                      ${fmtNT(lm.payroll)}
                      <div class="text-muted" style="font-size:10.5px;">${lm.laborPct}%</div>
                    </td>
                    <td class="num ${lm.primeCostPct > 60 ? 'text-neg' : 'text-pos'}"><strong>${lm.primeCostPct}%</strong></td>
                    <td class="num ${lm.rentPct > 18 ? 'text-neg' : ''}">
                      ${fmtNT(lm.rent)}
                      <div class="text-muted" style="font-size:10.5px;">${lm.rentPct}%</div>
                    </td>
                    <td class="num text-muted">${fmtNT(lm.depreciation)}</td>
                    <td class="num ${lm.profit >= 0 ? 'text-pos' : 'text-neg'}">
                      <strong>${lm.profit >= 0 ? '+' : ''}${fmtNT(lm.profit)}</strong>
                      <div class="text-muted" style="font-size:10.5px;">EBITDA ${fmtNT(lm.ebitda)}</div>
                    </td>
                    <td class="num">${lm.breakEvenDailyCups} 杯/日</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span>每月品牌行銷與在地曝光預算</span></div>
      <div style="max-width:520px;">
        ${renderCustomSelect({
          id: 'sel-marketing-budget',
          label: 'Instagram / Google 地圖廣告投放級距（含稅預算・可扣 5% 進項稅）',
          options: [
            { id: '0', label: 'NT$0 / 月（完全依靠自然客流與熟客口碑）', sub: '零廣告費用，成長較慢但利潤率高' },
            { id: '12000', label: 'NT$12,000 / 月（基礎社群貼文與地標維護）', sub: '多數獨立咖啡館標準預算，維持穩定新客觸及' },
            { id: '35000', label: 'NT$35,000 / 月（區域 KOL 合作與精準廣告）', sub: '明顯拉抬商圈陌生客來店率，適合新店開幕期' },
            { id: '75000', label: 'NT$75,000 / 月（多店聯合品牌形象檔期）', sub: '適合 3 店以上連鎖階段衝刺知名度' }
          ],
          value: String(engine.monthlyMarketing)
        })}
      </div>
    </div>
  `;

  bindCustomSelect(container, 'sel-marketing-budget', (v) => {
    engine.monthlyMarketing = Number(v);
    engine.save();
    render();
  });
}

// =========================================================================
// View 8: Save Slots, JSON Backup Export/Import & Career History Archive
// =========================================================================
function triggerJsonDownload(jsonStr, filename) {
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function renderSaves(root) {
  const slots = engine.listSaveSlots();
  const careers = engine.listCareerRecords();
  const cur = engine.getRunSummary();
  const defaultLabel = `${cur.brandName} · ${cur.dateLabel}（${cur.storeCount} 店）`;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>存檔管理與歷屆經營紀錄</h1>
        <p>系統每步操作皆自動存檔於本機瀏覽器；你也可建立多組手動存檔節點、匯出／匯入 .JSON 備份檔，並查閱過去所有品牌營運戰績</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button id="btn-export-json" class="btn btn-sm">匯出目前進度 (.JSON)</button>
        <button id="btn-import-json-trigger" class="btn btn-sm">匯入備份檔 (.JSON)</button>
        <input id="input-import-json" type="file" accept=".json,application/json" style="display:none;" />
      </div>
    </div>

    ${
      saveNotice
        ? `<div class="reconcile-bar" style="${saveNotice.ok ? '' : 'background:var(--negative-soft); color:var(--negative);'}">
            <span>${saveNotice.ok ? '✓' : '✕'} ${saveNotice.msg}</span>
            <button id="btn-dismiss-notice" class="btn btn-sm" style="border:none; background:transparent; color:inherit;">關閉</button>
          </div>`
        : ''
    }

    <div class="grid-3">
      <div class="stat-tile">
        <span>自動存檔狀態（目前工作台）</span>
        <strong style="font-size:13.5px;">${engine.lastSavedAt || '已啟用即時自動儲存'}</strong>
      </div>
      <div class="stat-tile">
        <span>已建立手動存檔節點</span>
        <strong>${slots.length} / 20 組</strong>
      </div>
      <div class="stat-tile">
        <span>歷屆品牌經營紀錄</span>
        <strong>${careers.length} 筆</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>建立手動存檔節點（可於展店、借款、議價前建立備份）</span>
        <span class="text-muted font-mono" style="font-size:12px; font-weight:400;">目前淨值：${fmtNT(cur.totalEquity)} · 現金：${fmtNT(cur.cash)}</span>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <input id="input-save-label" type="text" class="text-input" style="flex:1; min-width:220px;" value="${defaultLabel}" maxlength="40" placeholder="輸入存檔備註名稱（例如：簽第二間店約前備份）" />
        <button id="btn-create-slot" class="btn btn-accent">建立手動存檔</button>
        <button id="btn-archive-career" class="btn">封存本局戰績至歷屆紀錄</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>手動存檔清冊（點擊讀取即可還原當時完整帳務與門市進度）</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">最多保存 20 組本機存檔</span>
      </div>
      ${
        slots.length === 0
          ? `<p class="text-muted" style="font-size:13px;">尚無手動存檔。於上方輸入名稱並點擊「建立手動存檔」，即可保存目前完整進度，日後隨時回溯讀取。</p>`
          : `<div style="overflow-x:auto;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>存檔名稱與時間</th>
                    <th>品牌／期別</th>
                    <th class="num">直營／加盟</th>
                    <th class="num">帳戶現金</th>
                    <th class="num">股東權益淨值</th>
                    <th class="num">操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${slots
                    .map(
                      (s) => `
                    <tr>
                      <td>
                        <div style="font-weight:600; font-size:13px;">${s.label}</div>
                        <div class="text-muted font-mono" style="font-size:11px;">儲存於 ${s.savedAt}</div>
                      </td>
                      <td>
                        <div>${s.summary?.brandName || '—'}</div>
                        <div class="text-muted font-mono" style="font-size:11px;">${s.summary?.dateLabel || '—'} · 評分 ${typeof s.summary?.avgRating === 'number' ? s.summary.avgRating.toFixed(1) : '—'}★</div>
                      </td>
                      <td class="num" style="white-space:nowrap;">${s.summary?.storeCount ?? 0} / ${s.summary?.franchiseeCount ?? 0}</td>
                      <td class="num">${fmtNT(s.summary?.cash ?? 0)}</td>
                      <td class="num"><strong>${fmtNT(s.summary?.totalEquity ?? 0)}</strong></td>
                      <td class="num" style="white-space:nowrap;">
                        <button class="btn btn-sm btn-primary" data-load-slot="${s.id}">讀取</button>
                        <button class="btn btn-sm" data-overwrite-slot="${s.id}">覆寫</button>
                        <button class="btn btn-sm" data-dl-slot="${s.id}">.JSON</button>
                        <button class="btn btn-sm btn-danger" data-del-slot="${s.id}">刪除</button>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
      }
    </div>

    <div class="card">
      <div class="card-title">
        <span>歷屆經營紀錄（跨局永久保存之品牌營運成績單）</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">「重新開業」或「歇業結案」時自動寫入，不隨重開清除</span>
      </div>
      ${
        careers.length === 0
          ? `<p class="text-muted" style="font-size:13px;">目前尚無已結案或封存的歷屆經營紀錄。當你點選「封存本局戰績至歷屆紀錄」、重新開業或結束營業時，該局最終成績會自動記錄於此。</p>`
          : `<div style="overflow-x:auto;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>品牌與開業路線</th>
                    <th>營運期別</th>
                    <th class="num" style="white-space:nowrap;">店數</th>
                    <th class="num">期末現金</th>
                    <th class="num">期末股東權益</th>
                    <th class="num">累計稅後損益</th>
                    <th class="num" style="white-space:nowrap;">均分</th>
                    <th class="num">結案狀態</th>
                    <th class="num"></th>
                  </tr>
                </thead>
                <tbody>
                  ${careers
                    .map((c) => {
                      const stCls = c.status.includes('歇業') ? 'tag-neg' : c.status.includes('封存') ? 'tag-pos' : 'tag-info';
                      return `
                        <tr>
                          <td>
                            <div style="font-weight:600; font-size:13px;">${c.brandName}</div>
                            <div class="text-muted" style="font-size:11px;">${c.startModeLabel} · 記錄於 ${c.recordedAt}</div>
                          </td>
                          <td style="white-space:nowrap;">
                            <div class="font-mono" style="font-size:12px;">${c.dateLabel}</div>
                            <div class="text-muted" style="font-size:11px;">已結算 ${c.closedMonths ?? Math.max(0, (c.elapsedMonths || 1) - 1)} 個月</div>
                          </td>
                          <td class="num" style="white-space:nowrap;">${c.storeCount} / ${c.franchiseeCount}</td>
                          <td class="num">${fmtNT(c.cash)}</td>
                          <td class="num"><strong>${fmtNT(c.totalEquity)}</strong></td>
                          <td class="num ${(c.cumulativeNetIncome || 0) >= 0 ? 'text-pos' : 'text-neg'}">${(c.cumulativeNetIncome || 0) >= 0 ? '+' : ''}${fmtNT(c.cumulativeNetIncome || 0)}</td>
                          <td class="num" style="white-space:nowrap;">${typeof c.avgRating === 'number' ? c.avgRating.toFixed(1) : '—'} ★</td>
                          <td class="num" style="white-space:nowrap;"><span class="tag ${stCls}">${c.status}</span></td>
                          <td class="num" style="white-space:nowrap;"><button class="btn btn-sm btn-danger" data-del-career="${c.id}">刪除</button></td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>`
      }
    </div>
  `;

  document.getElementById('btn-dismiss-notice')?.addEventListener('click', () => {
    saveNotice = null;
    render();
  });

  document.getElementById('btn-create-slot')?.addEventListener('click', () => {
    const label = document.getElementById('input-save-label')?.value || '';
    const res = engine.saveToSlot(label);
    saveNotice = { ok: res.ok, msg: res.msg };
    render();
  });

  document.getElementById('btn-archive-career')?.addEventListener('click', () => {
    const res = engine.archiveCurrentRun('階段性封存紀錄');
    saveNotice = { ok: res.ok, msg: res.msg };
    render();
  });

  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const jsonStr = engine.exportSaveJson();
    if (jsonStr) {
      triggerJsonDownload(jsonStr, `${engine.brandName}_營運存檔_${engine.dateLabel}.json`);
      saveNotice = { ok: true, msg: `已匯出目前進度備份檔（${engine.brandName} · ${engine.dateLabel}）。` };
      render();
    }
  });

  const fileInput = document.getElementById('input-import-json');
  document.getElementById('btn-import-json-trigger')?.addEventListener('click', () => {
    fileInput?.click();
  });
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = engine.importSaveJson(String(reader.result || ''));
      saveNotice = { ok: res.ok, msg: res.msg };
      if (res.ok) {
        selectedArchiveId = 'latest';
        recordFilter = 'all';
        recordQuery = '';
      }
      render();
    };
    reader.readAsText(file, 'utf-8');
  });

  root.querySelectorAll('[data-load-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = engine.loadFromSlot(btn.dataset.loadSlot);
      saveNotice = { ok: res.ok, msg: res.msg };
      if (res.ok) {
        selectedArchiveId = 'latest';
        recordFilter = 'all';
        recordQuery = '';
      }
      render();
    });
  });

  root.querySelectorAll('[data-overwrite-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = document.getElementById('input-save-label')?.value || '';
      const res = engine.saveToSlot(label, btn.dataset.overwriteSlot);
      saveNotice = { ok: res.ok, msg: res.msg };
      render();
    });
  });

  root.querySelectorAll('[data-dl-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = slots.find((s) => s.id === btn.dataset.dlSlot);
      const jsonStr = engine.exportSaveJson(btn.dataset.dlSlot);
      if (jsonStr && slot) {
        triggerJsonDownload(jsonStr, `${slot.label.replace(/[\\/:*?"<>|]/g, '_')}.json`);
        saveNotice = { ok: true, msg: `已下載存檔「${slot.label}」備份檔 (.json)。` };
        render();
      }
    });
  });

  root.querySelectorAll('[data-del-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = engine.deleteSaveSlot(btn.dataset.delSlot);
      saveNotice = { ok: res.ok, msg: res.msg };
      render();
    });
  });

  root.querySelectorAll('[data-del-career]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = engine.deleteCareerRecord(btn.dataset.delCareer);
      saveNotice = { ok: res.ok, msg: res.msg };
      render();
    });
  });
}

// =========================================================================
// Onboarding & Insolvency Modal
// =========================================================================
function renderModals() {
  const backdrop = document.getElementById('setup-modal');
  const box = document.getElementById('setup-modal-box');

  if (engine.needsSetup) {
    const existingSlots = engine.listSaveSlots();
    backdrop.classList.add('open');
    box.innerHTML = `
      <div>
        <div class="tag tag-accent" style="margin-bottom:8px;">開業登記與起點決策</div>
        <h2 style="font-size:19px; font-weight:700;">創立你的第一間咖啡館</h2>
        <p class="text-muted" style="font-size:13px; margin-top:4px;">先為你的品牌命名，並比較三種開業路線的原始投入成本結構：</p>
      </div>
      <div>
        <label class="cselect-label" for="input-brand-name">品牌／店鋪名稱</label>
        <input id="input-brand-name" type="text" class="text-input" value="${engine.brandName}" maxlength="18" placeholder="例如：拾光珈琲事務所" />
      </div>
      <div style="display:flex; flex-direction:column; gap:9px;">
        <button class="mode-option" data-start-mode="independent">
          <strong style="font-size:14px;">1. 獨立自創精品品牌（12 坪大安泰順街空屋）</strong>
          <div class="font-mono" style="font-size:11.5px; color:var(--accent); margin-top:3px;">總投入資本 NT$2,110,000（裝潢原價 62萬＋設備原價 38萬＋押金 10.4萬＋備料留抵 8.6萬＋週轉金 92萬）</div>
          <div class="text-muted" style="font-size:12px; margin-top:2px;">Google 初始 4.2★。免權利金、自主選豆定價；口碑建立後會陸續收到外部加盟提案。</div>
        </button>
        <button class="mode-option" data-start-mode="takeover">
          <strong style="font-size:14px;">2. 承接頂讓咖啡店面（16 坪信義吳興街店面）</strong>
          <div class="font-mono" style="font-size:11.5px; color:var(--accent); margin-top:3px;">總投入資本 NT$1,767,000（頂讓裝潢 44萬＋設備原價 34萬＋押金 13.2萬＋備料留抵 7.5萬＋週轉金 78萬）</div>
          <div class="text-muted" style="font-size:12px; margin-top:2px;">附帶較大座位與第二台磨豆機；但前手留下的 Google 評分僅 3.7★，需救回熟客。</div>
        </button>
        <button class="mode-option" data-start-mode="franchisee">
          <strong style="font-size:14px;">3. 加盟既有知名連鎖品牌起步（12 坪街邊店）</strong>
          <div class="font-mono" style="font-size:11.5px; color:var(--accent); margin-top:3px;">總投入資本 NT$1,910,000（裝潢 62萬＋設備 38萬＋押金 10.4萬＋備料留抵 8.6萬＋週轉金 72萬）</div>
          <div class="text-muted" style="font-size:12px; margin-top:2px;">享有 4.5★ 品牌光環；每月須上繳 5% 權利金且總部原物料貴 15%，後期可買斷自立。</div>
        </button>
      </div>
      ${
        existingSlots.length > 0
          ? `<div style="border-top:1px solid var(--border-light); padding-top:12px; display:flex; flex-direction:column; gap:6px;">
              <div style="font-size:12px; font-weight:600; color:var(--ink-secondary);">或直接讀取先前保存的手動存檔（共 ${existingSlots.length} 組）</div>
              <div style="display:flex; flex-direction:column; gap:5px; max-height:130px; overflow-y:auto;">
                ${existingSlots
                  .slice(0, 4)
                  .map(
                    (s) => `
                  <button class="btn btn-sm" style="justify-content:space-between; width:100%;" data-modal-load="${s.id}">
                    <span>${s.label}</span>
                    <span class="font-mono text-muted" style="font-size:11px;">${s.summary?.dateLabel || ''} · ${fmtNT(s.summary?.cash ?? 0)}</span>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    `;

    box.querySelectorAll('[data-start-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = document.getElementById('input-brand-name')?.value || '拾光珈琲事務所';
        engine.init(btn.dataset.startMode, name);
        engine.save();
        backdrop.classList.remove('open');
        currentView = 'overview';
        saveNotice = null;
        render();
      });
    });

    box.querySelectorAll('[data-modal-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = engine.loadFromSlot(btn.dataset.modalLoad);
        if (res.ok) {
          backdrop.classList.remove('open');
          currentView = 'saves';
          saveNotice = { ok: true, msg: res.msg };
          render();
        }
      });
    });
    return;
  }

  if (engine.insolvent) {
    const existingSlots = engine.listSaveSlots();
    backdrop.classList.add('open');
    box.innerHTML = `
      <div>
        <div class="tag tag-neg" style="margin-bottom:8px;">資金周轉失靈</div>
        <h2 style="font-size:19px; font-weight:700;">公司帳戶透支，被迫結束營業</h2>
        <p class="text-muted" style="font-size:13px; margin-top:6px;">
          營運至 ${engine.dateLabel}，帳上現金缺口超過 -NT$300,000，已無法支付房租、員工薪資與銀行本息。本次營運成績已自動寫入「歷屆經營紀錄」。
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button id="btn-insolvent-restart" class="btn btn-accent">重新籌備開業</button>
        ${
          existingSlots.length > 0
            ? `<button id="btn-insolvent-load-latest" class="btn">讀回最近一次手動存檔（${existingSlots[0].label}）</button>`
            : ''
        }
      </div>
    `;
    document.getElementById('btn-insolvent-restart')?.addEventListener('click', () => {
      engine.resetAll(false);
      selectedArchiveId = 'latest';
      recordFilter = 'all';
      recordQuery = '';
      inboxFilter = 'all';
      saveNotice = null;
      render();
    });
    document.getElementById('btn-insolvent-load-latest')?.addEventListener('click', () => {
      const res = engine.loadFromSlot(existingSlots[0].id);
      if (res.ok) {
        currentView = 'saves';
        saveNotice = { ok: true, msg: res.msg };
        render();
      }
    });
    return;
  }

  backdrop.classList.remove('open');
}

// =========================================================================
// Main Render Loop
// =========================================================================
function render() {
  renderChrome();
  const body = document.getElementById('page-body');
  if (currentView === 'overview') renderOverview(body);
  else if (currentView === 'stores') renderStores(body);
  else if (currentView === 'menu') renderMenu(body);
  else if (currentView === 'expansion') renderExpansion(body);
  else if (currentView === 'banking') renderBanking(body);
  else if (currentView === 'records') renderRecords(body);
  else if (currentView === 'financials') renderFinancials(body);
  else if (currentView === 'saves') renderSaves(body);
  renderModals();
}

function boot() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentView = btn.dataset.view;
      if (currentView !== 'saves') saveNotice = null;
      render();
    });
  });

  document.getElementById('btn-close-month').addEventListener('click', () => {
    engine.closeMonth();
    selectedArchiveId = 'latest';
    render();
  });

  document.getElementById('btn-theme')?.addEventListener('click', () => {
    const root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    engine.resetAll(true);
    selectedArchiveId = 'latest';
    recordFilter = 'all';
    recordQuery = '';
    inboxFilter = 'all';
    saveNotice = null;
    render();
  });

  render();
}

window.addEventListener('DOMContentLoaded', boot);
