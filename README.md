# 우리동네반장 · 와부읍 (공개 모바일 웹)

피클 앱 없이 **일반 스마트폰 브라우저(크롬·사파리)** 에서 바로 열리는 우리동네반장 신청 페이지입니다.

- 주소: **https://kkhho9995711-cpu.github.io/woori-banjang/**
- 손님이 분야·시간·동네·만날 위치를 고르고 **반장님 부르기**를 누르면
  `[우리동네반장] 와부읍 10초 심부름 신청서` 구글 폼으로 접수되어 **응답 시트에 한 줄씩 쌓입니다.**
- 접수가 끝나면 화면에 “접수가 완료되었습니다! 담당자가 확인 후 010-7932-5711 번호로 곧 연락드리겠습니다.” 안내가 뜹니다.
- 반장 지원(🛠️ 미션 도전하기 → 지원서)은 **공식 1기 반장 지원 폼**으로 미리 채워서 넘깁니다.

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체(지도 데이터 포함, 약 1.6MB). 외부 라이브러리 없음 |
| `logo.png` | 머리말 로고 |

## 고칠 때

원본은 `mini-apps/woori-banjang/index.html`(피클 앱용 미니앱)이고,
공개 웹용 변환은 작업 공간의 `web/build.py`가 합니다.

```bash
python3 web/build.py                 # web/site/index.html 생성
python3 web/test_web.py <주소> <이름>  # 실제 브라우저로 손님 흐름 검증
cp web/site/index.html web/site/logo.png web/deploy/ && cd web/deploy
git commit -am "update" && git push
```

## 구글 폼 연결점

- 폼: `1ID6UwhU8Ni5ylZkV1Xm8v4qkWFvKu_Fj1YBlbHSo2hI`
- entry: 분야 `2014734399` · 동네 `1537202298` · 만남 `1893963483` · 내용 `1769658572` · 전화 `786099729`
- 폼에 없는 정보(일시·금액·상세 주소·설문 답변·접수번호)는 `부탁하실 내용` 칸에 정리해 함께 보냅니다.

## 사업자 정보

- 우리동네반장 · 와부읍 1기 · 대표 권관호 · 010-7932-5711
- 카카오톡 상담: https://open.kakao.com/o/sGgmT30i
