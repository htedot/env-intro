/* 环境概论（双语）· 期末刷题 —— 纯前端，无依赖 */
(function () {
  'use strict';

  var D = window.DATA || { terms: [], qa: [], defs: [], tf: [], fills: [], numbers: [], cheat: [] };
  var STORE = 'envintro.v1';
  var app = document.getElementById('app');

  /* ---------------- state ---------------- */
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE) || '{}');
      return { box: o.box || {}, qa: o.qa || {}, tf: o.tf || {}, stats: o.stats || {} };
    } catch (e) { return { box: {}, qa: {}, tf: {}, stats: {} }; }
  }
  var S = load();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }

  function box(id) { return S.box[id] || 0; }
  function setBox(id, v) { S.box[id] = v; save(); paintMastery(); }

  var stats = function () {
    var known = 0, learning = 0;
    D.terms.forEach(function (t) {
      var b = box(t.id);
      if (b >= 2) known++; else if (b === 1) learning++;
    });
    var qaDone = Object.keys(S.qa).length;
    return { known: known, learning: learning, qaDone: qaDone,
             pct: D.terms.length ? Math.round(known / D.terms.length * 100) : 0 };
  };

  function paintMastery() {
    var p = stats().pct;
    var el = document.getElementById('masteryPct');
    var path = document.getElementById('ringPath');
    if (el) el.textContent = p + '%';
    if (path) path.style.strokeDashoffset = String(97.4 * (1 - p / 100));
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  function cats() {
    var m = {};
    D.terms.forEach(function (t) { m[t.cat] = t.catName; });
    return m;
  }

  /* ---------------- router ---------------- */
  var views = {};
  function route() {
    var h = (location.hash || '#home').replace('#', '').split('/')[0];
    if (!views[h]) h = 'home';
    document.querySelectorAll('#tabs a').forEach(function (a) {
      a.classList.toggle('on', a.dataset.view === h);
    });
    app.innerHTML = '';
    var node = document.createElement('div');
    node.className = 'view';
    app.appendChild(node);
    views[h](node);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  window.addEventListener('hashchange', route);

  /* ---------------- home ---------------- */
  views.home = function (root) {
    var st = stats();
    root.innerHTML =
      '<section class="hero">' +
        '<h1>考前把术语刻进脑子</h1>' +
        '<p>' + D.terms.length + ' 条术语 · ' + D.qa.length + ' 道问答 · 全部英文答案，中文对照</p>' +
        '<div class="stats">' +
          '<div class="stat"><b>' + st.known + '</b><span>已掌握术语</span></div>' +
          '<div class="stat"><b>' + st.learning + '</b><span>模糊待过</span></div>' +
          '<div class="stat"><b>' + st.qaDone + '/' + D.qa.length + '</b><span>问答复述过</span></div>' +
        '</div>' +
      '</section>' +
      '<h2>从哪儿开始</h2>' +
      '<div class="grid2">' +
        tile('#flash', '🃏', '术语闪卡', '看英文说中文，看中文说英文') +
        tile('#quiz', '🎯', '选择题', '自动出题，当场判分') +
        tile('#tf', '⚖️', '判断题', '模拟卷原题，错了要改') +
        tile('#qa', '🗣️', '问答复述', '27 题标准英文答案') +
        tile('#ref', '📐', '数字速查', '分数都藏在这里') +
        tile('#ref', '🧭', '一页骨架', '20 行串起全书') +
      '</div>' +
      '<h2>三轮怎么走</h2>' +
      '<div class="card pad small muted">' +
        '<b style="color:var(--ink)">第一轮 90 分钟</b>：闪卡全部过一遍，只分「会 / 不会」，不求快。<br>' +
        '<b style="color:var(--ink)">第二轮 2 小时</b>：选择题刷两组 + 问答每次挑 8 题，先说后看。<br>' +
        '<b style="color:var(--ink)">第三轮 90 分钟</b>：判断题 + 数字速查，然后回闪卡只刷 box=0 的。' +
      '</div>';
  };
  function tile(href, em, title, sub) {
    return '<a class="tile" href="' + href + '"><span class="em">' + em + '</span><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></a>';
  }

  /* ---------------- flashcards ---------------- */
  var F = { cat: 'all', queue: [], i: 0, flipped: false };

  function buildQueue() {
    var list = D.terms.filter(function (t) { return F.cat === 'all' || t.cat === F.cat; });
    list = shuffle(list).sort(function (a, b) { return box(a.id) - box(b.id); });
    F.queue = list; F.i = 0; F.flipped = false;
  }

  views.flash = function (root) {
    if (!F.queue.length) buildQueue();
    root.innerHTML =
      '<div class="head"><h1>闪卡</h1><span class="count" id="fcount"></span></div>' +
      '<div class="chips" id="fchips"></div>' +
      '<div id="fcard"></div>' +
      '<div class="grade" id="fgrade" style="display:none">' +
        '<button class="btn no" data-g="0">不会</button>' +
        '<button class="btn mid" data-g="1">模糊</button>' +
        '<button class="btn yes" data-g="3">记住了</button>' +
      '</div>' +
      '<p class="small muted" style="margin-top:12px">空格翻面 · 按 1 / 2 / 3 打分。打「记住了」的卡下一轮才回来。</p>';

    var chips = root.querySelector('#fchips');
    var cs = cats();
    var html = '<button class="chip' + (F.cat === 'all' ? ' on' : '') + '" data-cat="all">全部 ' + D.terms.length + '</button>';
    Object.keys(cs).forEach(function (k) {
      var n = D.terms.filter(function (t) { return t.cat === k; }).length;
      html += '<button class="chip' + (F.cat === k ? ' on' : '') + '" data-cat="' + k + '">' + esc(cs[k]) + ' ' + n + '</button>';
    });
    chips.innerHTML = html;
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      F.cat = b.dataset.cat; buildQueue(); views.flash(root);
    });

    renderCard(root);
    root.querySelector('#fgrade').addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]');
      if (!b) return;
      grade(parseInt(b.dataset.g, 10), root);
    });
  };

  function renderCard(root) {
    var card = root.querySelector('#fcard');
    var gradeEl = root.querySelector('#fgrade');
    var cnt = root.querySelector('#fcount');
    if (!card) return;
    if (F.i >= F.queue.length) {
      card.innerHTML = '<div class="flash" style="cursor:default;text-align:center">' +
        '<div class="term">这一轮过完了 🎉</div>' +
        '<div class="def muted">再看一遍不会的，或者去刷选择题。</div>' +
        '<a class="btn primary" href="#quiz" style="align-self:center">去做选择题</a></div>';
      gradeEl.style.display = 'none';
      if (cnt) cnt.textContent = '本轮 ' + F.queue.length + ' 张';
      return;
    }
    var t = F.queue[F.i];
    var rest = F.queue.length - F.i;
    if (cnt) cnt.textContent = '剩 ' + rest + ' / ' + F.queue.length;
    gradeEl.style.display = 'none';
    card.innerHTML = '<div class="flash ' + (F.flipped ? 'back' : '') + '" id="fclick">' +
      '<div class="tag">' + esc(t.catName) + ' · BOX ' + box(t.id) + '</div>' +
      (F.flipped
        ? '<div class="zh">' + esc(t.zh) + '</div><div class="def">' + esc(t.def) + '</div>'
        : '<div class="term">' + esc(t.en) + '</div>') +
      '<div class="hint">' + (F.flipped ? '点一下收起' : '点一下看答案') + '</div></div>';
    card.querySelector('#fclick').addEventListener('click', function () {
      F.flipped = !F.flipped;
      renderCard(root);
      if (F.flipped) root.querySelector('#fgrade').style.display = 'grid';
    });
    if (F.flipped) gradeEl.style.display = 'grid';
  }

  function grade(g, root) {
    var t = F.queue[F.i];
    if (!t) return;
    if (g === 0) { setBox(t.id, 0); F.queue.push(t); }
    else if (g === 1) { setBox(t.id, Math.max(1, box(t.id))); }
    else { setBox(t.id, 3); }
    F.i++; F.flipped = false;
    renderCard(root);
  }

  /* ---------------- quiz ---------------- */
  var Q = { items: [], i: 0, score: 0, wrong: [], locked: false };

  function makeItem(t) {
    var mode = Math.random() < 0.5 ? 'zh2en' : 'en2zh';
    var same = D.terms.filter(function (x) { return x.cat === t.cat && x.id !== t.id; });
    var pool = same.length >= 3 ? same : D.terms.filter(function (x) { return x.id !== t.id; });
    var others = pick(pool, 3).map(function (x) { return mode === 'zh2en' ? x.en : x.zh; });
    var correct = mode === 'zh2en' ? t.en : t.zh;
    var opts = shuffle(others.concat([correct]));
    return {
      prompt: mode === 'zh2en' ? '「' + t.zh + '」对应的英文术语是？' : t.en + ' 的中文意思是？',
      opts: opts, answer: correct, term: t, mode: mode
    };
  }

  function buildQuiz(n, terms) {
    var src = terms && terms.length ? terms : pick(D.terms, n);
    Q = { items: src.map(makeItem), i: 0, score: 0, wrong: [], locked: false };
  }

  views.quiz = function (root) {
    if (!Q.items.length) buildQuiz(10);
    renderQuiz(root);
  };

  function renderQuiz(root) {
    if (Q.i >= Q.items.length) return renderQuizEnd(root);
    var it = Q.items[Q.i];
    var pct = Math.round(Q.i / Q.items.length * 100);
    root.innerHTML =
      '<div class="head"><h1>选择题</h1><span class="count">' + (Q.i + 1) + ' / ' + Q.items.length + ' · 得分 ' + Q.score + '</span></div>' +
      '<div class="progressline"><i style="width:' + pct + '%"></i></div>' +
      '<div class="card pad" style="margin-bottom:12px">' +
        '<p class="qtext">' + esc(it.prompt) + '</p>' +
        '<div class="opts" id="opts"></div>' +
        '<div id="fb"></div>' +
      '</div>' +
      '<button class="btn primary wide" id="next" style="display:none">下一题</button>' +
      '<p class="small muted" style="margin-top:12px">按 1–4 选答案，回车继续。</p>';

    var keys = ['A', 'B', 'C', 'D'];
    root.querySelector('#opts').innerHTML = it.opts.map(function (o, k) {
      return '<button class="opt" data-o="' + esc(o) + '"><span class="k">' + keys[k] + '</span><span>' + esc(o) + '</span></button>';
    }).join('');

    root.querySelector('#opts').addEventListener('click', function (e) {
      var b = e.target.closest('[data-o]');
      if (!b || Q.locked) return;
      Q.locked = true;
      var ok = b.dataset.o === it.answer;
      if (ok) Q.score++; else Q.wrong.push(it.term);
      root.querySelectorAll('.opt').forEach(function (o) {
        if (o.dataset.o === it.answer) o.classList.add('ok');
        else if (o === b) o.classList.add('bad');
        o.disabled = true;
      });
      var fb = root.querySelector('#fb');
      fb.innerHTML = '<div class="feedback">' + (ok ? '✅ 对了。' : '❌ 正确答案：<b>' + esc(it.answer) + '</b>。') +
        '<div style="margin-top:6px"><b>' + esc(it.term.en) + '</b> · ' + esc(it.term.zh) + '</div>' +
        '<div style="margin-top:4px">' + esc(it.term.def) + '</div></div>';
      var nx = root.querySelector('#next');
      nx.style.display = 'inline-flex';
      nx.focus();
      nx.addEventListener('click', function () { Q.i++; Q.locked = false; renderQuiz(root); });
    });
  }

  function renderQuizEnd(root) {
    var total = Q.items.length, acc = Math.round(Q.score / total * 100);
    var wrongTerms = Q.wrong.slice(0, 20);
    root.innerHTML =
      '<h1>本组结束</h1>' +
      '<div class="card pad" style="text-align:center">' +
        '<div style="font-size:44px;font-weight:700;color:' + (acc >= 80 ? 'var(--ok)' : acc >= 60 ? 'var(--warn)' : 'var(--bad)') + '">' + acc + '%</div>' +
        '<div class="muted small">' + Q.score + ' / ' + total + ' 题</div>' +
      '</div>' +
      (wrongTerms.length
        ? '<h2>错题（点开重练）</h2><div class="card pad">' + wrongTerms.map(function (t) {
            return '<div style="padding:6px 0;border-bottom:1px solid #eef3f8"><b>' + esc(t.en) + '</b> · ' + esc(t.zh) + '</div>';
          }).join('') + '</div>' +
          '<button class="btn wide" id="again" style="margin-top:12px">只练这些错题</button>'
        : '<p class="muted small">全对，这组没有错题。</p>') +
      '<button class="btn primary wide" id="newset" style="margin-top:10px">再出一组 10 题</button>';

    var again = root.querySelector('#again');
    if (again) again.addEventListener('click', function () {
      buildQuiz(0, wrongTerms); renderQuiz(root);
    });
    root.querySelector('#newset').addEventListener('click', function () {
      buildQuiz(10); renderQuiz(root);
    });
  }

  /* ---------------- true / false ---------------- */
  views.tf = function (root) {
    root.innerHTML = '<h1>判断题</h1><p class="sub">错的必须在心里补一句改法，改法才是得分点。</p><div id="tflist"></div>';
    var list = root.querySelector('#tflist');
    list.innerHTML = D.tf.map(function (x, i) {
      var done = S.tf[i];
      return '<div class="card pad" style="margin-bottom:10px" data-i="' + i + '">' +
        '<div style="display:flex;gap:10px"><span class="idx">' + (i + 1) + '</span>' +
        '<div style="flex:1"><div style="font-weight:600">' + esc(x.q) + '</div>' +
        '<div class="row" style="margin-top:10px;gap:8px">' +
          '<button class="btn" data-a="1">True</button>' +
          '<button class="btn" data-a="0">False</button>' +
          (done ? '<span class="tagdone">已做过</span>' : '') +
        '</div><div class="fb"></div></div></div></div>';
    }).join('');

    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]');
      if (!b) return;
      var card = b.closest('[data-i]');
      var i = +card.dataset.i;
      var x = D.tf[i];
      var gave = b.dataset.a === '1';
      S.tf[i] = gave === x.a; save();
      card.querySelectorAll('[data-a]').forEach(function (o) { o.disabled = true; o.classList.toggle('primary', o === b); });
      card.querySelector('.fb').innerHTML =
        '<div class="feedback" style="background:' + (gave === x.a ? 'var(--ok-soft)' : 'var(--bad-soft)') + '">' +
        (gave === x.a ? '✅ 正确。' : '❌ 应为 <b>' + (x.a ? 'True' : 'False') + '</b>。') +
        (x.why ? '<div style="margin-top:6px">' + esc(x.why) + '</div>' : '') + '</div>';
    });
  };

  /* ---------------- qa ---------------- */
  views.qa = function (root) {
    var html = '<h1>问答复述</h1><p class="sub">先合上答案自己说一遍，再展开对照。标记「会了」的会变绿。</p>';
    html += '<h2>名词解释（8）</h2>';
    html += D.defs.map(function (d, i) {
      var k = 'd' + i, done = S.qa[k];
      return '<details class="item' + (done ? ' done' : '') + '"><summary><span class="n">' + (i + 1) + '</span>' +
        '<span>' + esc(d.term) + '</span>' + (done ? '<span class="tagdone">会了</span>' : '') + '</summary>' +
        '<div class="body">' + esc(d.answer) +
        '<div style="margin-top:10px"><button class="btn smallbtn" data-k="' + k + '">' + (done ? '取消标记' : '标记会了') + '</button></div></div></details>';
    }).join('');
    html += '<h2>简答 / 流程（' + D.qa.length + '）</h2>';
    html += D.qa.map(function (q, i) {
      var k = 'q' + i, done = S.qa[k];
      return '<details class="item' + (done ? ' done' : '') + '"><summary><span class="n">' + (i + 1) + '</span>' +
        '<span>' + esc(q.q) + '</span>' + (done ? '<span class="tagdone">会了</span>' : '') + '</summary>' +
        '<div class="body">' + esc(q.a) +
        (q.zh ? '<div class="zh">' + esc(q.zh) + '</div>' : '') +
        '<div style="margin-top:10px"><button class="btn smallbtn" data-k="' + k + '">' + (done ? '取消标记' : '标记会了') + '</button></div></div></details>';
    }).join('');
    root.innerHTML = html;

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      e.preventDefault();
      var k = b.dataset.k;
      S.qa[k] = !S.qa[k];
      save();
      var det = b.closest('details');
      det.classList.toggle('done', !!S.qa[k]);
      b.textContent = S.qa[k] ? '取消标记' : '标记会了';
      var tag = det.querySelector('.tagdone');
      if (S.qa[k] && !tag) {
        var s = document.createElement('span');
        s.className = 'tagdone'; s.textContent = '会了';
        det.querySelector('summary').appendChild(s);
      } else if (!S.qa[k] && tag) tag.remove();
      route2KeepScroll();
    });
  };
  function route2KeepScroll() { paintMastery(); }

  /* ---------------- reference ---------------- */
  views.ref = function (root) {
    root.innerHTML =
      '<h1>数字与骨架</h1><p class="sub">选择题、填空题、简答题里的硬指标都在这里。</p>' +
      '<input class="search" id="q" placeholder="搜关键字：大气、BOD、AQI、1885…">' +
      '<div id="numwrap"></div>' +
      '<h2>一页骨架（20 行）</h2>' +
      '<div id="cheatwrap"></div>';

    var input = root.querySelector('#q');
    function paint(term) {
      var t = (term || '').trim().toLowerCase();
      var nums = D.numbers.filter(function (r) {
        return !t || (r.k + ' ' + r.v).toLowerCase().indexOf(t) >= 0;
      });
      var cheat = D.cheat.filter(function (r) {
        return !t || (r.m + ' ' + r.s + ' ' + r.k).toLowerCase().indexOf(t) >= 0;
      });
      root.querySelector('#numwrap').innerHTML = table(nums, ['Item', 'Value / detail'], 2);
      root.querySelector('#cheatwrap').innerHTML = table(cheat, ['模块', '一句话骨架', '必背'], 3);
    }
    function table(rows, head, cols) {
      if (!rows.length) return '<p class="muted small">没有匹配的条目。</p>';
      var h = '<div class="tablewrap"><table><thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
      rows.forEach(function (r) {
        if (cols === 2) h += '<tr><td class="k">' + esc(r.k) + '</td><td>' + esc(r.v) + '</td></tr>';
        else h += '<tr><td class="k">' + esc(r.m) + '</td><td>' + esc(r.s) + '</td><td>' + esc(r.k) + '</td></tr>';
      });
      return h + '</tbody></table></div>';
    }
    input.addEventListener('input', function () { paint(input.value); });
    paint('');
  };

  /* ---------------- boot ---------------- */
  document.getElementById('statTerms').textContent = D.terms.length;
  document.getElementById('statQa').textContent = D.qa.length;
  paintMastery();

  document.addEventListener('keydown', function (e) {
    var v = (location.hash || '#home').replace('#', '');
    if (v === 'flash') {
      if (e.code === 'Space') { e.preventDefault(); var c = document.getElementById('fclick'); if (c) c.click(); }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        var g = document.querySelector('#fgrade [data-g="' + (e.key === '1' ? 0 : e.key === '2' ? 1 : 3) + '"]');
        if (g && document.getElementById('fgrade').style.display !== 'none') g.click();
      }
    }
    if (v === 'quiz') {
      if (['1', '2', '3', '4'].indexOf(e.key) >= 0) {
        var o = document.querySelectorAll('.opt')[+e.key - 1];
        if (o && !o.disabled) o.click();
      }
      if (e.key === 'Enter') { var n = document.getElementById('next'); if (n && n.style.display !== 'none') n.click(); }
    }
  });

  route();
})();
