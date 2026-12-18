/* ==================================================================
   우리동네반장 · 앱 설치 스마트 배너 + 기종별 단계 그림 안내 시트 + 서비스워커 (공개 웹 전용)
   2026-12-18 관호님 지시: "갤럭시용 아이폰용 어플 까는 방법 초보자도 알기쉽게 그림으로 단계별 안내"
   - 안드로이드 크롬: beforeinstallprompt 를 잡아 두었다가 1탭으로 설치 창 호출
   - 아이폰 사파리: 홈 화면에 추가 3단계 그림 안내
   - 카톡·인앱 브라우저: 맨 위에 '다른 브라우저로 열기' 그림 카드 강조
   - 기종 자동 감지: 안드로이드 → 🤖 갤럭시 안내, 아이폰·아이패드 → 🍎 아이폰 안내가 기본(탭으로 바꿔 보기)
   - 피클 미니앱에는 이 파일이 들어가지 않습니다(web/build.py 가 공개 웹에만 주입).
   ================================================================== */
(function () {
  'use strict';

  /* 공개 웹 빌드(window.WBW_OFFLINE=true)에서만 동작 — 다른 곳에 실려도 아무 일도 하지 않습니다 */
  if (!window.WBW_OFFLINE) return;

  var UA = navigator.userAgent || '';
  var isKakao = /KAKAOTALK/i.test(UA);
  /* 카톡 말고도 인스타·페이스북·네이버·라인 등 앱 안 브라우저에서 열면 설치가 막혀요 */
  var isInApp = isKakao || /(FBAN|FBAV|Instagram|Line\/|NAVER\(inapp|DaumApps|Twitter|LinkedInApp|Snapchat|MicroMessenger|TikTok|KAKAOSTORY|; wv\))/i.test(UA);
  var isIOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/i.test(UA) && navigator.maxTouchPoints > 1);
  var device = isIOS ? 'ios' : 'android';
  var isPickle = /Pickle/i.test(UA) || !!window.PickleApp || !!window.pickleNative;
  var standalone = false;
  try {
    standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  } catch (e) {}

  function $(s, r) { return (r || document).querySelector(s); }
  function toast(msg) {
    if (window.WBShell && window.WBShell.toast) window.WBShell.toast(msg);
  }

  var DISMISS_KEY = 'pv.install.dismissed';
  var deferredPrompt = null;
  var banner = $('#pvInstall');
  var guide = $('#pvGuide');
  var prevOverflow = '';
  var guideTab = device;

  /* 배너 문구 결정용 모드 — 카톡만 'kakao'(기존 문구 유지), 나머지는 기종 */
  function installMode() {
    if (isKakao) return 'kakao';
    if (isIOS) return 'ios';
    return 'android';
  }

  function fillBanner() {
    if (!banner) return;
    var mode = installMode();
    var t = $('#pviTitle'), s = $('#pviSub'), g = $('#pvInstallGo');
    var icon = banner.querySelector('.pvi-ico img');
    if (icon) icon.src = 'icons/icon.svg';
    if (mode === 'kakao') {
      if (t) t.textContent = '카톡 안에서는 설치가 안 돼요';
      if (s) s.textContent = '오른쪽 위 ⋮ → 다른 브라우저로 열기 → 다시 눌러 주세요';
      if (g) g.textContent = '다른 브라우저로 여는 법 보기';
    } else if (mode === 'ios') {
      if (t) t.textContent = '우리동네반장 앱으로 쓰기';
      if (s) s.textContent = '홈 화면에 추가하면 링크 없이 1탭에 열려요';
      if (g) g.textContent = '🍎 아이폰 홈 화면에 추가 방법';
    } else {
      if (t) t.textContent = '우리동네반장 앱으로 쓰기';
      if (s) s.textContent = '홈 화면에 설치하면 링크 없이 1탭에 열려요';
      if (g) g.textContent = '📲 바탕화면에 앱 설치';
    }
  }

  function bannerAllowed() {
    if (!banner || standalone || isPickle) return false;
    try { if (localStorage.getItem(DISMISS_KEY) === '1') return false; } catch (e) {}
    return true;
  }
  function showBanner() {
    if (!banner) return;
    fillBanner();
    banner.hidden = !bannerAllowed();
  }
  function hideBanner(remember) {
    if (!banner) return;
    banner.hidden = true;
    if (remember) { try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {} }
  }

  /* 기종 탭 전환 — 갤럭시(#pvAndroid) / 아이폰(#pvIos) 패널 하나만 보여 줍니다 */
  function setGuideTab(kind) {
    kind = kind === 'ios' ? 'ios' : 'android';
    guideTab = kind;
    var tabA = $('#pvTabAndroid'), tabI = $('#pvTabIos');
    var panA = $('#pvAndroid'), panI = $('#pvIos');
    if (tabA) {
      tabA.classList.toggle('on', kind === 'android');
      tabA.setAttribute('aria-selected', kind === 'android' ? 'true' : 'false');
      tabA.tabIndex = kind === 'android' ? 0 : -1;
    }
    if (tabI) {
      tabI.classList.toggle('on', kind === 'ios');
      tabI.setAttribute('aria-selected', kind === 'ios' ? 'true' : 'false');
      tabI.tabIndex = kind === 'ios' ? 0 : -1;
    }
    if (panA) panA.hidden = kind !== 'android';
    if (panI) panI.hidden = kind !== 'ios';
  }

  function openGuide(hiKakao) {
    if (!guide) return;
    var esc = $('#pvKakao');
    if (esc) esc.hidden = !(isInApp || !!hiKakao);
    /* 열 때마다 기종에 맞는 안내를 기본으로: 안드로이드 → 갤럭시, 아이폰·아이패드 → 아이폰 */
    setGuideTab(device);
    guide.hidden = false;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    var sh = guide.querySelector('.pv-sheet');
    if (sh) sh.scrollTop = 0;
  }
  function closeGuide() {
    if (!guide) return;
    guide.hidden = true;
    document.body.style.overflow = prevOverflow || '';
  }

  function installClick() {
    var mode = installMode();
    if (mode === 'android' && deferredPrompt) {
      try {
        deferredPrompt.prompt();
        var p = deferredPrompt.userChoice;
        if (p && p.then) p.then(function (c) {
          if (c && c.outcome === 'accepted') hideBanner(true);
          deferredPrompt = null;
        });
      } catch (e) { openGuide(false); }
      return;
    }
    openGuide(isInApp);
  }

  function bindInstall() {
    if (banner) {
      var go = $('#pvInstallGo');
      if (go) go.addEventListener('click', installClick);
      var x = $('#pvInstallX');
      if (x) x.addEventListener('click', function () {
        hideBanner(true);
        toast('설치 안내를 닫았어요 · 다음에 🔍 큰글씨 옆 🧰 내공구함에서 다시 찾을 수 있어요');
      });
    }
    if (guide) {
      var gc = $('#pvGuideClose'), gok = $('#pvGuideOk');
      if (gc) gc.addEventListener('click', closeGuide);
      if (gok) gok.addEventListener('click', closeGuide);
      guide.addEventListener('click', function (e) { if (e.target === guide) closeGuide(); });
      var tabA = $('#pvTabAndroid'), tabI = $('#pvTabIos');
      if (tabA) tabA.addEventListener('click', function () {
        setGuideTab('android');
        var sh = guide.querySelector('.pv-sheet'); if (sh) sh.scrollTop = 0;
      });
      if (tabI) tabI.addEventListener('click', function () {
        setGuideTab('ios');
        var sh = guide.querySelector('.pv-sheet'); if (sh) sh.scrollTop = 0;
      });
      /* 왼쪽/오른쪽 화살표로도 기종 탭을 바꿀 수 있게 */
      var tabsEl = guide.querySelector('.pv-tabs');
      if (tabsEl) tabsEl.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          setGuideTab(guideTab === 'android' ? 'ios' : 'android');
          var next = $(guideTab === 'android' ? '#pvTabAndroid' : '#pvTabIos');
          if (next) next.focus();
          e.preventDefault();
        }
      });
      setGuideTab(device);
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      showBanner();
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      hideBanner(true);
      toast('홈 화면에 설치했어요');
    });
    showBanner();
  }

  function bindSW() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
      });
    }
  }

  function boot() {
    bindInstall();
    bindSW();
    window.PV = {
      installMode: installMode,
      device: device,
      isInApp: isInApp,
      setGuideTab: setGuideTab,
      openGuide: openGuide,
      closeGuide: closeGuide,
      showBanner: showBanner,
      hideBanner: hideBanner
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
