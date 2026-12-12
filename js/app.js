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

const fmtNT = (n) => {
  const sign = n < 0 ? '-' : '';
  return `${sign}NT$${Math.abs(Math.round(n)).toLocaleString()}`;
};

// =========================================================================
// Reusable Bespoke Custom Dropdown Component (Replaces native <select>)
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
// Clean Accounting Trend Chart (SVG, non-gamey)
// =========================================================================
function renderFinancialTrendSvg() {
  const hist = engine.history;
  if (!hist.length) {
    return `<div class="text-muted" style="font-size:13px; padding:12px 0;">完成第一個月帳務結算後，此處將顯示近半年營收與稅前淨利趨勢。</div>`;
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
        <span>■ 灰柱：月總營收</span>
        <span class="text-pos">■ 綠柱：月稅前淨利</span>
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
    const np = engine.lastPnl.netProfit;
    profEl.textContent = `${np >= 0 ? '+' : ''}${fmtNT(np)}`;
    profEl.className = `ledger-val ${np >= 0 ? 'text-pos' : 'text-neg'}`;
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
// View 1: Overview & Inbox (Proposals, HR, Suppliers)
// =========================================================================
function renderOverview(root) {
  const lastRev = engine.lastPnl ? fmtNT(engine.lastPnl.totalRevenue) : '尚未結算';
  const lastCf = engine.lastPnl ? `${engine.lastPnl.netCashFlow >= 0 ? '+' : ''}${fmtNT(engine.lastPnl.netCashFlow)}` : '尚未結算';

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>營運總覽與老闆收件匣</h1>
        <p>檢視公司現金流、門市口碑與待處理的商業提案（加盟合作、企業叫豆、設備報修與人事）</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="stat-tile">
        <span>上月合併總營收</span>
        <strong>${lastRev}</strong>
      </div>
      <div class="stat-tile">
        <span>上月淨現金流（含還本）</span>
        <strong class="${engine.lastPnl && engine.lastPnl.netCashFlow < 0 ? 'text-neg' : 'text-pos'}">${lastCf}</strong>
      </div>
      <div class="stat-tile">
        <span>進行中企業叫豆合約</span>
        <strong>${engine.b2bContracts.length} 份</strong>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>待處理提案與營運信件</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">共 ${engine.inbox.length} 則紀錄</span>
      </div>
      <div id="inbox-list" class="inbox-list"></div>
    </div>

    <div class="card">
      <div class="card-title"><span>近半年營收與稅前淨利趨勢</span></div>
      ${renderFinancialTrendSvg()}
    </div>
  `;

  const inboxEl = document.getElementById('inbox-list');
  inboxEl.innerHTML = engine.inbox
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
          : m.category === '企業合作'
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
  const salvage = Math.round(st.investedCapex * 0.3);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>直營門市與現場營運管理</h1>
        <p>檢視各店租約、正兼職人員排班負荷、商用器材採購，以及內用與外送平台規範</p>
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
            ? `<button id="btn-close-store" class="btn btn-danger btn-sm">結束營業並頂讓設備（回收 ${fmtNT(salvage)}）</button>`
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
          <span>上月單店淨利</span>
          <strong class="${!lm ? 'text-muted' : lm.profit >= 0 ? 'text-pos' : 'text-neg'}">${lm ? (lm.profit >= 0 ? '+' : '') + fmtNT(lm.profit) : '尚待結算'}</strong>
        </div>
      </div>

      ${
        lm
          ? `<div style="font-size:12.5px; color:var(--ink-secondary); padding:10px 12px; background:var(--bg-subtle); border-radius:var(--radius-sm); display:flex; flex-wrap:wrap; gap:16px;">
              <span>上月出杯／點單：<strong>${lm.served.toLocaleString()}</strong>（產能上限 ${cap.toLocaleString()}）</span>
              <span>尖峰負荷率：<strong class="${lm.utilizationPct > 105 ? 'text-neg' : 'text-pos'}">${lm.utilizationPct}%</strong>${lm.lostOrders > 0 ? `（排隊流失約 ${lm.lostOrders.toLocaleString()} 單）` : ''}</span>
              ${lm.deliveryCommission > 0 ? `<span>外送平台抽成支出：<strong class="text-neg">-${fmtNT(lm.deliveryCommission)}</strong></span>` : ''}
            </div>`
          : ''
      }
    </div>

    <div class="grid-2">
      <!-- Staffing Card -->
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
                <div class="text-muted" style="font-size:11.5px;">含勞健保月支 NT$56,600 · 穩定現場品管與排班</div>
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
                <div class="text-muted" style="font-size:11.5px;">含勞健保月支 NT$44,800 · 負責義式濃縮與手沖出杯</div>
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
                <div class="text-muted" style="font-size:11.5px;">月排班含勞保約 NT$20,500 · 支援早午尖峰點餐出餐</div>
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

      <!-- Store Operations Policies (Custom Beautiful Dropdowns) -->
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

    <!-- Commercial Equipment Procurement (NOT "Level Upgrades") -->
    <div class="card">
      <div class="card-title">
        <span>商用吧台器材與設備採購</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">店內標準配置：基礎雙孔義式機、單台磨豆機、製冰機與冷藏工作台</span>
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
            : `<button id="btn-build-roastery" class="btn btn-sm" ${engine.cash >= 680000 ? '' : 'disabled'}>添購 15kg 商用烘豆機與排煙室（NT$680,000）</button>`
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
        <span>全品牌價目表與毛利試算</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">餐飲業健康食材成本率建議壓在 26%–33% 之間</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>品項名稱</th>
              <th class="num">市面參考價</th>
              <th class="num">單份原料＋杯材成本</th>
              <th class="num">食材成本率</th>
              <th class="num">店內實拿毛利</th>
              <th class="num">外送同價扣32%後毛利</th>
              <th class="num">店內售價調整</th>
            </tr>
          </thead>
          <tbody>
            ${Object.values(MENU_ITEMS)
              .map((it) => {
                const price = engine.prices[it.id];
                const cost = engine.getItemUnitCost(it.id);
                const costPct = ((cost / price) * 100).toFixed(1);
                const inMargin = price - cost;
                const delMargin = Math.round(price * 0.68 - cost);
                return `
                  <tr>
                    <td>
                      <strong>${it.name}</strong>
                      <div class="text-muted" style="font-size:11.5px;">${it.category}</div>
                    </td>
                    <td class="num text-muted">NT$${it.marketRef}</td>
                    <td class="num">NT$${cost}</td>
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
        <p>瀏覽房仲釋出的空屋與頂讓店面展店，並管理已簽約加盟分店的稽核與叫豆收益</p>
      </div>
    </div>

    ${
      engine.startMode === 'franchisee'
        ? `<div class="card" style="border-left:3px solid var(--accent);">
            <div class="card-title"><span>原連鎖體系加盟主身分</span></div>
            <p class="text-muted" style="font-size:13px;">目前所有直營店每月須上繳 5% 營業額權利金，且原物料進貨成本較獨立採購高 15%。存足資金後可支付買斷與招牌更換費 NT$900,000 自立門戶，日後才能接收他人加盟提案。</p>
            <div><button id="btn-rebrand-indep" class="btn btn-accent" ${engine.cash >= 900000 ? '' : 'disabled'}>支付 NT$900,000 買斷合約・獨立創立品牌</button></div>
          </div>`
        : ''
    }

    <div class="card">
      <div class="card-title">
        <span>本月商仲釋出店面物件（招租／頂讓）</span>
        <span class="text-muted" style="font-size:12px; font-weight:400;">熱門點位每隔數月會被其他業者承租下架</span>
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
        <p>銀行依公司營業額與負債比動態核定總授信額度，合理運用低利貸款可加速展店與購置設備</p>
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
// View 6: Financials (Monthly P&L + Per-Store Breakdown + Marketing Budget)
// =========================================================================
function renderFinancials(root) {
  const p = engine.lastPnl;
  const directTotal = p ? Math.max(1, p.directInStoreRev + p.directDeliveryRev) : 1;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1>月度財務報表（會計損益與現金流）</h1>
        <p>完整檢視食材成本比、房租比、人事比、外送抽成與各直營門市單店盈虧</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">
          <span>集團合併損益表 (Income Statement)</span>
          <span class="font-mono text-muted" style="font-size:12px;">${p ? p.label : '尚未結算首月'}</span>
        </div>
        ${
          !p
            ? `<p class="text-muted" style="font-size:13px;">點擊右上角「結算本月帳務 →」後即可產生第一份完整月度損益表。</p>`
            : `<table class="data-table">
                <tbody>
                  <tr><td>直營門市店內與外帶營收</td><td class="num">${fmtNT(p.directInStoreRev)}</td></tr>
                  <tr><td>外送平台訂單總營收</td><td class="num">${fmtNT(p.directDeliveryRev)}</td></tr>
                  <tr><td>加盟權利金、熟豆供貨與企業叫豆收入</td><td class="num">${fmtNT(p.franchiseIncome + p.b2bNetProfit + p.joinFees)}</td></tr>
                  <tr><td>(-) 外送平台抽成費用 (32%)</td><td class="num text-neg">-${fmtNT(p.deliveryCommissionTotal)}</td></tr>
                  <tr><td>(-) 原料與包材耗損成本 (COGS ${((p.cogs / directTotal) * 100).toFixed(1)}%)</td><td class="num text-neg">-${fmtNT(p.cogs)}</td></tr>
                  <tr><td><strong>營業毛利 (Gross Profit)</strong></td><td class="num"><strong>${fmtNT(p.grossProfit)}</strong></td></tr>
                  <tr><td>(-) 店面租金與百貨抽成 (${((p.rent / directTotal) * 100).toFixed(1)}%)</td><td class="num">-${fmtNT(p.rent)}</td></tr>
                  <tr><td>(-) 正兼職薪資與勞健保 (${((p.payroll / directTotal) * 100).toFixed(1)}%)</td><td class="num">-${fmtNT(p.payroll)}</td></tr>
                  <tr><td>(-) 水電冷氣與門市雜項</td><td class="num">-${fmtNT(p.utilities)}</td></tr>
                  <tr><td>(-) 行銷廣告與加盟督導費</td><td class="num">-${fmtNT(p.marketingAndHq)}</td></tr>
                  ${p.parentRoyaltyTotal > 0 ? `<tr><td>(-) 原連鎖總部 5% 權利金</td><td class="num text-neg">-${fmtNT(p.parentRoyaltyTotal)}</td></tr>` : ''}
                  ${p.oneOff > 0 ? `<tr><td>(-) 設備修繕與一次性專案支出</td><td class="num">-${fmtNT(p.oneOff)}</td></tr>` : ''}
                  <tr><td>(-) 銀行貸款利息支出</td><td class="num">-${fmtNT(p.interestExpense)}</td></tr>
                  <tr class="total-row">
                    <td>稅前淨利 (Net Profit)</td>
                    <td class="num ${p.netProfit >= 0 ? 'text-pos' : 'text-neg'}">${p.netProfit >= 0 ? '+' : ''}${fmtNT(p.netProfit)}</td>
                  </tr>
                  <tr><td class="text-muted">(-) 銀行貸款本金攤還</td><td class="num text-muted">-${fmtNT(p.principalPaid)}</td></tr>
                  <tr class="total-row">
                    <td>本月實際淨現金流 (Net Cash Flow)</td>
                    <td class="num ${p.netCashFlow >= 0 ? 'text-pos' : 'text-neg'}">${p.netCashFlow >= 0 ? '+' : ''}${fmtNT(p.netCashFlow)}</td>
                  </tr>
                </tbody>
              </table>`
        }
      </div>

      <div style="display:flex; flex-direction:column; gap:16px;">
        <div class="card">
          <div class="card-title"><span>每月品牌行銷與在地曝光預算</span></div>
          ${renderCustomSelect({
            id: 'sel-marketing-budget',
            label: 'Instagram / Google 地圖廣告投放級距',
            options: [
              { id: '0', label: 'NT$0 / 月（完全依靠自然客流與熟客口碑）', sub: '零廣告費用，成長較慢但利潤率高' },
              { id: '12000', label: 'NT$12,000 / 月（基礎社群貼文與地標維護）', sub: '多數獨立咖啡館標準預算，維持穩定新客觸及' },
              { id: '35000', label: 'NT$35,000 / 月（區域 KOL 合作與精準廣告）', sub: '明顯拉抬商圈陌生客來店率，適合新店開幕期' },
              { id: '75000', label: 'NT$75,000 / 月（多店聯合品牌形象檔期）', sub: '適合 3 店以上連鎖階段衝刺知名度' }
            ],
            value: String(engine.monthlyMarketing)
          })}
        </div>

        <div class="card">
          <div class="card-title"><span>各直營門市單店損益比較</span></div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>門市名稱</th>
                  <th class="num">上月營收</th>
                  <th class="num">店租</th>
                  <th class="num">人事</th>
                  <th class="num">單店淨利</th>
                </tr>
              </thead>
              <tbody>
                ${engine.stores
                  .map((s) => {
                    const lm = s.lastMonth;
                    if (!lm) {
                      return `<tr><td>${s.name}</td><td colspan="4" class="num text-muted">尚待結算</td></tr>`;
                    }
                    return `
                      <tr>
                        <td><strong>${s.name}</strong></td>
                        <td class="num">${fmtNT(lm.inStoreRev + lm.deliveryRev)}</td>
                        <td class="num">${fmtNT(lm.rent)}</td>
                        <td class="num">${fmtNT(lm.payroll)}</td>
                        <td class="num ${lm.profit >= 0 ? 'text-pos' : 'text-neg'}"><strong>${lm.profit >= 0 ? '+' : ''}${fmtNT(lm.profit)}</strong></td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  bindCustomSelect(root, 'sel-marketing-budget', (v) => {
    engine.monthlyMarketing = Number(v);
    engine.save();
    render();
  });
}

// =========================================================================
// Onboarding & Insolvency Modal
// =========================================================================
function renderModals() {
  const backdrop = document.getElementById('setup-modal');
  const box = document.getElementById('setup-modal-box');

  if (engine.needsSetup) {
    backdrop.classList.add('open');
    box.innerHTML = `
      <div>
        <div class="tag tag-accent" style="margin-bottom:8px;">開業登記與起點決策</div>
        <h2 style="font-size:19px; font-weight:700;">創立你的第一間咖啡館</h2>
        <p class="text-muted" style="font-size:13px; margin-top:4px;">先為你的品牌命名，並決定你如何跨出開咖啡店的第一步：</p>
      </div>
      <div>
        <label class="cselect-label" for="input-brand-name">品牌／店鋪名稱</label>
        <input id="input-brand-name" type="text" class="text-input" value="${engine.brandName}" maxlength="18" placeholder="例如：拾光珈琲事務所" />
      </div>
      <div style="display:flex; flex-direction:column; gap:9px;">
        <button class="mode-option" data-start-mode="independent">
          <strong style="font-size:14px;">1. 獨立自創精品品牌（從 12 坪大安巷弄空屋起步）</strong>
          <div class="text-muted" style="font-size:12.5px; margin-top:3px;">預留週轉金 NT$92萬、Google 初始 4.2★。免權利金、自主選豆定價；口碑建立後會陸續收到外部創業者的加盟合作提案。</div>
        </button>
        <button class="mode-option" data-start-mode="takeover">
          <strong style="font-size:14px;">2. 承接頂讓咖啡店面（16 坪信義吳興街店面）</strong>
          <div class="text-muted" style="font-size:12.5px; margin-top:3px;">預留週轉金 NT$78萬，直接附帶較大座位與第二台磨豆機；但前手留下的 Google 評分僅 3.7★，考驗你整頓品質救回熟客的能力。</div>
        </button>
        <button class="mode-option" data-start-mode="franchisee">
          <strong style="font-size:14px;">3. 加盟既有知名連鎖品牌起步</strong>
          <div class="text-muted" style="font-size:12.5px; margin-top:3px;">預留週轉金 NT$72萬，開局即享有 4.5★ 品牌光環與穩定熟客。但每月須上繳 5% 權利金且原物料貴 15%，後期可存錢買斷自立品牌。</div>
        </button>
      </div>
    `;

    box.querySelectorAll('[data-start-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = document.getElementById('input-brand-name')?.value || '拾光珈琲事務所';
        engine.init(btn.dataset.startMode, name);
        engine.save();
        backdrop.classList.remove('open');
        currentView = 'overview';
        render();
      });
    });
    return;
  }

  if (engine.insolvent) {
    backdrop.classList.add('open');
    box.innerHTML = `
      <div>
        <div class="tag tag-neg" style="margin-bottom:8px;">資金周轉失靈</div>
        <h2 style="font-size:19px; font-weight:700;">公司帳戶透支，被迫結束營業</h2>
        <p class="text-muted" style="font-size:13px; margin-top:6px;">
          營運至 ${engine.dateLabel}，帳上現金缺口超過 -NT$300,000，已無法支付房租、員工薪資與銀行本息。檢討租金占比、人事排班或外送抽成結構，重新出發。
        </p>
      </div>
      <button id="btn-insolvent-restart" class="btn btn-accent">重新籌備開業</button>
    `;
    document.getElementById('btn-insolvent-restart')?.addEventListener('click', () => {
      engine.resetAll();
      render();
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
  else if (currentView === 'financials') renderFinancials(body);
  renderModals();
}

function boot() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentView = btn.dataset.view;
      render();
    });
  });

  document.getElementById('btn-close-month').addEventListener('click', () => {
    engine.closeMonth();
    render();
  });

  document.getElementById('btn-theme').addEventListener('click', () => {
    const root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    engine.resetAll();
    render();
  });

  render();
}

window.addEventListener('DOMContentLoaded', boot);
