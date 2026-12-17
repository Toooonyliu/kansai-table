// One ballot per traveller on this browser. Shared links contain only public
// catalogue IDs and a traveller letter. The booking service is never involved.
window.Ballot = (() => {
  const storageKey = 'ballots-v1';
  const members = ['A', 'B', 'C', 'D'];
  const prefix = '#ballot=1.';
  let catalog = new Map();
  let profile = '';
  let votes = new Map();
  let pending = null;
  let initialized = false;

  const name = member => escapeHtml(friends[member].name);
  const voters = id => members.filter(member => votes.get(member)?.has(id));
  const count = id => voters(id).length;
  const myVote = id => votes.get(profile)?.has(id) || false;

  function load() {
    const saved = readLocal(storageKey, {});
    profile = members.includes(saved?.profile) ? saved.profile : '';
    votes = new Map();
    for (const member of members) {
      const ids = saved?.lists?.[member];
      if (Array.isArray(ids)) votes.set(member, new Set(ids.filter(id => catalog.has(id))));
    }
  }

  function save() {
    const lists = Object.fromEntries([...votes].map(([member, ids]) => [member, [...ids]]));
    const persisted = writeLocal(storageKey, {profile, lists});
    refresh();
    return persisted;
  }

  function button(id) {
    if (!catalog.has(id)) return '';
    const active = myVote(id);
    return '<button type="button" class="action ballot-toggle" data-ballot-vote="' + id +
      '" aria-pressed="' + active + '">' + icon('people') +
      '<span>' + (active ? '已投票' : '投票想去') + '</span></button>';
  }

  function profilePicker(place = '') {
    return '<div class="ballot-members" role="group" aria-label="选择投票人">' +
      members.map(member =>
        '<button type="button" data-ballot-member="' + member + '" data-ballot-for="' + place +
        '" aria-pressed="' + (member === profile) + '">' + name(member) + '</button>'
      ).join('') + '</div>';
  }

  function ranking() {
    const places = [...catalog.values()].filter(place => count(place.id))
      .sort((a, b) => count(b.id) - count(a.id));
    if (!places.length) return '<p>在地点详情点「投票想去」，就能看到大家的选择。</p>';
    const rows = places.map(place => {
      const group = voters(place.id);
      return '<button type="button" class="ballot-row" data-ballot-open="' + place.id + '">' +
        '<span><strong>' + escapeHtml(place.name) + '</strong><small>' + group.map(name).join('、') +
        '</small></span><b>' + group.length + ' 票</b>' + icon('next') + '</button>';
    });
    const other = rows.length > 3 ? '<details><summary>另有 ' + (rows.length - 3) +
      ' 个地点</summary>' + rows.slice(3).join('') + '</details>' : '';
    return rows.slice(0, 3).join('') + other;
  }

  function panel() {
    const ownCount = votes.get(profile)?.size || 0;
    return '<section class="ballot-panel card" aria-label="同行投票">' +
      '<div class="ballot-heading"><h2>大家想去哪</h2><span>' +
      (profile ? name(profile) + ' · 已选 ' + ownCount + ' 处' : '选择你的名字') +
      '</span></div>' + profilePicker() + ranking() +
      '<div class="ballot-buttons"><button type="button" class="action primary" data-ballot-action="share">' +
      '分享我的选票</button><button type="button" class="action" data-ballot-action="receive">收选票</button></div>' +
      '<p>票数按本机收到的选票统计。改票后请重新分享。</p></section>';
  }

  function refresh() {
    for (const node of document.querySelectorAll('[data-votes]')) {
      const total = count(node.dataset.votes);
      node.textContent = total ? total + ' 票' : '';
    }
    for (const node of document.querySelectorAll('[data-ballot-vote]')) {
      const active = myVote(node.dataset.ballotVote);
      node.setAttribute('aria-pressed', String(active));
      node.querySelector('span').textContent = active ? '已投票' : '投票想去';
    }
    for (const node of document.querySelectorAll('.ballot-panel')) {
      const expanded = node.querySelector('details')?.open;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = panel();
      const updated = wrapper.firstElementChild;
      const details = updated.querySelector('details');
      if (expanded && details) details.open = true;
      node.replaceWith(updated);
    }
  }

  function sheet(title, body) {
    pending = null;
    sheetContent('<section class="ballot-sheet"><h2 class="book-title" id="detail-title">' +
      title + '</h2>' + body + '<p class="ballot-status" role="status"></p></section>');
  }

  function status(message) {
    const element = detailContent.querySelector('.ballot-status');
    if (element) element.textContent = message;
    else showToast(message);
  }

  function vote(id) {
    if (!catalog.has(id)) return;
    if (!profile) {
      window.TripSound?.feedback('open');
      sheet('用谁的名字投票？', '<p>为「' + escapeHtml(catalog.get(id).name) +
        '」投票。可在收藏页切换名字。</p>' + profilePicker(id));
      return;
    }
    const selected = new Set(votes.get(profile));
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    votes.set(profile, selected);
    save();
  }

  function choices(ids) {
    if (!ids.length) return '<p>这是一张空选票，可用来撤回之前的选择。</p>';
    return '<ul>' + ids.map(id => '<li>' + escapeHtml(catalog.get(id).name) + '</li>').join('') + '</ul>';
  }

  function share() {
    if (!profile) {
      sheet('先选择你的名字', profilePicker());
      return;
    }
    const ids = [...(votes.get(profile) || [])];
    // Do not carry over the current URL's query string, invite or private fragment.
    const base = location.protocol === 'file:' ? 'https://toooonyliu.github.io/kansai-table/' :
      location.origin + location.pathname;
    const url = base + prefix + [profile, ...ids].join('.');
    sheet(name(profile) + ' 的选票', '<p>链接包含你的投票代号和选中的地点。同行打开后手动收票。</p>' +
      choices(ids) + '<input class="field" id="ballot-url" aria-label="选票链接" readonly value="' +
      escapeHtml(url) + '"><div class="ballot-buttons">' +
      (navigator.share ? '<button type="button" class="action primary" data-ballot-action="native">分享</button>' : '') +
      '<button type="button" class="action" data-ballot-action="copy">复制链接</button></div>');
  }

  function receive() {
    sheet('收选票', '<p>粘贴朋友发来的选票链接，核对姓名和地点后再收下。</p>' +
      '<input type="url" class="field" aria-label="朋友的选票链接" id="ballot-input" placeholder="粘贴选票链接">' +
      '<button type="button" class="action primary" data-ballot-action="preview">查看选票</button>');
  }

  function preview(fragment) {
    const invalid = () => status('无法识别这张选票，请使用本次旅行的完整选票链接。');
    if (!fragment.startsWith(prefix) || fragment.length > 4096) return invalid();
    const [member, ...ids] = fragment.slice(prefix.length).split('.');
    if (!members.includes(member) || ids.length !== new Set(ids).size ||
        ids.some(id => !catalog.has(id))) return invalid();
    const previous = votes.get(member);
    const same = previous?.size === ids.length && ids.every(id => previous.has(id));
    const message = same ? '这张选票已在本机。' : previous ?
      '收下后会替换' + (profile === member ? '你在本机' : '此人') + '原来的 ' +
      previous.size + ' 个选择。' : '核对投票人和地点后，收下这张选票。';
    sheet(name(member) + ' · ' + ids.length + ' 个选择', '<p>' + message + '</p>' + choices(ids) +
      '<div class="ballot-buttons">' + (same ? '' :
        '<button type="button" class="action primary" data-ballot-action="accept">' +
        (previous ? '确认替换旧票' : '收下选票') + '</button>') +
      '<button type="button" class="action" data-ballot-action="cancel">' + (same ? '关闭' : '取消') +
      '</button></div>');
    if (!same) pending = {member, ids};
  }

  function checkLink() {
    const fragment = location.hash;
    if (!fragment.startsWith('#ballot=')) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    preview(fragment);
  }

  async function exchange(action) {
    if (action === 'share') return share();
    if (action === 'receive') return receive();
    if (action === 'cancel') return dialog.close();
    if (action === 'preview') {
      const value = document.getElementById('ballot-input').value.trim();
      return preview(value.slice(value.indexOf('#')));
    }
    if (action === 'accept' && pending) {
      votes.set(pending.member, new Set(pending.ids));
      pending = null;
      const saved = save();
      dialog.close();
      goTo('collection');
      if (saved) showToast('选票已收下');
      return;
    }
    const field = document.getElementById('ballot-url');
    if (!field) return;
    try {
      if (action === 'native') await navigator.share({title:'关西之旅 · 我的选票', url:field.value});
      if (action === 'copy') {
        await navigator.clipboard.writeText(field.value);
        status('选票链接已复制');
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
      field.select();
      status('请长按链接复制，再发给同行人。');
    }
  }

  function click(event) {
    const target = event.target.closest('button');
    if (!target) return;
    const data = target.dataset;
    if (data.ballotAction) return void exchange(data.ballotAction);
    if (data.ballotOpen && catalog.has(data.ballotOpen)) return Field.open(data.ballotOpen);
    if (data.ballotVote) {
      if(profile)window.TripSound?.feedback(myVote(data.ballotVote)?'remove':'vote');
      return vote(data.ballotVote);
    }
    if (!members.includes(data.ballotMember)) return;
    profile = data.ballotMember;
    const id = data.ballotFor;
    if (id && catalog.has(id)) {
      if (!myVote(id)) vote(id);
      else save();
      Field.open(id);
    } else {
      save();
      if (dialog.open && target.closest('.ballot-sheet')) share();
    }
  }

  function init() {
    if (initialized) return;
    catalog = new Map(Field.places().filter(place => /^[\w-]{1,64}$/.test(place.id)).map(place => [place.id, place]));
    initialized = true;
    load();
    refresh();
    document.addEventListener('click', click);
    dialog.addEventListener('close', () => { pending = null; });
    window.addEventListener('hashchange', checkLink);
    window.addEventListener('storage', event => {
      if (event.key === 'kansai-guide:' + storageKey) {
        load();
        refresh();
      }
    });
    checkLink();
  }

  return {panel, button, count, init};
})();
