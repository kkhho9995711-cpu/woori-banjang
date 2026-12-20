/* ==================================================================
   우리동네반장 · 어플형 앱 껍데기 스크립트 (피클 미니앱 + 공개 웹 공용)
   1) 노안 배려 큰 글씨 — 기본 모드 + 🔍 큰글씨 토글(특대 1.2배), localStorage wb.bigfont 유지
   2) 하단 고정 탭바(.switch)를 body 로 옮겨 화면 맨 아래 고정 + 높이 실측(--pv-nav-live)
   3) 헤더 도구 단추 개수에 맞춰 한 줄 폭 보정(data-tools)
   4) 2026-12-20 C안 '선명한 흰 바탕' 톤 표시(data-design="clean-c")
   ※ PWA 설치 배너·안내 시트·서비스워커 등록은 공개 웹 전용(pwa-install.js).
   ================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------- 토스트 ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pv-toast';
      toastEl.setAttribute('data-pv-skip', '');
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 1900);
  }

  /* ==================================================================
     1. 🔍 큰글씨 토글 + 글씨 크기 스케일러
     ------------------------------------------------------------------
     이 앱은 CSS 곳곳에 10~15px 글씨가 박혀 있어서, 글자를 가진 요소마다
     원래 크기를 읽어 '읽기 좋은 최소 크기'로 올리고
     font-size: calc(바뀐크기 * var(--pv-s)) 로 바꿔 둡니다.
     html.big-font 가 켜지면 --pv-s 가 1 → 1.2 로 바뀌어 전체가 20% 더 커집니다.
     ================================================================== */
  var BIG_KEY = 'wb.bigfont';
  var S_BIG = 1.2;
  var bigBtn = $('#bigFontBtn');

  function isBig() { return html.classList.contains('big-font'); }
  function currentS() { return isBig() ? S_BIG : 1; }

  function setBig(on, silent) {
    on = !!on;
    html.classList.toggle('big-font', on);
    if (bigBtn) {
      bigBtn.classList.toggle('on', on);
      bigBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bigBtn.setAttribute('aria-label', on ? '큰글씨 크게 보기 끄기(지금 특대 모드)' : '큰글씨 크게 보기 켜기');
      bigBtn.title = on ? '글씨 크게 보기 켜짐 — 눌러서 끄기' : '글씨 크게 보기 켜기';
    }
    try { localStorage.setItem(BIG_KEY, on ? '1' : '0'); } catch (e) {}
    measureNav();
    if (!silent) toast(on ? '글씨를 한 단계 더 크게 했어요' : '기본 글씨로 돌아왔어요');
  }

  /* 하단 탭바 높이를 실측해 --pv-nav-live 에 심는다(지도 시트·본문 여백이 이 값을 씀) */
  function measureNav() {
    var sw = $('.switch');
    if (!sw) return;
    var h = Math.round(sw.getBoundingClientRect().height);
    if (h > 0) html.style.setProperty('--pv-nav-live', h + 'px');
  }

  /* 헤더 도구 단추가 화면에 몇 개 보이는지 — 피클 앱은 ⚙️ 운영까지 3개, 공개 웹은 2개(큰글씨·내공구함).
     4개 이상 보이면(data-tools="4") 제목·단추를 조여 한 줄에 들어오게 합니다. */
  function measureTools() {
    var top = $('.topbar');
    if (!top) return;
    var n = $all('.brand-tools .adm-btn', top).filter(function (b) {
      var cs = getComputedStyle(b);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && b.getBoundingClientRect().width > 0;
    }).length;
    if (n >= 4) top.setAttribute('data-tools', '4');
    else if (n === 3) top.setAttribute('data-tools', '3');
    else top.removeAttribute('data-tools');
  }

  function mapSize(b) {
    /* 2026-12-19 대표님 추가 요청(#26096 "글자 크게 해주세요 안보여요") — 기본(큰글씨 OFF)부터 한 단계 더 크게.
       작은 안내문(10~14px)도 최소 16~18px, 본문·입력·버튼·제목도 19~21px로 올립니다. */
    if (b < 11) return 16;
    if (b < 13) return 17;
    if (b < 14.5) return 18;
    if (b < 16.5) return 19;
    if (b < 18.5) return 20;
    if (b < 21) return 21;
    return b;
  }

  var LETTER = /[A-Za-z\u00C0-\u024F\uAC00-\uD7A3\u3131-\u318E\u4E00-\u9FFF0-9]/;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, LINK: 1, META: 1, BR: 1, IMG: 1, VIDEO: 1, SOURCE: 1, CANVAS: 1, SVG: 1, PATH: 1, TEMPLATE: 1 };

  function hasLetter(s) { return LETTER.test(s || ''); }

  function isCandidate(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('data-pv-fs') || el.hasAttribute('data-pv-skip')) return false;
    if (SKIP_TAGS[el.tagName]) return false;
    var cur = el.parentElement;
    while (cur && cur !== document.documentElement) {
      if (cur.hasAttribute && cur.hasAttribute('data-pv-skip')) return false;
      cur = cur.parentElement;
    }
    var tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') return true;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && hasLetter(n.nodeValue)) return true;
    }
    return false;
  }

  /* root 안의 후보를 모아 '읽기 → 쓰기' 두 번에 처리(부모가 먼저 커져도 자식이 두 번 커지지 않게) */
  function scaleRoot(root) {
    if (!root || root.nodeType !== 1) return;
    var els = [];
    if (isCandidate(root)) els.push(root);
    var list = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (var i = 0; i < list.length; i++) if (isCandidate(list[i])) els.push(list[i]);
    if (!els.length) return;

    var S = currentS();
    var plan = [];
    for (var j = 0; j < els.length; j++) {
      var fs = parseFloat(getComputedStyle(els[j]).fontSize);
      if (!fs || !isFinite(fs)) continue;
      var base = fs / S;
      var target = Math.round(mapSize(base) * 100) / 100;
      plan.push([els[j], target]);
    }
    for (var k = 0; k < plan.length; k++) {
      var el = plan[k][0], t = plan[k][1];
      el.setAttribute('data-pv-fs', String(t));
      el.style.fontSize = 'calc(' + t + 'px * var(--pv-s))';
    }
  }

  /* 새로 그려지는 화면(카드·시트 등)도 같은 규칙으로 */
  var pending = [], rafId = 0;
  function flush() {
    rafId = 0;
    var q = pending; pending = [];
    for (var i = 0; i < q.length; i++) {
      if (q[i] && q[i].isConnected) scaleRoot(q[i]);
    }
  }
  function enqueue(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.hasAttribute('data-pv-fs')) return;
    pending.push(node);
    if (!rafId) rafId = requestAnimationFrame(flush);
  }
  function startScaler() {
    measureTools();
    scaleRoot(document.body);
    if (typeof MutationObserver === 'undefined') return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n.nodeType === 1) enqueue(n);
            else if (n.nodeType === 3 && m.target && m.target.nodeType === 1) enqueue(m.target);
          }
        } else if (m.type === 'characterData' && m.target && m.target.parentElement) {
          enqueue(m.target.parentElement);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ==================================================================
     5. 📱 모바일 키보드 — 레이아웃 뷰포트가 줄어드는 브라우저(삼성 인터넷·일부 WebView)에서
        고정 하단 탭바(.switch)가 포커스된 입력칸을 덮지 않게 잠시 숨기고(body.kb-open),
        blur·키보드 닫힘 시 즉시 되살립니다. visualViewport 높이와 window 높이를 함께 봅니다.
     ================================================================== */
  var kbBaseH = (window.innerHeight || 0);
  var kbField = null;
  var kbWasOn = false;     /* 직전 kbPaint 에서 키보드가 열려 있었나 */
  var kbLastField = null;  /* 이미 가운데로 맞춰 준 입력칸 — 같은 칸이면 다시 끌어당기지 않음 */
  function kbIsField(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag !== 'INPUT') return false;
    var ty = String(el.getAttribute('type') || 'text').toLowerCase();
    return ['text', 'search', 'tel', 'email', 'url', 'number', 'password', 'date', 'time'].indexOf(ty) >= 0;
  }
  function kbShrunk() {
    var h = window.innerHeight || 0;
    var vh = (window.visualViewport && window.visualViewport.height) ? window.visualViewport.height : h;
    var cur = Math.min(h, vh);
    return kbBaseH > 0 && (kbBaseH - cur) > 120;
  }
  function kbPaint() {
    var active = document.activeElement;
    if (window.innerWidth >= 1000) { document.body.classList.remove('kb-open'); return; }
    var on = !!(kbField && (active === kbField || (kbField.contains && kbField.contains(active))) && kbShrunk());
    document.body.classList.toggle('kb-open', on);
    if (!on) { kbWasOn = false; return; }
    /* 🔒 가운데 정렬(scrollIntoView)은 새로 키보드가 열렸거나(!kbWasOn) 다른 입력칸으로 옮겨졌을 때(kbLastField !== kbField)
       딱 1회만. 키보드가 열린 채 손가락으로 화면을 내려 스크롤할 때 다시 끌어당기면 화면이 고정된 것처럼 멈춥니다. */
    if (!kbWasOn || kbLastField !== kbField) {
      var target = kbField;
      kbWasOn = true;
      kbLastField = target;
      setTimeout(function () {
        try {
          if (target && target.scrollIntoView && document.activeElement === target) target.scrollIntoView({ block: 'center' });
        } catch (e) {}
      }, 60);
    }
  }
  document.addEventListener('focusin', function (e) {
    if (!kbIsField(e.target)) return;
    kbField = e.target;
    kbPaint();
  });
  document.addEventListener('focusout', function (e) {
    if (e.target !== kbField) return;
    kbWasOn = false;
    kbLastField = null;
    setTimeout(function () {
      if (!kbIsField(document.activeElement)) kbField = null;
      kbPaint();
      try { measureNav(); } catch (e2) {}
    }, 60);
  });
  window.addEventListener('resize', function () { kbPaint(); }, { passive: true });
  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', kbPaint, { passive: true });
      /* ※ visualViewport 'scroll' 리스너는 두지 않습니다 — 손가락 스크롤마다 kbPaint 가 돌아
         입력칸으로 화면을 되돌리면(2026-12-19 #26184) 키보드가 열린 동안 화면이 고정된 것처럼 움직이지 않습니다. */
    } catch (e) {}
  }
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { kbBaseH = (window.innerHeight || 0); kbPaint(); }, 350);
  });

  /* ==================================================================
     시작
     ================================================================== */
  function boot() {
    /* C안 클린 화이트 톤 — CSS·검증이 같은 기준을 보도록 루트에 표시 */
    html.setAttribute('data-design', 'clean-c');
    /* 하단 탭바를 topbar 바깥(body)으로 옮겨 화면 맨 아래 고정 — 지도 시트·모달 위에 항상 보이게 */
    var sw = $('.switch');
    if (sw && sw.parentElement !== document.body) {
      sw.setAttribute('data-pv-skip', '');
      document.body.appendChild(sw);
    }
    measureNav();
    window.addEventListener('resize', function () { measureTools(); measureNav(); });
    window.addEventListener('load', function () { measureTools(); measureNav(); });

    /* 저장된 큰글씨 설정 */
    var saved = '0';
    try { saved = localStorage.getItem(BIG_KEY) || '0'; } catch (e) {}
    setBig(saved === '1', true);
    if (bigBtn) bigBtn.addEventListener('click', function () { setBig(!isBig(), false); });

    startScaler();

    /* 바깥에서 테스트할 수 있게 */
    window.WBShell = {
      isBig: isBig,
      setBig: setBig,
      mapSize: mapSize,
      toast: toast,
      measureNav: measureNav,
      measureTools: measureTools,
      kbShrunk: kbShrunk,
      kbPaint: kbPaint,
      scaleNow: function () { scaleRoot(document.body); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
