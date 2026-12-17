// A private ledger. Only manual overrides and exchange rates are stored here.
window.Budget = (() => {
  const key = 'meal-budget-v1';
  const currencies = {JPY:'日元', CNY:'人民币', USD:'美元'};
  const payments = {paid:'已支付', venue:'到店付', unknown:'待确认'};
  const meals = ['早餐','午餐','下午茶','晚餐','宵夜'];
  const validYen = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9;
  const validRate = n => Number.isFinite(n) && n >= .000001 && n <= 1e4;
  const sum = items => items.length ? items.reduce((a,b) => a + b, 0) : null;

  function sourcePayment(text = '') {
    if (typeof text !== 'string') return 'unknown';
    if (/^(?:餐费)?(?:已付清|已支付|已付款)[。.]?$/.test(text.trim())) return 'paid';
    if (/^(?:餐费)?(?:到店|现场)(?:付款|支付|结算)[。.]?$/.test(text.trim())) return 'venue';
    return 'unknown';
  }

  function trip() {
    const groups = slots.map(([slot, label]) => {
      const [date, part] = slot.split('_');
      const people = Object.keys(part === 'evening' ? eveningGreetings : greetings[date]);
      const extras = meals.filter((_,i) => !part || (part === 'lunch' ? i < 2 : i >= 2));
      return {date, part, label, people, rows:extras.map(name => ({
        name, id:slot + '-' + name, size:people.length
      }))};
    });
    const linked = new Set();
    function add(id, name, item, local, primary) {
      const group = groups.find(g => g.date === item.date && (!g.part || g.part === (item.period || 'lunch')));
      if (!group) return;
      const size = [item.party,local?.party,group.people.length].find(n => Number.isInteger(n) && n > 0 && n <= 99);
      const c = local?.confirmation || {};
      // An edited party can disagree with the original confirmation total.
      const hasPrice = validYen(c.price);
      const changed = local?.edited || (local?.party && size !== local.party);
      const base = hasPrice && (changed || !validYen(c.total)) ? c.price * size :
        validYen(c.total) ? c.total : null;
      group.rows.unshift({id, name, size, primary, booking:true, base,
        fee:validYen(c.systemFee) ? c.systemFee : null, payment:sourcePayment(c.payment),
        check:changed && base != null});
    }
    for (const r of [...restaurants].reverse()) {
      const local = bookings?.get(r.id);
      const shared = linkedBooking(r);
      if (shared) linked.add(shared.id);
      add(r.id, r.name, shared || local || {date:dayFor(r).id}, local, true);
    }
    // Additional entries in the booking book can be non-food tickets. Only
    // count them towards dining when the user enters a meal amount.
    for (const row of globalThis.sharedBook?.ordered?.() || []) {
      if (!linked.has(row.id)) add('other-' + row.id, row.name, row, null, false);
    }
    return groups;
  }

  function open() {
    const saved = readLocal(key, {});
    const groups = trip();
    const records = groups.flatMap(g => g.rows);
    const rates = {JPY:100};
    for (const unit of ['CNY','USD']) {
      const rate = saved.rates?.[unit];
      if (validRate(rate)) rates[unit] = rate;
    }
    let unit = Object.keys(currencies).includes(saved.unit) && rates[saved.unit] ? saved.unit : 'JPY';
    let updated = Number.isFinite(saved.updated) && saved.updated > 0 && saved.updated <= Date.now() ? saved.updated : null;
    const entries = {};
    for (const row of records) {
      const e = saved.entries?.[row.id];
      entries[row.id] = {
        amount:validYen(e?.amount) ? e.amount : null,
        payment:Object.keys(payments).includes(e?.payment) && e.payment !== (row.payment || 'unknown') ? e.payment : ''
      };
    }
    const save = () => writeLocal(key, {
      unit, updated, rates, entries:Object.fromEntries(Object.entries(entries).filter(([,e]) => e.amount != null || e.payment))
    });
    function money(n) {
      if (n == null) return '—';
      const decimals = unit === 'JPY' ? 0 : 2;
      return ({JPY:'¥',CNY:'CN¥',USD:'US$'})[unit] +
        (n * rates[unit] / 100).toLocaleString('en-US', {minimumFractionDigits:decimals,maximumFractionDigits:decimals});
    }
    const amount = row => entries[row.id].amount ?? row.base ?? null;
    function editor(row) {
      const entry = entries[row.id];
      const name = escapeHtml(row.name);
      const fee = row.fee != null ? ' · 已付系统费 ¥' + row.fee.toLocaleString('en-US') : '';
      const meta = row.booking ? '<small>' + row.size + ' 人' + fee +
        (row.check ? ' · 原单金额请复核' : '') + '</small>' : '';
      return `<div class="budget-line" data-budget-row="${escapeHtml(row.id)}">
        <div>${name}${meta}</div>
        <input aria-label="${name}全桌日元" type="number" min="0" max="999999999" inputmode="numeric"
          placeholder="${row.base ?? '日元'}" value="${entry.amount ?? ''}">
        <select aria-label="${name}付款状态">${selectOptions([['',row.payment && row.payment !== 'unknown' ?
          payments[row.payment] : '待确认'],...Object.entries(payments).filter(([s]) => s !== (row.payment || 'unknown'))],entry.payment)}</select>
      </div>`;
    }
    const heading = '<h2 id="detail-title" class="book-title">餐饮预算</h2>';
    sheetContent(heading + `<section class="budget-panel">
      <div class="budget-units" role="group" aria-label="显示币种">${Object.entries(currencies).map(([code,label]) =>
        `<button type="button" data-budget-unit="${code}">${label}</button>`).join('')}</div>
      <details class="budget-rates"><summary>手动汇率 <small></small></summary>
        <p>每 100 日元可兑换</p><div>${['CNY','USD'].map(code =>
          `<label>${currencies[code]}<input type="number" inputmode="decimal" min="0.000001" max="10000" step="any" data-budget-rate="${code}" value="${rates[code] ?? ''}" placeholder="未设置"></label>`).join('')}</div>
      </details>
      <div class="budget-overview" aria-live="polite"></div>
      <details class="budget-split"><summary>同行分摊</summary><div></div></details>
      <p>展开日期，填全桌日元估算。预约餐费可覆盖，清空恢复原单。其余餐次只填额外开销，避免重复。</p>
      ${groups.map(g => `<details class="budget-day">
        <summary><span>${escapeHtml(g.label)}<small></small></span><b></b></summary>
        ${g.rows.map(editor).join('')}
      </details>`).join('')}
      <p>仅保存在此浏览器。修改预算不会更改预约或付款。</p>
    </section>`);
    const root = detailContent.querySelector('.budget-panel');
    const ratePanel = root.querySelector('.budget-rates');
    const dayNodes = [...root.querySelectorAll('.budget-day')];
    function refresh() {
      root.querySelectorAll('[data-budget-unit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.budgetUnit === unit));
      ratePanel.querySelector('small').textContent = updated ?
        '更新于 ' + new Date(updated).toLocaleString('zh-CN',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}) + ' 日本时间' : '未设置';
      const charges = [];
      let missing = 0;
      groups.forEach((g,i) => {
        const daily = [];
        for (const row of g.rows) {
          const value = amount(row);
          const payment = entries[row.id].payment || row.payment || 'unknown';
          if (value != null) daily.push({value,payment,row,group:g});
          else if (row.primary) missing++;
          if (row.fee != null) daily.push({value:row.fee,payment:'paid',fee:true,row,group:g});
        }
        charges.push(...daily);
        const per = sum(daily.map(x => x.value / x.row.size));
        dayNodes[i].querySelector('b').textContent = money(sum(daily.map(x => x.value)));
        dayNodes[i].querySelector('small').textContent = g.people.length + ' 人 · ' +
          (per == null ? '未填写' : '人均 ' + money(per));
      });
      const total = filter => money(sum(charges.filter(filter).map(x => x.value)));
      const cell = (title,value) => `<span>${title}<strong>${value}</strong></span>`;
      root.querySelector('.budget-overview').innerHTML =
        '<small>已录入预算 · 含系统费</small><b>' + total(() => true) + '</b>' +
        '<div>' + Object.entries(payments).map(([s,label]) => cell(label,total(x => x.payment === s))).join('') + '</div>' +
        '<p>预约餐费 ' + total(x => x.row.booking && !x.fee) + ' · 系统费 ' + total(x => x.fee) + '</p>' +
        (missing ? '<p>还有 ' + missing + ' 笔预约餐费未计入。</p>' : '');
      const custom = charges.some(x => x.row.size !== x.group.people.length);
      root.querySelector('.budget-split div').innerHTML =
        [2,4].map(n => cell(n + ' 人用餐',total(x => x.row.size === n))).join('') +
        Object.entries(friends).map(([id,p]) => cell(escapeHtml(p.name),money(sum(charges
          .filter(x => x.group.people.includes(id) && x.row.size === x.group.people.length)
          .map(x => x.value / x.row.size))))).join('') +
        (custom ? '<p>与当天人数不同的预约只计入合计，个人分摊暂不含这些费用。</p>' : '');
    }
    root.addEventListener('click', event => {
      const code = event.target.closest('[data-budget-unit]')?.dataset.budgetUnit;
      if (!code) return;
      if (!rates[code]) {
        ratePanel.open = true;
        ratePanel.querySelector('[data-budget-rate="' + code + '"]').focus();
        showToast('请先填写' + currencies[code] + '汇率，再切换币种');
        return;
      }
      unit = code;
      save();
      refresh();
    });
    root.addEventListener('change', event => {
      const field = event.target;
      const code = field.dataset.budgetRate;
      const entry = entries[field.closest('[data-budget-row]')?.dataset.budgetRow];
      if (!code && !entry) return;
      if (field.tagName === 'SELECT') entry.payment = field.value;
      else {
        if (!field.validity.valid) {
          field.value = (code ? rates[code] : entry.amount) ?? '';
          showToast(code ? '请填写有效汇率' : '请填写非负整数日元');
          return;
        }
        const n = field.value === '' ? null : field.valueAsNumber;
        if (code) {
          rates[code] = n;
          updated = Date.now();
          if (!rates[unit]) unit = 'JPY';
        } else entry.amount = n;
      }
      save();
      refresh();
    });
    refresh();
  }
  return {open};
})();
