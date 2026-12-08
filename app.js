const state = { active: 'home', query: '', cnJournal: '全部', enJournal: '全部', enTopic: '全部', data: { market: null, policies: [], literature: [], literature_cn: [], literature_en: [], projects: [] } };
const EN_TOPICS = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'];
const content = document.querySelector('#content');
const metrics = document.querySelector('#metrics');
const officialSources = [
  ['中国人民银行', '银行间债券市场制度、货币政策与基础设施规则', 'https://www.pbc.gov.cn/'],
  ['中国证监会', '公司债券、企业债券、注册与执法规则', 'https://www.csrc.gov.cn/'],
  ['中国银行间市场交易商协会', '债务融资工具、发行承销、自律规则', 'https://www.nafmii.org.cn/ggtz/tz/'],
  ['上海证券交易所', '交易所债券规则、审核指南与市场公告', 'https://www.sse.com.cn/assortment/bonds/'],
  ['深圳证券交易所', '交易所债券规则与市场公告', 'https://www.szse.cn/'],
  ['财政部', '国债、地方政府债与专项债制度', 'https://www.mof.gov.cn/'],
  ['中央国债登记结算有限责任公司', '托管结算、估值与债券市场统计', 'https://www.chinabond.com.cn/'],
  ['上海清算所', '信用债托管清算与中央对手方服务', 'https://www.shclearing.com.cn/'],
  ['国家发展改革委', '企业债券与信用类债券制度', 'https://www.ndrc.gov.cn/']
];

function esc(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c]); }
function matches(value) { return !state.query || String(value).toLowerCase().includes(state.query.toLowerCase()); }

/* ---------- 首页：中美市场框架 ---------- */
function renderHome() {
  const m = state.data.market;
  if (!m) { content.innerHTML = '<p class="empty">加载中…</p>'; return; }
  const col = (side) => {
    const d = m[side];
    return `<div class="market-col ${side}">
      <div class="market-head"><span class="flag-tag">${side === 'china' ? 'CHINA · 中国' : 'U.S. · 美国'}</span>
        <h3>${esc(d.title)}</h3><p class="tagline">${esc(d.tagline)}</p><p class="overview">${esc(d.overview)}</p></div>
      <div class="market-dims">${d.dimensions.map(dim => `<div class="dim"><h4>${esc(dim.key)}</h4><ul>${dim.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>
    </div>`;
  };
  const compareRows = m.comparison.map(c => `<tr><td class="dim-name">${esc(c.dimension)}</td><td>${esc(c.china)}</td><td>${esc(c.usa)}</td></tr>`).join('');
  content.innerHTML = `
    <div class="market-grid">${col('china')}${col('usa')}</div>
    <section class="compare"><h3 class="section-title">中美债券市场 · 八大维度对比</h3>
      <table class="compare-table"><thead><tr><th>维度</th><th>中国</th><th>美国</th></tr></thead><tbody>${compareRows}</tbody></table>
    </section>`;
}

/* ---------- 政策库 ---------- */
function renderPolicies() {
  const rows = state.data.policies.filter(p => matches(`${p.group} ${p.subgroup} ${p.title} ${p.summary} ${p.issuer} ${p.date}`));
  const groups = new Map();
  for (const p of rows) { if (!groups.has(p.group)) groups.set(p.group, new Map()); const subs = groups.get(p.group); if (!subs.has(p.subgroup)) subs.set(p.subgroup, []); subs.get(p.subgroup).push(p); }
  let html = '';
  for (const [group, subs] of groups) {
    html += `<section class="policy-group"><h3>${esc(group)}</h3>`;
    for (const [subgroup, items] of subs) {
      html += `<div class="policy-subgroup"><h4>${esc(subgroup)}</h4>`;
      html += items.map(p => {
        const src = p.sourceUrl
          ? `<a class="source-link" href="${esc(p.sourceUrl)}" target="_blank" rel="noreferrer">来源 ↗</a>`
          : `<span class="no-source">${esc(p.sourceName || '来源待核验')}</span>`;
        const dupName = p.sourceName && (p.issuer.includes(p.sourceName) || p.sourceName.includes(p.issuer.replace(/\/.*$/, '')));
        const meta = [p.date, p.issuer, (p.sourceName && !dupName) ? p.sourceName : ''].filter(Boolean).join(' · ');
        return `<article class="policy-card"><div><p class="meta">${esc(meta)}</p><h5>${p.title ? esc(p.title) : '（无标题）'}</h5><p class="summary">${esc(p.summary)}</p></div>${src}</article>`;
      }).join('');
      html += `</div>`;
    }
    html += `</section>`;
  }
  content.innerHTML = html || '<p class="empty">没有匹配的政策条目。</p>';
}

/* ---------- 项目追踪 ---------- */
function renderProjects() {
  const cats = new Map();
  for (const p of state.data.projects) { if (!cats.has(p.cat)) cats.set(p.cat, []); cats.get(p.cat).push(p); }
  let html = '';
  for (const [cat, items] of cats) {
    const isNsfc = cat.includes('自科');
    html += `<section class="project-cat"><h3>${esc(cat)}（${items.length} 项）</h3><table class="project-table"><thead><tr>`;
    html += `<th>序号</th><th>负责人</th><th>项目名称</th><th>类型</th><th>单位</th><th>${isNsfc ? '二级分类' : '涉及学科'}</th></tr></thead><tbody>`;
    html += items.map(p => `<tr><td>${esc(p.seq)}</td><td class="leader">${esc(p.leader)}</td><td class="title-cell">${esc(p.title)}</td><td>${esc(p.type)}</td><td>${esc(p.unit)}</td><td>${esc(p.subfield || p.field)}</td></tr>`).join('');
    html += `</tbody></table></section>`;
  }
  content.innerHTML = html || '<p class="empty">暂无项目数据。</p>';
}

/* ---------- 文献与研究框架 ---------- */
function renderLiterature() {
  const layers = new Map();
  for (const block of state.data.literature) {
    const layer = block.layer || '其他';
    if (!layers.has(layer)) layers.set(layer, []);
    layers.get(layer).push(block);
  }
  const layerOrder = ['第一层 · 研究对象', '第二层 · 影响因素', '底部 · 理论基石'];
  let html = '<p class="note">按研究框架分层组织：研究对象（研究什么）→ 影响因素（为什么）→ 理论基石（用什么讲故事）。DOI 已逐条联网核验，中文期刊未见公开 DOI 者如实标注。</p>';
  const sortedLayers = [...layers.entries()].sort((a, b) => layerOrder.indexOf(a[0]) - layerOrder.indexOf(b[0]));
  for (const [layer, blocks] of sortedLayers) {
    html += `<section class="lit-layer"><h3>${esc(layer)}</h3>`;
    for (const block of blocks) {
      html += `<div class="lit-block"><h4>${esc(block.block)}</h4>`;
      html += block.items.map(item => {
        const doiHtml = item.doi
          ? `<span class="doi"><a href="https://doi.org/${esc(item.doi)}" target="_blank" rel="noreferrer">${esc(item.doi)}</a></span>`
          : `<span class="doi-none">${esc(item.note || 'DOI 待核验')}</span>`;
        const detail = item.title_en ? `<div class="detail">${esc(item.title_en)} · ${esc(item.journal)}</div>` : `<div class="detail">${esc(item.journal)}</div>`;
        return `<article class="lit-item"><div class="info"><div class="citation">${esc(item.citation)}</div>${detail}</div><div class="doi-box">${doiHtml}</div></article>`;
      }).join('');
      html += `</div>`;
    }
    html += `</section>`;
  }
  content.innerHTML = html;
}

/* ---------- 中文文献库 ---------- */
function renderCnLit() {
  const all = state.data.literature_cn || [];
  if (!all.length) { content.innerHTML = '<p class="empty">加载中…</p>'; return; }
  const total = all.reduce((s, g) => s + g.count, 0);
  const journals = [...new Set(all.map(g => g.journal))];
  // 期刊筛选 chips
  const chipHtml = ['全部', ...journals].map(j => {
    const n = j === '全部' ? total : (all.find(g => g.journal === j) || {}).count || 0;
    return `<button class="jchip ${state.cnJournal === j ? 'active' : ''}" data-journal="${esc(j)}">${esc(j)}<span>${n}</span></button>`;
  }).join('');
  // 过滤：期刊 + 全局搜索
  const matched = all
    .filter(g => state.cnJournal === '全部' || g.journal === state.cnJournal)
    .map(g => ({
      ...g,
      items: g.items.filter(i => matches(`${i.title} ${i.authors} ${i.summary} ${i.year}`))
    }))
    .filter(g => g.items.length);
  const yearsOf = items => { const ys = items.map(i => +i.year).filter(Boolean); return ys.length ? `${Math.min(...ys)}–${Math.max(...ys)}` : ''; };
  let html = `<p class="note">中文权威期刊债券研究文献库，共 ${total} 篇（13 种期刊），每篇附完整摘要。支持期刊筛选与关键词检索。</p><div class="jchips">${chipHtml}</div>`;
  for (const g of matched) {
    html += `<section class="cnlit-group"><div class="cnlit-head"><h3>${esc(g.journal)}</h3><span class="cnlit-badge">${g.items.length} 篇</span><span class="cnlit-years">${esc(yearsOf(g.items))}</span></div>`;
    html += g.items.map((i, idx) => `
      <article class="cnlit-card">
        <div class="cnlit-main">
          <h5>${esc(i.title)}</h5>
          <p class="meta">${esc(i.authors)}<span class="year-tag">${esc(i.year)}</span></p>
          <p class="cnlit-abs clamp" data-abs>${esc(i.summary)}</p>
          <button class="abs-toggle" data-toggle>展开摘要 ▾</button>
        </div>
        <span class="journal-tag">${esc(g.journal)}</span>
      </article>`).join('');
    html += `</section>`;
  }
  content.innerHTML = html || '<p class="empty">没有匹配的文献。</p>';
}

/* ---------- 英文文献库 ---------- */
function renderEnLit() {
  const all = state.data.literature_en || [];
  if (!all.length) { content.innerHTML = '<p class="empty">加载中…</p>'; return; }
  const total = all.reduce((s, g) => s + g.count, 0);
  const nCn = all.reduce((s, g) => s + g.items.filter(i => i.china).length, 0);
  // 期刊 chips（缩写 + 数量，title 提示全称）
  const journals = all.map(g => g.journal);
  const jchips = ['全部', ...journals].map(j => {
    const n = j === '全部' ? total : (all.find(g => g.journal === j) || {}).count || 0;
    const full = j === '全部' ? '' : (all.find(g => g.journal === j) || {}).name || '';
    return `<button class="jchip ${state.enJournal === j ? 'active' : ''}" data-enjournal="${esc(j)}" title="${esc(full)}">${esc(j)}<span>${n}</span></button>`;
  }).join('');
  // 研究方向 chips（D1-D6）+ 中国相关
  const codeCount = code => all.reduce((s, g) => s + g.items.filter(i => i.topicCode === code).length, 0);
  const tchips = ['全部', ...EN_TOPICS, 'CN'].map(t => {
    const n = t === '全部' ? total : (t === 'CN' ? nCn : codeCount(t));
    const label = t === '全部' ? '全部方向' : (t === 'CN' ? '🇨🇳 中国相关' : t);
    return `<button class="tchip ${state.enTopic === t ? 'active' : ''}" data-entopic="${esc(t)}">${esc(label)}<span>${n}</span></button>`;
  }).join('');
  // 过滤：期刊 + 研究方向 + 全局搜索
  const matched = all
    .filter(g => state.enJournal === '全部' || g.journal === state.enJournal)
    .map(g => ({
      ...g,
      items: g.items.filter(i =>
        (state.enTopic === '全部' || (state.enTopic === 'CN' ? i.china : i.topicCode === state.enTopic)) &&
        matches(`${i.title} ${i.titleCn} ${i.authors} ${i.absCn} ${i.absEn} ${i.year}`)
      )
    }))
    .filter(g => g.items.length);
  const yearsOf = items => { const ys = items.map(i => +i.year).filter(Boolean); return ys.length ? `${Math.min(...ys)}–${Math.max(...ys)}` : ''; };
  let html = `<p class="note">国外顶刊债券研究文献库，共 ${total} 篇（12 种期刊，2001–2026），每篇附中英文摘要与研究方向/市场/债券类型/方法标签。支持期刊、研究方向（D1 定价 · D2 契约 · D3 违约 · D4 信息 · D5 中介 · D6 制度）与中国相关筛选及关键词检索。</p>
    <div class="jchips">${jchips}</div><div class="jchips tchips">${tchips}</div>`;
  for (const g of matched) {
    html += `<section class="cnlit-group"><div class="cnlit-head"><h3>${esc(g.journal)} <small>${esc(g.name)}</small></h3><span class="cnlit-badge">${g.items.length} 篇</span><span class="cnlit-years">${esc(yearsOf(g.items))}</span></div>`;
    html += g.items.map(i => `
      <article class="cnlit-card enlit-card">
        <div class="cnlit-main">
          <h5>${esc(i.title)}</h5>
          ${i.titleCn ? `<p class="en-title-cn">${esc(i.titleCn)}</p>` : ''}
          <p class="meta">${esc(i.authors)}<span class="year-tag">${esc(i.year)}</span></p>
          <div class="enlit-tags">
            ${i.topic ? `<span class="topic-tag">${esc(i.topic)}</span>` : ''}
            <span class="dim-tag">${esc(i.market)}</span>
            <span class="dim-tag">${esc(i.bondType)}</span>
            <span class="dim-tag">${esc(i.method)}</span>
            ${i.china ? '<span class="cn-tag">中国</span>' : ''}
          </div>
          <div class="enlit-abs">
            <p class="cnlit-abs clamp" data-abs>${esc(i.absCn || i.absEn)}</p>
            ${i.absCn && i.absEn ? `<p class="abs-en" hidden><b>Abstract:</b> ${esc(i.absEn)}</p>` : ''}
          </div>
          <button class="abs-toggle" data-toggle>展开摘要 ▾</button>
        </div>
        <span class="journal-tag">${esc(g.journal)}</span>
      </article>`).join('');
    html += `</section>`;
  }
  content.innerHTML = html || '<p class="empty">没有匹配的文献。</p>';
}

/* ---------- 联网资料源 ---------- */
function renderSources() {
  content.innerHTML = `<p class="note">以下官方站点用于补齐政策原文、规则修订与市场公告。政策库中每条政策的来源网址均已逐条联网核验。</p><div class="source-grid">${officialSources.map(([name, purpose, url]) => `<a class="source-card" href="${url}" target="_blank" rel="noreferrer"><p class="eyebrow">OFFICIAL SOURCE</p><h3>${name}</h3><p>${purpose}</p><span>打开官网 ↗</span></a>`).join('')}</div>`;
}

function render() {
  ({ home: renderHome, policies: renderPolicies, projects: renderProjects, literature: renderLiterature, cnlit: renderCnLit, enlit: renderEnLit, sources: renderSources }[state.active])();
}

async function chooseView(key) {
  state.active = key;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.view === key));
  render();
}

/* ---------- 初始化 ---------- */
async function init() {
  const [market, policies, literature, literature_cn, literature_en, projects] = await Promise.all([
    fetch('./data/market.json').then(r => r.json()),
    fetch('./data/policies.json', { cache: 'no-cache' }).then(r => r.json()),
    fetch('./data/literature.json').then(r => r.json()),
    fetch('./data/literature_cn.json').then(r => r.json()),
    fetch('./data/literature_en.json').then(r => r.json()),
    fetch('./data/projects.json').then(r => r.json())
  ]);
  state.data = { market, policies, literature, literature_cn, literature_en, projects };

  const nPolicies = policies.length;
  const nWithSource = policies.filter(p => p.sourceUrl).length;
  const nLit = literature.reduce((s, b) => s + b.items.length, 0);
  const nLitDoi = literature.reduce((s, b) => s + b.items.filter(i => i.doi).length, 0);
  const nCnLit = literature_cn.reduce((s, g) => s + g.count, 0);
  const nEnLit = literature_en.reduce((s, g) => s + g.count, 0);
  metrics.innerHTML = `
    <div class="metric"><strong>${nPolicies}</strong><span>政策条目（${nWithSource} 条含来源网址）</span></div>
    <div class="metric"><strong>${projects.length}</strong><span>科研项目（国自科 + 国社科）</span></div>
    <div class="metric"><strong>${nLit}</strong><span>框架文献（${nLitDoi} 篇含 DOI）</span></div>
    <div class="metric"><strong>${nCnLit}</strong><span>中文顶刊文献（${literature_cn.length} 种期刊）</span></div>
    <div class="metric"><strong>${nEnLit}</strong><span>英文顶刊文献（${literature_en.length} 种期刊）</span></div>
    <div class="metric"><strong>8</strong><span>中美市场对比维度</span></div>`;

  render();
}

document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) chooseView(b.dataset.view); });
content.addEventListener('click', e => {
  // 中文文献库 · 期刊筛选 chips
  const chip = e.target.closest('.jchip[data-journal]');
  if (chip) { state.cnJournal = chip.dataset.journal; renderCnLit(); return; }
  // 英文文献库 · 期刊筛选 chips
  const jchipEn = e.target.closest('.jchip[data-enjournal]');
  if (jchipEn) { state.enJournal = jchipEn.dataset.enjournal; renderEnLit(); return; }
  // 英文文献库 · 研究方向 chips
  const tchip = e.target.closest('.tchip[data-entopic]');
  if (tchip) { state.enTopic = tchip.dataset.entopic; renderEnLit(); return; }
  // 摘要展开/收起
  const toggle = e.target.closest('[data-toggle]');
  if (toggle) {
    const box = toggle.parentElement;
    const abs = box.querySelector('[data-abs]');
    const clamped = abs.classList.toggle('clamp');
    const en = box.querySelector('.abs-en');
    if (en) en.hidden = clamped;
    toggle.textContent = clamped ? '展开摘要 ▾' : '收起摘要 ▴';
  }
});
document.querySelector('#search').addEventListener('input', e => {
  state.query = e.target.value;
  if (state.active === 'home' && state.query) chooseView('policies'); else render();
});

init();
