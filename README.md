# 우리동네반장 · 와부읍 (공개 모바일 웹)

피클 앱 없이 **일반 스마트폰 브라우저(크롬·사파리)** 에서 바로 열리는 우리동네반장 신청 페이지입니다.

- 주소: **https://kkhho9995711-cpu.github.io/woori-banjang/**
- 🏆 **마스터 반장** 탭에 1호 마스터 **한빛철물마트**(전기·수도·도어·기타 집수리, 정찰가 3만/5만, 15초 소개 영상)가 맨 위에 올라 있습니다.
  맨 위 **입점 등급별 노출 차이**를 펼치면 기본형·추천형·프리미엄형이 어떻게 다른지 한눈에 보입니다.
  (오픈 전 잠금 중이라 전화 문의는 잠금 안내만 뜹니다 — 정식 오픈 후 연결)
- 손님이 분야·시간·동네·만날 위치를 고르고 **반장님 부르기**를 누르면
  `[우리동네반장] 와부읍 10초 심부름 신청서` 구글 폼으로 접수되어 **응답 시트에 한 줄씩 쌓입니다.**
- 🏆 **1호 마스터 홍보 랜딩** `master-guide.html` — 4컷 만화 + CSS 모션(명함→카드 뒤집기·정찰가 순차 점등),
  한빛 4분야 28품목(문고리 포함)·정찰가 4줄·네이버 지도 QR, 가게 전화 `031-577-0472`
  (누르면 **"'우리동네반장 보고 연락드렸어요'라고 말씀해 주세요"** 안내 모달 → `tel:031-577-0472`),
  다른 마스터 입점 문의 `010-7932-5711`(전화·문자). 그림은 `guide/` 폴더. 빌드는 `python3 web/build_master_guide.py`.
- 접수가 끝나면 화면에 “접수가 완료되었습니다! 담당자가 확인 후 010-7932-5711 번호로 곧 연락드리겠습니다.” 안내가 뜹니다.
- 반장 지원(🛠️ 미션 도전하기 → 지원서)은 **공식 1기 반장 지원 폼**으로 미리 채워서 넘깁니다.

## 광고·전단에 넣는 주소

| 쓰는 곳 | 주소 | 열리는 화면 |
| --- | --- | --- |
| 청소 광고 | `/?cat=clean` | 🧹 집안일·청소 **신청 화면 바로** |
| 6,000원 광고 | `/?cat=micro` | ⚡ 10분 미만 초간단 |
| 인스타 프로필·전단 1장 | `/hub.html` (또는 `/?hub=1`) | 분야 10개 + ⚡6,000원 초간단 바로 신청 + 🤖 AI 도우미(분야·요금 안내) 허브 (전화·카톡 버튼 없음) |
| 분야 11종 | `?cat=micro·clean·cook·errand·hobby·pet·study·phone·repair·farm·etc` | 각 분야 신청 화면 |
| 해시 형태도 가능 | `/#cat=clean` | 위와 같음 |
| 10편 영상 (기본) | `/videos.html` | 🎬 **10편 애니메이션 전체** (고객용 1~5편 + 반장용 6~10편) + 영상 아래 '이 일 바로 맡기기'·'반장 지원하기' |
| 고객 배포용 | `/videos.html?tab=customer` | 🏠 고객용 1~5편만 모아 열림 |
| 반장 모집용 | `/videos.html?tab=leader` | 🪪 반장용 6~10편만 모아 열림 (주 버튼 = 반장 지원하기) |
| 특정 편 바로 | `/videos.html?ep=2` (~10) | 그 편을 켜 두고 열림 (분야 버튼도 그 분야로) |
| 반장 지원 바로 | `/?go=leader` (또는 `/#leader`) | 반장 등록 신청서 화면 |

- `hobby`는 앱 내부 키 `care`(취미생활)로 자동 매핑됩니다(기존 저장 데이터 그대로).
- 각 화면에 **🔗 링크 복사** 버튼이 있어 손님·반장이 카톡으로 그 분야 링크를 그대로 보낼 수 있습니다.
- 전용 도메인을 Cloudflare Pages에 붙이면 `_redirects` 덕분에 **`/clean`, `/qr/clean`** 같은 짧은 주소가
  같은 화면으로 302 연결됩니다(QR을 다시 인쇄하지 않고 목적지를 바꿀 수 있음).

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체(지도 데이터 포함, 약 1.7MB). 외부 라이브러리 없음 |
| `hub.html` | 1페이지 진입 허브 — 신뢰 1줄 + ⚡6,000원 바로 신청 + 🤖 AI 도우미(말로 적으면 분야·요금 안내 → 기본 신청 화면) + 🎬 10편 영상 입구 + 분야 10개 카드 + 분야별 링크 복사. 문의는 화면 안 고객센터 한 줄 |
| `videos.html` | 🎬 10편 애니메이션 시청 + 바로 신청 페이지. 필터(전체 10편 / 🏠 고객용 / 1~10편 연속 재생) · 영상 아래 '이 일 바로 맡기기'(?cat=) + '반장 지원하기'(?go=leader) · 링크 복사 · ?ep=1~10 딥링크 · 카톡 미리보기(og:*) |
| `master-guide.html` | 🏆 1호 마스터 한빛철물마트 만화형 홍보 랜딩 — 4컷 만화·CSS/SVG 모션·정찰가·네이버 지도 QR·'우리동네반장 보고 연락드렸어요' 전화 안내 모달·입점 문의 010-7932-5711 |
| `guide/*` | master-guide.html 의 만화 4컷(`p1~p4`), 분야 아이콘 4개, 매장 사진(`store`), 예약 화면(`booking`), 네이버 지도 QR, 공유 썸네일(`og-master-guide.png`) |
| `videos/ep01~ep10.mp4` | 애니메이션 10편 (1080×1920 · 15초 · 한 편 8~11MB, 합 89.5MB — GitHub 100MB 제한 안쪽) |
| `videos/ep01~ep10.jpg` | 각 편 첫 장면 포스터 (540px 폭, 합 0.5MB) |
| `logo.png` | 머리말 로고 |
| `og-image.png` | 카톡·문자 링크 미리보기 썸네일 1200×630 |
| `icon-192.png` · `icon-512.png` | 홈 화면(PWA) 아이콘 |
| `manifest.webmanifest` | PWA 설정(이름·아이콘·바로가기) |
| `_redirects` | Cloudflare Pages용 카테고리 직통·QR 리다이렉트(11+11+허브) |

## 고칠 때

원본은 `mini-apps/woori-banjang/index.html`(피클 앱용 미니앱)이고,
공개 웹용 변환은 작업 공간의 `web/build.py`가 합니다.

```bash
python3 web/make_assets.py           # og-image·아이콘 다시 만들 때만
python3 web/sync_videos.py           # 애니 10편을 videos/ep01~ep10.mp4·jpg 로 맞출 때
python3 web/build.py                 # web/site/* 생성 (허브·영상·manifest·_redirects 포함)
python3 web/test_form_map.py         # 구글 폼 선택지 대조 (배포 전 필수)
python3 web/test_entry.py <주소> <이름>   # ?cat= 직통·허브·링크 복사 검증
python3 web/test_videos.py <주소>        # 영상 10편·?ep=·필터·맡기기/지원 버튼 검증 (390·360)
python3 web/test_web.py <주소> <이름>     # 손님 흐름 전체 검증 (TEST_MOCK=1 이면 실제 전송 안 함)
bash web/deploy.sh                   # 사이트 폴더 전체를 GitHub Pages로 배포
```

### 영상처럼 큰 파일을 새로 올릴 때 (중요)

영상 10편(합 89.5MB)을 한 커밋으로 밀면 이 작업장의 git 경로가 **HTTP 413(Request body too large)** 로 막습니다
(2026-12-15 실측). 그때는 아래처럼 **두 편씩 나눠 커밋·푸시**하면 그대로 올라갑니다.

```bash
cd web/deploy
git add index.html hub.html videos.html logo.png og-image.png icon-192.png icon-512.png manifest.webmanifest _redirects
git commit -m "화면 갱신" && git push origin main
for pair in "01 02" "03 04" "05 06" "07 08" "09 10"; do
  a=${pair% *}; b=${pair#* }
  git add videos/ep${a}.mp4 videos/ep${a}.jpg videos/ep${b}.mp4 videos/ep${b}.jpg
  git commit -m "영상 ${a}~${b}편" && git push origin main
done
```

## 구글 폼 연결점

- 폼: `1ID6UwhU8Ni5ylZkV1Xm8v4qkWFvKu_Fj1YBlbHSo2hI`
- entry: 분야 `2014734399` · 동네 `1537202298` · 만남 `1893963483` · 내용 `1769658572` · 전화 `786099729` · 개인정보·국외이전 동의 `1945998532`
- 폼에 없는 정보(일시·금액·상세 주소·설문 답변·접수번호)는 `부탁하실 내용` 칸에 정리해 함께 보냅니다.
- 반장 지원 폼 entry: 성함 `675610301` · 연락처 `1418121243` · 지역 `2000781082` · 성별 `1152757913` · 주특기 `1968421868` · 장비 `1940802076`

## 사업자 정보

- 우리동네반장 · 와부읍 1기 · 대표 권관호 · 010-7932-5711
- 카카오톡 상담: https://open.kakao.com/o/sGgmT30i
