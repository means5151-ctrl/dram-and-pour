/* ==========================================================================
   DRAM & POUR — Interactive Rating, Ranking & Tasting Room Engine
   Persists custom bottles, tasting reviews, and bookmarked shelf in localStorage
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'dram_and_pour_state_v1';

  const state = {
    spirits: [],
    savedIds: [],
    activeView: 'cellar',
    category: 'All',
    search: '',
    minScore: 0,
    priceRange: 'all',
    sortBy: 'combined',
    layout: 'table',
    openDetailId: null,
    logMode: 'rate'
  };

  /* -------------------- Persistence -------------------- */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.spirits) && parsed.spirits.length) {
          state.spirits = parsed.spirits;
          state.savedIds = Array.isArray(parsed.savedIds) ? parsed.savedIds : [];
          return;
        }
      }
    } catch (_) {
      // Ignore storage errors in restricted iframes
    }
    state.spirits = clone(INITIAL_SPIRITS);
    state.savedIds = ['william-larue-weller', 'springbank-15', 'fortaleza-winter-blend'];
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        spirits: state.spirits,
        savedIds: state.savedIds
      }));
    } catch (_) {
      // Ignore storage errors in restricted iframes
    }
  }

  /* -------------------- Scoring Helpers -------------------- */
  function computeMetrics(bottle) {
    const revs = Array.isArray(bottle.reviews) ? bottle.reviews : [];
    const critic = Number(bottle.criticScore) || 88;
    let community = critic;
    let subAvg = bottle.criticSub ? { ...bottle.criticSub } : { nose: 22, palate: 31, finish: 22, balance: 13 };

    if (revs.length > 0) {
      const totals = revs.map(r => r.nose + r.palate + r.finish + r.balance);
      community = totals.reduce((a, b) => a + b, 0) / totals.length;
      const revAvg = {
        nose: revs.reduce((a, r) => a + r.nose, 0) / revs.length,
        palate: revs.reduce((a, r) => a + r.palate, 0) / revs.length,
        finish: revs.reduce((a, r) => a + r.finish, 0) / revs.length,
        balance: revs.reduce((a, r) => a + r.balance, 0) / revs.length
      };
      // 50/50 blend between critic rubric & community rubric
      subAvg = {
        nose: (subAvg.nose + revAvg.nose) / 2,
        palate: (subAvg.palate + revAvg.palate) / 2,
        finish: (subAvg.finish + revAvg.finish) / 2,
        balance: (subAvg.balance + revAvg.balance) / 2
      };
    }

    const combined = (critic + community) / 2;
    // Value index rewards high score relative to log price
    const valueIndex = combined - Math.max(0, Math.log10(Math.max(bottle.price, 20)) - 1.5) * 6;

    return {
      critic: round1(critic),
      community: round1(community),
      combined: round1(combined),
      valueIndex: round1(valueIndex),
      reviewCount: revs.length,
      subAvg,
      tierLabel: combined >= 94 ? 'Grand Cru' : combined >= 91 ? 'Exceptional' : 'Noteworthy'
    };
  }

  function round1(num) {
    return Math.round(num * 10) / 10;
  }

  function formatMoney(price) {
    return '$' + Number(price || 0).toLocaleString('en-US');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGlobalRanked() {
    return state.spirits
      .map(b => ({ bottle: b, metrics: computeMetrics(b) }))
      .sort((a, b) => b.metrics.combined - a.metrics.combined || b.metrics.critic - a.metrics.critic)
      .map((item, idx) => ({ ...item, globalRank: idx + 1 }));
  }

  function getFilteredRanked() {
    let items = getGlobalRanked();

    if (state.category !== 'All') {
      items = items.filter(i => i.bottle.category === state.category);
    }

    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      items = items.filter(({ bottle }) => {
        const hay = [
          bottle.name,
          bottle.category,
          bottle.distillery,
          bottle.origin,
          bottle.cask,
          (bottle.tags || []).join(' '),
          bottle.notes?.nose || '',
          bottle.notes?.palate || '',
          bottle.notes?.finish || ''
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }

    if (state.minScore > 0) {
      items = items.filter(i => i.metrics.combined >= state.minScore);
    }

    if (state.priceRange !== 'all') {
      items = items.filter(({ bottle }) => {
        const p = Number(bottle.price) || 0;
        if (state.priceRange === 'under50') return p < 50;
        if (state.priceRange === '50to100') return p >= 50 && p <= 100;
        if (state.priceRange === '100to200') return p > 100 && p <= 200;
        if (state.priceRange === 'over200') return p > 200;
        return true;
      });
    }

    items.sort((a, b) => {
      switch (state.sortBy) {
        case 'critic':
          return b.metrics.critic - a.metrics.critic || b.metrics.combined - a.metrics.combined;
        case 'community':
          return b.metrics.community - a.metrics.community || b.metrics.combined - a.metrics.combined;
        case 'value':
          return b.metrics.valueIndex - a.metrics.valueIndex;
        case 'price-asc':
          return (a.bottle.price || 0) - (b.bottle.price || 0);
        case 'price-desc':
          return (b.bottle.price || 0) - (a.bottle.price || 0);
        case 'name':
          return a.bottle.name.localeCompare(b.bottle.name);
        case 'combined':
        default:
          return b.metrics.combined - a.metrics.combined || b.metrics.critic - a.metrics.critic;
      }
    });

    return items;
  }

  /* -------------------- Toast -------------------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  }

  /* -------------------- Navigation -------------------- */
  function switchView(viewName, scrollTop = true) {
    state.activeView = viewName;
    document.querySelectorAll('.view-panel').forEach(p => {
      p.classList.toggle('is-active', p.id === 'view-' + viewName);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.view === viewName);
    });
    const nav = document.getElementById('primary-nav');
    const toggle = document.getElementById('mobile-menu-btn');
    if (nav) nav.classList.remove('is-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    renderAll();
  }

  /* -------------------- Card Template -------------------- */
  function buildBottleCard(item, rankDisplay) {
    const { bottle, metrics } = item;
    const saved = state.savedIds.includes(bottle.id);
    const rankStr = String(rankDisplay).padStart(2, '0');
    return `
      <article class="bottle-card" data-open-id="${escapeHtml(bottle.id)}" tabindex="0" role="button" aria-label="View tasting notes for ${escapeHtml(bottle.name)}">
        <div class="bottle-card-media">
          <img src="${escapeHtml(bottle.image)}" class="${escapeHtml(bottle.tone || '')}" alt="${escapeHtml(bottle.name)} bottle photography" loading="lazy" />
          <span class="card-rank-flag tabular">No. ${rankStr}</span>
          <div class="card-score-seal">
            <strong class="tabular">${metrics.combined.toFixed(1)}</strong>
            <span>pts</span>
          </div>
        </div>
        <div class="bottle-card-body">
          <div class="card-cat">${escapeHtml(bottle.category)}</div>
          <h3 class="card-title">${escapeHtml(bottle.name)}</h3>
          <div class="card-origin">${escapeHtml(bottle.origin)} · ${bottle.abv}% ABV</div>
          <p class="card-notes-preview">${escapeHtml(bottle.notes?.palate || bottle.notes?.nose || '')}</p>
          <div class="card-footer">
            <div class="card-scores-mini tabular">
              <span>Critic <strong>${metrics.critic.toFixed(0)}</strong></span>
              <span>Comm <strong>${metrics.community.toFixed(1)}</strong></span>
            </div>
            <span class="tabular" style="color:${saved ? 'var(--brass-bright)' : 'var(--ink-linen)'};">${formatMoney(bottle.price)}</span>
          </div>
        </div>
      </article>
    `;
  }

  /* -------------------- Render Hero Stats & Featured -------------------- */
  function renderHeroAndFeatured() {
    const ranked = getGlobalRanked();
    const totalReviews = state.spirits.reduce((sum, s) => sum + (s.reviews?.length || 0), 0);
    const topScore = ranked.length ? ranked[0].metrics.combined.toFixed(1) : '—';

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('stat-bottles', state.spirits.length);
    setTxt('stat-categories', SPIRIT_CATEGORIES.length);
    setTxt('stat-reviews', totalReviews);
    setTxt('stat-top-score', topScore);
    setTxt('shelf-count', state.savedIds.length);

    const featuredGrid = document.getElementById('featured-grid');
    if (featuredGrid) {
      // Pick top 4 across distinct categories for balanced home showcase
      const picks = [];
      const seenCats = new Set();
      for (const item of ranked) {
        if (!seenCats.has(item.bottle.category)) {
          picks.push(item);
          seenCats.add(item.bottle.category);
        }
        if (picks.length === 4) break;
      }
      featuredGrid.innerHTML = picks.map(item => buildBottleCard(item, item.globalRank)).join('');
    }
  }

  /* -------------------- Render Categories -------------------- */
  function renderCategoryTile(cat, globalRanked) {
    const group = globalRanked.filter(i => i.bottle.category === cat.id);
    const avg = group.length
      ? (group.reduce((s, i) => s + i.metrics.combined, 0) / group.length).toFixed(1)
      : '—';
    const top = group[0];
    return `
      <article class="category-tile" data-jump-category="${escapeHtml(cat.id)}" tabindex="0" role="button" aria-label="Browse ${escapeHtml(cat.label)} rankings">
        <img src="${escapeHtml(cat.image)}" class="${escapeHtml(cat.tone || '')}" alt="${escapeHtml(cat.label)} cellar photography" loading="lazy" />
        <div class="category-tile-content">
          <div class="category-tile-stats tabular">${group.length} ${group.length === 1 ? 'Bottle' : 'Bottles'} · Avg ${avg} pts</div>
          <h3 class="category-tile-title">${escapeHtml(cat.label)}</h3>
          <div class="category-tile-top">${top ? 'Top: ' + escapeHtml(top.bottle.name) + ' (' + top.metrics.combined.toFixed(1) + ')' : escapeHtml(cat.blurb)}</div>
        </div>
      </article>
    `;
  }

  function renderCategories() {
    const ranked = getGlobalRanked();
    const homeGrid = document.getElementById('home-category-grid');
    if (homeGrid) {
      homeGrid.innerHTML = SPIRIT_CATEGORIES.slice(0, 6).map(c => renderCategoryTile(c, ranked)).join('');
    }
    const fullGrid = document.getElementById('full-category-grid');
    if (fullGrid) {
      fullGrid.innerHTML = SPIRIT_CATEGORIES.map(c => renderCategoryTile(c, ranked)).join('') + `
        <article class="category-tile category-tile-cta" id="cats-add-bottle-tile" tabindex="0" role="button" aria-label="Add a new bottle to the cellar">
          <div class="category-tile-content">
            <div class="category-tile-stats">Expand The Ledger</div>
            <h3 class="category-tile-title">Missing a Favorite Bottle?</h3>
            <p class="category-tile-top" style="max-width:460px; margin:0 0 18px;">Submit any whiskey, agave spirit, liqueur, rum, brandy, or craft distillation and score it immediately on the 100-point rubric.</p>
            <span class="btn btn-brass btn-sm">+ Add New Bottle</span>
          </div>
        </article>
      `;
      const addTile = document.getElementById('cats-add-bottle-tile');
      if (addTile) {
        addTile.addEventListener('click', () => openLogModal('new'));
        addTile.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLogModal('new'); }
        });
      }
    }
  }

  /* -------------------- Render Category Filter Strip -------------------- */
  function renderFilterStrip() {
    const strip = document.getElementById('category-filter-strip');
    if (!strip) return;
    const allCats = [{ id: 'All', label: 'All Spirits' }, ...SPIRIT_CATEGORIES];
    strip.innerHTML = allCats.map(c => `
      <button class="cat-pill ${state.category === c.id ? 'is-active' : ''}" data-filter-cat="${escapeHtml(c.id)}" role="tab" aria-selected="${state.category === c.id}">
        ${escapeHtml(c.label)}
      </button>
    `).join('');
  }

  /* -------------------- Render Rankings -------------------- */
  function renderRankings() {
    renderFilterStrip();
    const container = document.getElementById('rankings-container');
    if (!container) return;

    const items = getFilteredRanked();
    const countEl = document.getElementById('results-count');
    const summaryEl = document.getElementById('active-filter-summary');

    if (countEl) {
      countEl.textContent = `Showing ${items.length} ${items.length === 1 ? 'spirit' : 'spirits'}`;
    }
    if (summaryEl) {
      const sortLabels = {
        combined: 'Combined 100-Point Index',
        critic: 'Critic Score',
        community: 'Community Score',
        value: 'Value Index',
        'price-asc': 'Price Low → High',
        'price-desc': 'Price High → Low',
        name: 'Alphabetical'
      };
      summaryEl.textContent = `${state.category === 'All' ? 'All Spirits' : state.category} · ${sortLabels[state.sortBy] || 'Combined Score'}`;
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No bottles match those filters</h3>
          <p>Broaden your search term, lower the minimum score threshold, or log a new bottle into the cellar.</p>
          <button class="btn btn-outline btn-sm" id="clear-filters-btn">Reset Filters</button>
        </div>
      `;
      const clearBtn = document.getElementById('clear-filters-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.category = 'All';
          state.search = '';
          state.minScore = 0;
          state.priceRange = 'all';
          const si = document.getElementById('search-input');
          const ms = document.getElementById('min-score-select');
          const pf = document.getElementById('price-filter-select');
          if (si) si.value = '';
          if (ms) ms.value = '0';
          if (pf) pf.value = 'all';
          renderRankings();
        });
      }
      return;
    }

    if (state.layout === 'grid') {
      container.innerHTML = `<div class="rankings-grid">${items.map((item, idx) => buildBottleCard(item, idx + 1)).join('')}</div>`;
      return;
    }

    // Editorial Ranking Ledger Table
    const rowsHtml = items.map((item, idx) => {
      const { bottle, metrics } = item;
      const saved = state.savedIds.includes(bottle.id);
      const rankNum = idx + 1;
      const fillPct = Math.max(12, Math.min(100, ((metrics.combined - 75) / 25) * 100));
      return `
        <tr class="ledger-row" data-open-id="${escapeHtml(bottle.id)}">
          <td class="rank-num tabular ${rankNum <= 3 ? 'top-3' : ''}">${String(rankNum).padStart(2, '0')}</td>
          <td>
            <div class="spirit-cell">
              <img src="${escapeHtml(bottle.image)}" class="spirit-thumb ${escapeHtml(bottle.tone || '')}" alt="" loading="lazy" />
              <div>
                <div class="spirit-name">${escapeHtml(bottle.name)}</div>
                <div class="spirit-meta">${escapeHtml(bottle.distillery)} · ${escapeHtml(bottle.origin)}</div>
              </div>
            </div>
          </td>
          <td><span class="badge-cat">${escapeHtml(bottle.category)}</span></td>
          <td class="num tabular" style="color:var(--ink-linen); font-size:0.84rem;">${bottle.abv.toFixed(1)}%</td>
          <td class="num tabular" style="color:var(--ink-linen); font-size:0.86rem;">${formatMoney(bottle.price)}</td>
          <td class="num tabular score-sub">${metrics.critic.toFixed(0)}</td>
          <td class="num tabular score-sub">${metrics.community.toFixed(1)} <span style="color:var(--ink-faint); font-size:0.72rem;">(${metrics.reviewCount})</span></td>
          <td class="num">
            <div class="score-cell">
              <span class="score-total tabular">${metrics.combined.toFixed(1)}</span>
              <div class="score-bar"><div class="score-bar-fill" style="width:${fillPct.toFixed(0)}%;"></div></div>
              <span class="score-tier ${metrics.combined >= 94 ? 'tier-grand' : ''}">${metrics.tierLabel}</span>
            </div>
          </td>
          <td class="num" style="width:52px;">
            <button class="save-btn ${saved ? 'is-saved' : ''}" data-toggle-save="${escapeHtml(bottle.id)}" aria-label="${saved ? 'Remove from saved shelf' : 'Save to shelf'}" title="${saved ? 'Saved to shelf' : 'Save to shelf'}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div class="ledger-wrap">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Spirit</th>
              <th>Category</th>
              <th class="num">ABV</th>
              <th class="num">MSRP</th>
              <th class="num">Critic</th>
              <th class="num">Community</th>
              <th class="num">Index</th>
              <th class="num"><span class="sr-only">Save</span></th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  /* -------------------- Render Saved Shelf -------------------- */
  function renderShelf() {
    const container = document.getElementById('shelf-container');
    if (!container) return;

    const ranked = getGlobalRanked();
    const savedItems = ranked.filter(i => state.savedIds.includes(i.bottle.id));

    const userReviews = [];
    state.spirits.forEach(b => {
      (b.reviews || []).forEach(r => {
        if (r.isUser) {
          userReviews.push({
            bottle: b,
            review: r,
            total: r.nose + r.palate + r.finish + r.balance
          });
        }
      });
    });

    const avgPersonal = userReviews.length
      ? (userReviews.reduce((s, x) => s + x.total, 0) / userReviews.length).toFixed(1)
      : '—';

    document.getElementById('shelf-stat-saved').textContent = savedItems.length;
    document.getElementById('shelf-stat-rated').textContent = userReviews.length;
    document.getElementById('shelf-stat-avg').textContent = avgPersonal;

    let html = '';

    if (savedItems.length === 0) {
      html += `
        <div class="empty-state" style="margin-bottom:28px;">
          <h3>Your cellar shelf is empty</h3>
          <p>Bookmark bottles from the 100-Point Rankings Ledger to build your personal tasting wishlist and collection.</p>
          <button class="btn btn-brass btn-sm" id="shelf-browse-btn">Browse Rankings</button>
        </div>
      `;
    } else {
      html += `
        <h3 class="form-section-title" style="margin-bottom:16px;">Bookmarked Bottles</h3>
        <div class="featured-grid" style="margin-bottom:40px;">
          ${savedItems.map(item => buildBottleCard(item, item.globalRank)).join('')}
        </div>
      `;
    }

    if (userReviews.length > 0) {
      html += `
        <h3 class="form-section-title" style="margin-bottom:16px;">Your Logged Tasting Entries</h3>
        <div class="reviews-list">
          ${userReviews.map(({ bottle, review, total }) => `
            <div class="review-item" data-open-id="${escapeHtml(bottle.id)}" style="cursor:pointer;">
              <div class="review-head">
                <div>
                  <span class="review-author">${escapeHtml(bottle.name)}</span>
                  <span class="review-date">${escapeHtml(review.date)} · ${escapeHtml(bottle.category)}</span>
                </div>
                <span class="review-score tabular">${total} / 100</span>
              </div>
              <p class="review-note">${escapeHtml(review.text || 'Scored via the 100-point rubric.')}</p>
              <div class="review-subs tabular">Nose ${review.nose}/25 · Palate ${review.palate}/35 · Finish ${review.finish}/25 · Balance ${review.balance}/15</div>
            </div>
          `).join('')}
        </div>
      `;
    }

    container.innerHTML = html;

    const browseBtn = document.getElementById('shelf-browse-btn');
    if (browseBtn) {
      browseBtn.addEventListener('click', () => switchView('rankings'));
    }
  }

  /* -------------------- Detail Modal -------------------- */
  function openDetailModal(bottleId) {
    const ranked = getGlobalRanked();
    const item = ranked.find(i => i.bottle.id === bottleId);
    if (!item) return;

    state.openDetailId = bottleId;
    const { bottle, metrics, globalRank } = item;
    const saved = state.savedIds.includes(bottle.id);
    const sub = metrics.subAvg;

    const reviewsHtml = (bottle.reviews || []).length > 0
      ? bottle.reviews.slice().reverse().map(r => {
          const total = r.nose + r.palate + r.finish + r.balance;
          return `
            <div class="review-item">
              <div class="review-head">
                <div>
                  <span class="review-author">${escapeHtml(r.author)}${r.isUser ? ' · You' : ''}</span>
                  <span class="review-date">${escapeHtml(r.date)}</span>
                </div>
                <span class="review-score tabular">${total}</span>
              </div>
              <p class="review-note">${escapeHtml(r.text || 'Submitted a 100-point rubric evaluation.')}</p>
              <div class="review-subs tabular">Nose ${r.nose}/25 · Palate ${r.palate}/35 · Finish ${r.finish}/25 · Balance ${r.balance}/15</div>
            </div>
          `;
        }).join('')
      : `<p style="color:var(--ink-muted); font-size:0.86rem;">No community tasting notes yet. Be the first to log a pour.</p>`;

    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `
      <div class="detail-layout">
        <div class="detail-media">
          <img src="${escapeHtml(bottle.image)}" class="${escapeHtml(bottle.tone || '')}" alt="${escapeHtml(bottle.name)}" />
        </div>
        <div class="detail-body">
          <div class="detail-kicker tabular">Rank #${String(globalRank).padStart(2, '0')} Overall · ${escapeHtml(bottle.category)}</div>
          <h2 class="detail-title" id="detail-modal-title">${escapeHtml(bottle.name)}</h2>
          <div class="detail-distillery">${escapeHtml(bottle.distillery)} — ${escapeHtml(bottle.origin)}</div>

          <div class="detail-score-strip tabular">
            <div class="d-score">
              <strong>${metrics.combined.toFixed(1)}</strong>
              <span>Combined Index</span>
            </div>
            <div class="d-score">
              <strong>${metrics.critic.toFixed(0)}</strong>
              <span>Critic Panel</span>
            </div>
            <div class="d-score">
              <strong>${metrics.community.toFixed(1)}</strong>
              <span>Community (${metrics.reviewCount})</span>
            </div>
          </div>

          <div class="specs-grid">
            <div>
              <div class="spec-label">Age / Style</div>
              <div class="spec-val">${escapeHtml(bottle.age || 'NAS')}</div>
            </div>
            <div>
              <div class="spec-label">ABV</div>
              <div class="spec-val tabular">${bottle.abv.toFixed(1)}%</div>
            </div>
            <div>
              <div class="spec-label">MSRP</div>
              <div class="spec-val tabular">${formatMoney(bottle.price)}</div>
            </div>
            <div>
              <div class="spec-label">Maturation</div>
              <div class="spec-val">${escapeHtml(bottle.cask || 'Standard')}</div>
            </div>
          </div>

          <div class="breakdown-list">
            ${renderBreakdownRow('Nose', sub.nose, 25)}
            ${renderBreakdownRow('Palate', sub.palate, 35)}
            ${renderBreakdownRow('Finish', sub.finish, 25)}
            ${renderBreakdownRow('Balance', sub.balance, 15)}
          </div>

          <div class="tasting-notes-grid">
            <div class="tn-row">
              <div class="tn-label">Nose</div>
              <div>${escapeHtml(bottle.notes?.nose || '—')}</div>
            </div>
            <div class="tn-row">
              <div class="tn-label">Palate</div>
              <div>${escapeHtml(bottle.notes?.palate || '—')}</div>
            </div>
            <div class="tn-row">
              <div class="tn-label">Finish</div>
              <div>${escapeHtml(bottle.notes?.finish || '—')}</div>
            </div>
          </div>

          <div class="flavor-tags">
            ${(bottle.tags || []).map(t => `<span class="flavor-tag">${escapeHtml(t)}</span>`).join('')}
          </div>

          <div class="detail-actions">
            <button class="btn btn-brass btn-sm" id="detail-rate-btn">Rate This Bottle</button>
            <button class="btn btn-outline btn-sm" id="detail-save-btn">
              ${saved ? 'Saved on Shelf ✓' : 'Save to My Shelf'}
            </button>
          </div>

          <h3 class="form-section-title" style="font-size:1.25rem;">Community Tasting Notes (${metrics.reviewCount})</h3>
          <div class="reviews-list">${reviewsHtml}</div>
        </div>
      </div>
    `;

    document.getElementById('detail-modal').classList.add('is-open');

    document.getElementById('detail-save-btn').addEventListener('click', () => {
      toggleSave(bottle.id);
      openDetailModal(bottle.id);
    });

    document.getElementById('detail-rate-btn').addEventListener('click', () => {
      closeDetailModal();
      openLogModal('rate', bottle.id);
    });
  }

  function renderBreakdownRow(label, value, max) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return `
      <div class="breakdown-row">
        <div class="breakdown-head">
          <span>${label}</span>
          <strong class="tabular">${value.toFixed(1)} / ${max}</strong>
        </div>
        <div class="breakdown-track"><div class="breakdown-fill" style="width:${pct.toFixed(0)}%;"></div></div>
      </div>
    `;
  }

  function closeDetailModal() {
    document.getElementById('detail-modal').classList.remove('is-open');
    state.openDetailId = null;
  }

  /* -------------------- Log Tasting / Add Bottle Modal -------------------- */
  function populateLogSelects(preselectId) {
    const bottleSelect = document.getElementById('rate-bottle-select');
    if (bottleSelect) {
      const sorted = state.spirits.slice().sort((a, b) => a.name.localeCompare(b.name));
      bottleSelect.innerHTML = sorted.map(b =>
        `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)} (${escapeHtml(b.category)})</option>`
      ).join('');
      if (preselectId) bottleSelect.value = preselectId;
    }
    const catSelect = document.getElementById('new-category');
    if (catSelect && catSelect.options.length === 0) {
      catSelect.innerHTML = SPIRIT_CATEGORIES.map(c =>
        `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`
      ).join('');
    }
  }

  function setLogMode(mode) {
    state.logMode = mode;
    document.querySelectorAll('.mode-tab').forEach(tab => {
      tab.classList.toggle('is-active', tab.dataset.mode === mode);
    });
    document.getElementById('form-existing-wrap').style.display = mode === 'rate' ? 'flex' : 'none';
    document.getElementById('form-new-wrap').style.display = mode === 'new' ? 'grid' : 'none';
  }

  function updateSliderReadout() {
    const n = Number(document.getElementById('score-nose').value);
    const p = Number(document.getElementById('score-palate').value);
    const f = Number(document.getElementById('score-finish').value);
    const b = Number(document.getElementById('score-balance').value);
    document.getElementById('val-nose').textContent = `${n} / 25`;
    document.getElementById('val-palate').textContent = `${p} / 35`;
    document.getElementById('val-finish').textContent = `${f} / 25`;
    document.getElementById('val-balance').textContent = `${b} / 15`;
    document.getElementById('live-total-score').textContent = `${n + p + f + b} / 100`;
  }

  function openLogModal(mode = 'rate', bottleId = null) {
    populateLogSelects(bottleId);
    setLogMode(mode);
    updateSliderReadout();
    document.getElementById('log-modal').classList.add('is-open');
  }

  function closeLogModal() {
    document.getElementById('log-modal').classList.remove('is-open');
  }

  function handleLogSubmit(e) {
    e.preventDefault();
    const nose = Number(document.getElementById('score-nose').value);
    const palate = Number(document.getElementById('score-palate').value);
    const finish = Number(document.getElementById('score-finish').value);
    const balance = Number(document.getElementById('score-balance').value);
    const total = nose + palate + finish + balance;
    const author = document.getElementById('reviewer-name').value.trim() || 'Cellar Guest';
    const text = document.getElementById('review-notes').value.trim();
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const reviewObj = {
      id: 'rev-' + Date.now(),
      author,
      date: dateStr,
      nose, palate, finish, balance,
      text: text || `Logged a ${total}-point tasting score.`,
      isUser: true
    };

    if (state.logMode === 'new') {
      const name = document.getElementById('new-name').value.trim();
      if (!name) {
        showToast('Please enter a bottle name before submitting.');
        return;
      }
      const catId = document.getElementById('new-category').value;
      const catMeta = SPIRIT_CATEGORIES.find(c => c.id === catId) || SPIRIT_CATEGORIES[0];
      const newBottle = {
        id: 'custom-' + Date.now(),
        name,
        category: catId,
        distillery: document.getElementById('new-distillery').value.trim() || 'Independent Producer',
        origin: document.getElementById('new-origin').value.trim() || 'Small Batch',
        age: document.getElementById('new-age').value.trim() || 'NAS',
        abv: Number(document.getElementById('new-abv').value) || 46.0,
        price: Number(document.getElementById('new-price').value) || 75,
        cask: 'Cellar Submission',
        criticScore: total,
        criticSub: { nose, palate, finish, balance },
        image: catMeta.image,
        tone: catMeta.tone,
        notes: {
          nose: text || 'Awaiting full critic aromatic notes.',
          palate: text || 'Community-logged bottle awaiting additional impressions.',
          finish: 'Logged via the 100-point cellar ledger.'
        },
        tags: [catId, 'Community Entry'],
        reviews: [reviewObj]
      };
      state.spirits.push(newBottle);
      if (!state.savedIds.includes(newBottle.id)) {
        state.savedIds.push(newBottle.id);
      }
      saveState();
      closeLogModal();
      e.target.reset();
      showToast(`Added "${name}" (${total} pts) & updated rankings!`);
      switchView('rankings');
      return;
    }

    const bottleId = document.getElementById('rate-bottle-select').value;
    const target = state.spirits.find(b => b.id === bottleId);
    if (!target) return;
    target.reviews = Array.isArray(target.reviews) ? target.reviews : [];
    target.reviews.push(reviewObj);
    saveState();
    closeLogModal();
    document.getElementById('review-notes').value = '';
    showToast(`Logged ${total}/100 for ${target.name} — rankings updated.`);
    renderAll();
  }

  /* -------------------- Bookmark & Export -------------------- */
  function toggleSave(bottleId) {
    const idx = state.savedIds.indexOf(bottleId);
    const bottle = state.spirits.find(b => b.id === bottleId);
    if (idx >= 0) {
      state.savedIds.splice(idx, 1);
      showToast(`Removed ${bottle ? bottle.name : 'bottle'} from Saved Shelf.`);
    } else {
      state.savedIds.push(bottleId);
      showToast(`Saved ${bottle ? bottle.name : 'bottle'} to your shelf.`);
    }
    saveState();
    renderAll();
  }

  function exportJson(onlyShelf = false) {
    const payload = onlyShelf
      ? { exportedAt: new Date().toISOString(), savedShelf: state.spirits.filter(b => state.savedIds.includes(b.id)) }
      : { exportedAt: new Date().toISOString(), spirits: state.spirits, savedIds: state.savedIds };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = onlyShelf ? 'dram-and-pour-shelf.json' : 'dram-and-pour-ledger.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported JSON ledger file.');
  }

  /* -------------------- Render All -------------------- */
  function renderAll() {
    renderHeroAndFeatured();
    renderCategories();
    renderRankings();
    renderShelf();
  }

  /* -------------------- Event Delegation & Init -------------------- */
  function bindEvents() {
    // Header nav tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      switchView('cellar');
    });

    // Mobile menu toggle
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      const nav = document.getElementById('primary-nav');
      const open = nav.classList.toggle('is-open');
      document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', String(open));
    });

    // Hero & section CTAs
    document.getElementById('hero-explore-btn').addEventListener('click', () => switchView('rankings'));
    document.getElementById('hero-rate-btn').addEventListener('click', () => openLogModal('rate'));
    document.getElementById('open-log-modal').addEventListener('click', () => openLogModal('rate'));
    document.getElementById('featured-view-all').addEventListener('click', () => switchView('rankings'));
    document.getElementById('home-cats-all').addEventListener('click', () => switchView('categories'));

    // Footer links
    document.querySelectorAll('[data-jump]').forEach(el => {
      el.addEventListener('click', () => switchView(el.dataset.jump));
    });
    document.getElementById('footer-log-btn').addEventListener('click', () => openLogModal('rate'));
    document.getElementById('footer-export-btn').addEventListener('click', () => exportJson(false));
    document.getElementById('footer-methodology-btn').addEventListener('click', () => {
      switchView('cellar', false);
      setTimeout(() => {
        document.getElementById('methodology-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    });

    // Rankings filters & controls
    document.getElementById('search-input').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderRankings();
    });
    document.getElementById('min-score-select').addEventListener('change', (e) => {
      state.minScore = Number(e.target.value);
      renderRankings();
    });
    document.getElementById('price-filter-select').addEventListener('change', (e) => {
      state.priceRange = e.target.value;
      renderRankings();
    });
    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderRankings();
    });

    document.getElementById('layout-table-btn').addEventListener('click', () => {
      state.layout = 'table';
      document.getElementById('layout-table-btn').classList.add('is-active');
      document.getElementById('layout-table-btn').setAttribute('aria-pressed', 'true');
      document.getElementById('layout-grid-btn').classList.remove('is-active');
      document.getElementById('layout-grid-btn').setAttribute('aria-pressed', 'false');
      renderRankings();
    });
    document.getElementById('layout-grid-btn').addEventListener('click', () => {
      state.layout = 'grid';
      document.getElementById('layout-grid-btn').classList.add('is-active');
      document.getElementById('layout-grid-btn').setAttribute('aria-pressed', 'true');
      document.getElementById('layout-table-btn').classList.remove('is-active');
      document.getElementById('layout-table-btn').setAttribute('aria-pressed', 'false');
      renderRankings();
    });

    // Exports & reset
    document.getElementById('rankings-export-btn').addEventListener('click', () => exportJson(false));
    document.getElementById('shelf-export-btn').addEventListener('click', () => exportJson(true));
    document.getElementById('shelf-reset-btn').addEventListener('click', () => {
      state.spirits = clone(INITIAL_SPIRITS);
      state.savedIds = ['william-larue-weller', 'springbank-15', 'fortaleza-winter-blend'];
      saveState();
      renderAll();
      showToast('Restored curated demo cellar data.');
    });

    // Global delegated clicks for bottle cards, save buttons, category filters, tiles
    document.body.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-toggle-save]');
      if (saveBtn) {
        e.stopPropagation();
        toggleSave(saveBtn.dataset.toggleSave);
        return;
      }

      const catPill = e.target.closest('[data-filter-cat]');
      if (catPill) {
        state.category = catPill.dataset.filterCat;
        renderRankings();
        return;
      }

      const catTile = e.target.closest('[data-jump-category]');
      if (catTile) {
        state.category = catTile.dataset.jumpCategory;
        switchView('rankings');
        return;
      }

      const opener = e.target.closest('[data-open-id]');
      if (opener) {
        openDetailModal(opener.dataset.openId);
      }
    });

    // Enter key support for clickable cards/tiles
    document.body.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDetailModal();
        closeLogModal();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target;
        if (target.matches('[data-open-id]')) {
          e.preventDefault();
          openDetailModal(target.dataset.openId);
        } else if (target.matches('[data-jump-category]')) {
          e.preventDefault();
          state.category = target.dataset.jumpCategory;
          switchView('rankings');
        }
      }
    });

    // Modal controls
    document.getElementById('detail-modal-close').addEventListener('click', closeDetailModal);
    document.getElementById('detail-modal').addEventListener('click', (e) => {
      if (e.target.id === 'detail-modal') closeDetailModal();
    });

    document.getElementById('log-modal-close').addEventListener('click', closeLogModal);
    document.getElementById('log-cancel-btn').addEventListener('click', closeLogModal);
    document.getElementById('log-modal').addEventListener('click', (e) => {
      if (e.target.id === 'log-modal') closeLogModal();
    });

    document.querySelectorAll('.mode-tab').forEach(tab => {
      tab.addEventListener('click', () => setLogMode(tab.dataset.mode));
    });

    ['score-nose', 'score-palate', 'score-finish', 'score-balance'].forEach(id => {
      document.getElementById(id).addEventListener('input', updateSliderReadout);
    });

    document.getElementById('log-tasting-form').addEventListener('submit', handleLogSubmit);
  }

  /* -------------------- Boot -------------------- */
  loadState();
  bindEvents();
  renderAll();
})();
