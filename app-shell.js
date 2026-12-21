/* ==================================================================
   우리동네반장 · 어플형 앱 껍데기 스크립트 (피클 미니앱 + 공개 웹 공용)
   1) 노안 배려 큰 글씨 — 기본 모드 + 🔍 큰글씨 토글(특대 1.2배), localStorage wb.bigfont 유지
   2) 하단 고정 탭바(.switch)를 body 로 옮겨 화면 맨 아래 고정 + 높이 실측(--pv-nav-live)
   3) 헤더 도구 단추 개수에 맞춰 한 줄 폭 보정(data-tools)
   4) 2026-12-20 C안 '선명한 흰 바탕' 톤 표시(data-design="clean-c")
   5) 2026-12-21 좌우 스와이프 — 화면을 손가락으로 밀어 미션주기 ↔ 지도 ↔ 반장 ↔ 마스터 탭 전환(html[data-wb-swipe="1"])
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
     6. 📱 모바일 키보드 — 레이아웃 뷰포트가 줄어드는 브라우저(삼성 인터넷·일부 WebView)에서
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
     5. 👉 좌우 스와이프 탭 전환 (2026-12-21 관호님 요청 — "좌측우측으로 자연스럽게 넘기게")
     ------------------------------------------------------------------
     순서: 미션주기(customer) ↔ 지도(my) ↔ 반장(leader) ↔ 마스터(masters) · 운영(admin)은 제외
     · 하단 탭 단추(.switch button[data-mode])를 programmatic click → 기존 setMode 경로(탭 표시·
       aria-selected·panel hidden·wb.mode·지도 재그리기·스크롤 맨 위)를 그대로 탑니다.
     · 손가락을 따라 현재 화면을 translateX 로 움직이고, 화면 폭의 22% 이상(또는 빠른 플릭)을
       넘으면 다음/이전 탭으로 스냅, 못 넘으면 180~260ms ease-out 으로 제자리 복귀.
       prefers-reduced-motion 이면 애니메이션 없이 즉시 전환합니다.
     · 무시(시작한 터치): 지도(#zmapCanvas·.zmap·.socar-stage·.wbm·canvas), 가로 스크롤 줄
       (overflow-x:auto/scroll 조상), input/textarea/select/button/a/label, 시트 끌기 손잡이
       (touch-action:none · #wbSheetGrip · #wbSheetHead), 모달(.sheet-wrap 등), [data-pv-skip],
       멀티터치(핀치), 세로 스크롤(|dx| ≤ |dy|×1.2 — 인식 전에는 passive 리스너로만 듣고
       preventDefault 하지 않음), 스와이프 도중 스크롤 위치가 바뀌는 경우, 넓은 화면(≥1000px).
     · 첫/마지막 탭에서 더 밀면 저항(0.28배)만 받고 튕겨 돌아옵니다(순환 없음).
     ================================================================== */
  (function initTabSwipe() {
    var ORDER = ['customer', 'my', 'leader', 'masters'];
    var THRESH_RATIO = 0.22;   /* 화면 폭의 22% 이상 밀면 다음/이전 탭으로 스냅 */
    var FLICK_V = 0.45;        /* 빠른 플릭: 0.45px/ms 이상 & 32px 이상 이동 */
    var FLICK_MIN = 32;
    var LOCK_DX = 12;          /* 가로 제스처로 인식하는 최소 이동 px */
    var RATIO = 1.2;           /* |dx| > |dy| × 1.2 일 때만 가로 스와이프 */
    var EDGE_K = 0.28;         /* 첫/마지막 탭에서 더 밀 때의 저항 */
    var ANIM = 210;            /* 스냅 애니메이션 ms (180~260) */
    var EASE = 'cubic-bezier(.22,.75,.24,1)';
    var SKIP_SEL = 'input,textarea,select,option,button,a,label,summary,[contenteditable="true"]';
    var MAP_SEL = '#zmapCanvas,.zmap-canvas,.zmap,.socar-stage,.wbm,#fsMap,.leaflet-container,canvas';
    var SHEET_DRAG_SEL = '#wbSheetGrip,.wb-sheet-grip,#wbSheetHead,.wb-sheet-head';
    var MODAL_SEL = '.sheet-wrap,.notice-wrap,.pinpick,.shotzoom,.wbm-fs,.wb-map-full';

    var CAN_X = (function () {
      try { return !!(window.CSS && CSS.supports && CSS.supports('translate', '1px 0')); } catch (e) { return false; }
    })();
    var g = null;        /* 진행 중인 터치 제스처 */
    var pending = null;  /* 스냅 애니메이션 예약 { t1, els } */

    try { html.setAttribute('data-wb-swipe', '1'); } catch (e) {}

    function reduced() {
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function wide() { return (window.innerWidth || 0) >= 1000; }
    function tabBtn(mode) { return document.querySelector('.switch button[data-mode="' + mode + '"]'); }
    function curMode() {
      var b = document.querySelector('.switch button[data-mode].on');
      return b ? b.getAttribute('data-mode') : null;
    }
    function neighbor(idx, dir) {
      var n = idx + dir;
      return (n >= 0 && n < ORDER.length) ? ORDER[n] : null;
    }
    function scrollBoxOf(el) {
      for (var p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        var cs = getComputedStyle(p);
        if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight + 4) return p;
      }
      return null;
    }

    /* 이 영역에서 시작한 터치는 스와이프로 쓰지 않습니다 */
    function ignoreTarget(t) {
      if (!t || t.nodeType !== 1 || !t.closest) return true;
      if (t.closest(SKIP_SEL)) return true;
      if (t.closest('[data-pv-skip]')) return true;
      if (t.closest(MAP_SEL)) return true;
      if (t.closest(SHEET_DRAG_SEL)) return true;
      if (t.closest(MODAL_SEL)) return true;
      var el = t;
      while (el && el !== document.body && el !== document.documentElement) {
        var cs = getComputedStyle(el);
        if (cs.touchAction === 'none') return true;                 /* 끌기 손잡이 등 */
        if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 4) return true; /* 가로 스트립 */
        el = el.parentElement;
      }
      return false;
    }

    /* 스와이프로 움직일 화면 조각 — 지도 탭은 지도 판(.socar-stage)과 바텀시트(#wbSheet)가 따로 떠 있어 각각 */
    function surfacesFor(mode) {
      var out = [];
      if (!mode) return out;
      if (mode === 'my') {
        var stage = document.querySelector('#panel-my .socar-stage');
        var sheet = document.getElementById('wbSheet');
        if (stage) out.push(stage);
        if (sheet) out.push(sheet);
      } else {
        var p = document.getElementById('panel-' + mode);
        if (p) out.push(p);
      }
      return out;
    }

    /* transform 이 아닌 translate 속성만 씁니다 — 지도 탭의 fixed 바텀시트(transform 으로 위치를 잡음)와 겹치지 않게 */
    function setX(els, x, animate) {
      if (!CAN_X) return;
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el) continue;
        el.style.translate = x ? (Math.round(x * 10) / 10) + 'px 0' : '';
        el.style.transition = animate ? ('translate ' + ANIM + 'ms ' + EASE) : 'none';
      }
    }
    function clearX(els) {
      if (!els) return;
      for (var i = 0; i < els.length; i++) {
        if (!els[i]) continue;
        els[i].style.translate = '';
        els[i].style.transition = '';
      }
    }
    function settleNow() {
      if (pending) {
        clearTimeout(pending.t1);
        clearX(pending.els);
        pending = null;
      }
      if (g && g.els) clearX(g.els);
    }
    function scheduleClear(els) {
      var st = { t1: 0, els: els };
      if (pending) { clearTimeout(pending.t1); clearX(pending.els); }
      pending = st;
      st.t1 = setTimeout(function () {
        if (pending !== st) return;
        pending = null;
        clearX(els);
      }, ANIM + 40);
    }

    function detach() {
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onCancel);
    }
    function cancelGesture() {
      if (!g) return;
      var gg = g; g = null; detach();
      if (gg.locked && gg.els) {
        if (reduced()) clearX(gg.els);
        else { setX(gg.els, 0, true); scheduleClear(gg.els); }
      }
    }

    function btnGo(gg, tgt) {
      var btn = tabBtn(tgt);
      if (!btn) return false;
      /* 새 탭은 맨 위에서 시작 — setMode 의 smooth 스크롤이 빈 왕복을 하지 않게 먼저 올려 둡니다 */
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
      btn.click();          /* 기존 setMode 경로를 그대로 탐 */
      return true;
    }

    function onStart(e) {
      if (g) return;
      if (!e.touches || e.touches.length !== 1) return;
      if (wide()) return;
      var mode = curMode();
      if (!mode || ORDER.indexOf(mode) < 0) return;     /* 운영(admin) 등은 제외 */
      if (ignoreTarget(e.target)) return;
      if (pending) settleNow();
      var t = e.touches[0];
      var sb = scrollBoxOf(e.target);
      g = {
        x0: t.clientX, y0: t.clientY, t0: Date.now(),
        dx: 0, dy: 0, mode: mode, idx: ORDER.indexOf(mode),
        w: window.innerWidth || document.documentElement.clientWidth || 390,
        locked: false, els: null,
        sy: window.pageYOffset || document.documentElement.scrollTop || 0,
        sb: sb, sbTop: sb ? sb.scrollTop : 0
      };
      /* 인식 전에는 passive 로만 — 가로로 확정된 뒤에만 move 에서 preventDefault */
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onEnd, { passive: true });
      document.addEventListener('touchcancel', onCancel, { passive: true });
    }

    function onMove(e) {
      if (!g) return;
      if (!e.touches || e.touches.length !== 1) { cancelGesture(); return; }   /* 두 손가락(핀치) */
      var t = e.touches[0];
      var dx = t.clientX - g.x0, dy = t.clientY - g.y0;
      /* 스와이프 도중 스크롤 위치가 바뀌면(세로 스크롤·시트 내부 스크롤) 취소 */
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (Math.abs(sy - g.sy) > 2 || (g.sb && Math.abs(g.sb.scrollTop - g.sbTop) > 2)) { cancelGesture(); return; }
      if (!g.locked) {
        var adx = Math.abs(dx), ady = Math.abs(dy);
        if (adx < LOCK_DX && ady < LOCK_DX) return;           /* 아직 방향 미정 */
        if (!(adx > ady * RATIO && adx > LOCK_DX)) { g = null; detach(); return; }   /* 세로 스크롤 — 아무것도 안 함 */
        g.locked = true;
        g.els = surfacesFor(g.mode);
        if (!g.els.length) { g = null; detach(); return; }
      }
      if (e.cancelable) e.preventDefault();
      g.dx = dx; g.dy = dy;
      var dir = dx < 0 ? 1 : -1;
      var tgt = neighbor(g.idx, dir);
      var x;
      if (tgt === null) x = dx * EDGE_K;                       /* 첫/마지막 탭 — 저항만 */
      else x = Math.max(-g.w, Math.min(g.w, dx));
      setX(g.els, x, false);
    }

    function onEnd(e) {
      if (!g) return;
      var gg = g; g = null; detach();
      if (!gg.locked) return;
      var t = (e.changedTouches && e.changedTouches[0]) || null;
      var dx = t ? (t.clientX - gg.x0) : gg.dx;
      var dt = Math.max(1, Date.now() - gg.t0);
      var dist = Math.abs(dx), v = dist / dt;
      var dir = dx < 0 ? 1 : -1;
      var tgt = neighbor(gg.idx, dir);
      var passed = (dist >= gg.w * THRESH_RATIO) || (v >= FLICK_V && dist >= FLICK_MIN);
      var rm = reduced();
      if (tgt === null || !passed) {
        if (rm || !CAN_X) clearX(gg.els);
        else { setX(gg.els, 0, true); scheduleClear(gg.els); }
        return;
      }
      if (rm || !CAN_X) { clearX(gg.els); btnGo(gg, tgt); return; }
      if (pending) settleNow();
      /* 1) 지금 화면을 민 쪽으로 끝까지 밀어 내고 → 2) 탭을 바꾼 뒤 새 화면을 반대쪽에서 들여옵니다 */
      setX(gg.els, -dir * gg.w, true);
      var st = { t1: 0, els: gg.els };
      pending = st;
      st.t1 = setTimeout(function () {
        if (pending !== st) return;
        pending = null;
        if (curMode() !== gg.mode) { clearX(gg.els); return; }   /* 그 사이 다른 탭을 눌렀으면 양보 */
        clearX(gg.els);
        if (!btnGo(gg, tgt)) return;
        var els2 = surfacesFor(tgt);
        if (!els2.length) return;
        for (var i = 0; i < els2.length; i++) {
          els2[i].style.transition = 'none';
          els2[i].style.translate = (dir * gg.w) + 'px 0';
        }
        void els2[0].getBoundingClientRect();                    /* 시작 위치를 먼저 반영 */
        setX(els2, 0, true);
        scheduleClear(els2);
      }, ANIM + 10);
    }

    function onCancel() { cancelGesture(); }

    document.addEventListener('touchstart', onStart, { capture: true, passive: true });
    /* 스냅 애니메이션 중에 하단 탭을 직접 누르면 그쪽으로 양보 */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.switch button[data-mode]') : null;
      if (b && pending) settleNow();
    }, true);
  })();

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
      scaleNow: function () { scaleRoot(document.body); },
      swipeReady: function () { return html.getAttribute('data-wb-swipe') === '1'; }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
