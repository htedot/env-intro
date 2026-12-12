/* 环境概论（双语）· 课程讲义 —— 纯静态，无依赖 */
(function () {
  'use strict';

  var D = window.DATA || { chapters: [], terms: [], numbers: [] };
  var app = document.getElementById('app');
  var READ_KEY = 'envintro.read.v2';

  function readSet() {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || '[]'); } catch (e) { return []; }
  }
  function markRead(id) {
    var s = readSet();
    if (s.indexOf(id) === -1) { s.push(id); try { localStorage.setItem(READ_KEY, JSON.stringify(s)); } catch (e) {} }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 章节阅读页里把术语名替换成高亮？不做，保持正文干净 */

  var views = {};
  function route() {
    var h = (location.hash || '#home').replace('#', '');
    var parts = h.split('/');
    var key = parts[0], arg = parts[1];
    var view = key === 'ch' ? 'ch' : key;
    document.querySelectorAll('#tabs a').forEach(function (a) {
      a.classList.toggle('on', a.dataset.view === view || (view === 'ch' && a.dataset.view === 'home'));
    });
    app.innerHTML = '';
    var root = document.createElement('div');
    app.appendChild(root);
    if (views[view]) views[view](root, arg); else views.home(root);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------------- 目录 ---------------- */
  views.home = function (root) {
    var total = D.terms.length;
    var html = '<h1 class="page-title">环境概论（双语）</h1>' +
      '<p class="page-sub">六章中文讲义 · ' + total + ' 个术语中英对照 · 数字与年份汇总。按顺序往下读就行。</p>' +
      '<div class="chapters">';
    D.chapters.forEach(function (c) {
      var n = c.sections.reduce(function (a, s) { return a + s.items.length; }, 0);
      var done = readSet().indexOf(c.id) !== -1;
      html += '<a class="chapter-card" href="#ch/' + c.id + '">' +
        '<div class="num">' + esc(c.num) + '</div>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<div class="en">' + esc(c.en) + '</div>' +
        '<p>' + esc(c.intro) + '</p>' +
        '<div class="meta"><span>' + c.sections.length + ' 节</span><span>' + n + ' 个术语</span>' +
        (done ? '<span class="dot">已读过</span>' : '') + '</div></a>';
    });
    html += '</div>';
    root.innerHTML = html;
  };

  /* ---------------- 章节 ---------------- */
  views.ch = function (root, id) {
    var ch = null, idx = -1;
    D.chapters.forEach(function (c, i) { if (c.id === id) { ch = c; idx = i; } });
    if (!ch) { location.hash = '#home'; return; }
    markRead(ch.id);

    var html = '<div class="crumb"><a href="#home">目录</a> / ' + esc(ch.num) + '</div>' +
      '<div class="ch-head"><h1>' + esc(ch.title) + '</h1>' +
      '<div class="en">' + esc(ch.en) + '</div></div>' +
      '<div class="ch-intro">' + esc(ch.intro) + '</div>';

    html += '<div class="toc"><b>本章目录</b><ol>';
    ch.sections.forEach(function (s, i) {
      html += '<li><a href="#anchor-' + ch.id + '-' + i + '">' + esc(s.title) + '</a></li>';
    });
    html += '</ol></div>';

    ch.sections.forEach(function (s, i) {
      html += '<section class="sec" id="anchor-' + ch.id + '-' + i + '">' +
        '<h2>' + esc(s.title) + '</h2>' +
        '<p class="hint">' + s.items.length + ' 个术语</p>';
      s.items.forEach(function (t) {
        html += '<article class="term">' +
          '<div class="tline"><span class="zh">' + esc(t.zh) + '</span>' +
          '<span class="en">' + esc(t.en) + '</span></div>' +
          '<p class="cn">' + esc(t.cn) + '</p>' +
          '<details><summary>课堂英文原句（考试写英文时照这个）</summary>' +
          '<p class="def">' + esc(t.def) + '</p></details>' +
          '</article>';
      });
      html += '</section>';
    });

    var prev = D.chapters[idx - 1], next = D.chapters[idx + 1];
    html += '<div class="pager">';
    html += prev ? '<a href="#ch/' + prev.id + '"><span>上一章</span>' + esc(prev.title) + '</a>' : '<span></span>';
    html += next ? '<a class="nx" href="#ch/' + next.id + '"><span>下一章</span>' + esc(next.title) + '</a>'
                 : '<a class="nx" href="#terms"><span>没章节了</span>去看术语表</a>';
    html += '</div>';

    root.innerHTML = html;
  };

  /* ---------------- 术语表 ---------------- */
  var TF = { cat: 'all', q: '' };
  views.terms = function (root) {
    root.innerHTML =
      '<h1 class="page-title">术语表</h1>' +
      '<p class="page-sub">中英对照，按章分组。可以搜中文、英文或解释里的字。</p>' +
      '<input class="search" id="q" placeholder="搜索：混凝、BOD、smog、环境容量…">' +
      '<div class="chips" id="chips"></div>' +
      '<div class="count" id="cnt"></div>' +
      '<div id="list"></div>';

    var chips = root.querySelector('#chips');
    var html = '<button class="chip' + (TF.cat === 'all' ? ' on' : '') + '" data-cat="all">全部 ' + D.terms.length + '</button>';
    D.chapters.forEach(function (c) {
      html += '<button class="chip' + (TF.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + esc(c.num.replace('第', '').replace('章', '')) + '·' + esc(c.title) + '</button>';
    });
    chips.innerHTML = html;
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      TF.cat = b.dataset.cat;
      root.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('on', c === b); });
      paint(root);
    });

    var input = root.querySelector('#q');
    input.value = TF.q;
    input.addEventListener('input', function () { TF.q = input.value; paint(root); });
    paint(root);
  };

  function chapterOf(term) {
    var map = {};
    D.chapters.forEach(function (c) {
      c.sections.forEach(function (s) {
        s.items.forEach(function (t) { map[t.en] = c; });
      });
    });
    return map[term.en];
  }

  function paint(root) {
    var q = (TF.q || '').trim().toLowerCase();
    var list = root.querySelector('#list');
    var out = [], n = 0;
    D.chapters.forEach(function (c) {
      if (TF.cat !== 'all' && TF.cat !== c.id) return;
      var rows = [];
      c.sections.forEach(function (s) {
        s.items.forEach(function (t) {
          var hay = (t.zh + ' ' + t.en + ' ' + t.cn).toLowerCase();
          if (q && hay.indexOf(q) === -1) return;
          rows.push(t);
        });
      });
      if (!rows.length) return;
      n += rows.length;
      out.push('<h2 class="group-h">' + esc(c.num) + '　' + esc(c.title) + '</h2>');
      rows.forEach(function (t) {
        out.push('<article class="term">' +
          '<div class="tline"><span class="zh">' + esc(t.zh) + '</span>' +
          '<span class="en">' + esc(t.en) + '</span></div>' +
          '<p class="cn">' + esc(t.cn) + '</p>' +
          '<details><summary>英文原句</summary><p class="def">' + esc(t.def) + '</p></details>' +
          '</article>');
      });
    });
    root.querySelector('#cnt').textContent = n + ' 条';
    list.innerHTML = out.length ? out.join('') : '<p class="note">没有匹配的条目。</p>';
  }

  /* ---------------- 数字 ---------------- */
  views.nums = function (root) {
    root.innerHTML =
      '<h1 class="page-title">数字与年份</h1>' +
      '<p class="note">判断题、填空题基本从这里出。数字记到「量级 + 单位」就够。</p>' +
      '<input class="search" id="q" placeholder="搜索：大气、BOD、1885、AQI…">' +
      '<div class="tablewrap"><table><thead><tr><th>条目</th><th>数值 / 内容</th></tr></thead>' +
      '<tbody id="tb"></tbody></table></div>';
    var tb = root.querySelector('#tb');
    var rows = D.numbers;
    function paint(q) {
      q = (q || '').trim().toLowerCase();
      var html = rows.filter(function (r) {
        return !q || (r.k + ' ' + r.zh + ' ' + r.en).toLowerCase().indexOf(q) >= 0;
      }).map(function (r) {
        var body = r.zh
          ? '<div class="zhline">' + esc(r.zh) + '</div>' + (r.en ? '<div class="enline">' + esc(r.en) + '</div>' : '')
          : '<div>' + esc(r.en) + '</div>';
        return '<tr><td class="k">' + esc(r.k) + '</td><td>' + body + '</td></tr>';
      }).join('');
      tb.innerHTML = html || '<tr><td colspan="2">没有匹配的条目。</td></tr>';
    }
    var input = root.querySelector('#q');
    input.addEventListener('input', function () { paint(input.value); });
    paint('');
  };

  route();
})();
