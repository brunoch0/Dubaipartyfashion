# STATUS — 쇼핑몰 기본 기능 점검 (2026-12-10)

제작: Claude Code · 검토: Codex (`growtoday-codex-review` MCP) · 대상: `AUDIT.md`
상태: **REVIEWED (r3 지적 반영, r4 재호출 안 함 — 프로토콜 2회 수정 라운드 도달)**

| 회차 | kind | request_id | input_sha256 | 판정 | 처리 |
|---|---|---|---|---|---|
| r1 | code | 1f4ee6f0d1fc4e0d9e1736d16c42c2df | 197488b2…c4ebb | CHANGES_REQUESTED | 3건 반박: status CHECK 제약(published/draft/soldout), sizes `text[] NOT NULL DEFAULT '{}'` (DB 2026-12-10 확인), 공개 조건 2곳 중복은 취향. 점검표 판정 자체는 보지 않아 r2로 재요청 |
| r2 | research | 48a30648397a4241aec07f072e980e8c | 3b0d87c5…c9ca | CHANGES_REQUESTED | 4건 수용: 확인 기준일 명시, 정렬 불안정 INFERRED 표기, Ziina 식별 불가 단정 → 조건부로 완화 |
| r3 | research | e55f474918b5446ca028c7e7d55cd898 | fa4aac33…9708 | CHANGES_REQUESTED | 1건 수용: #5 "무해" 단정 → "제안, 효과 미검증"으로 수정 |

한계(Codex 측): 제출 텍스트만 검토. 라이브 화면·DB·외부 출처 직접 확인 없음. PASS가 아니며 배포 승인과 무관.
미확인: Ziina 결제창 입력 항목, UAE 환불정책 게시 의무(법률 검토 아님), 실제 기기 비율.

## 다음 행동 (브루노 결정)
- 런칭 전 묶음(모바일 상세·사이즈 선택·결제 안내·sitemap/robots) 진행 여부
- 배송·교환/환불 문구는 파트너가 내용 결정
- 카테고리·slug·장바구니 방식은 파트너 답변 대기

## 반영 (2026-12-10, 커밋 8530760 — 브루노 "진행")
- #3 모바일 상세: 이미지 가로 스와이프 → 375×812에서 상품명 631px, 주문 버튼 913px(1.12화면). 이전 2609/2891px (로컬 실측)
- #4·#6 사이즈 선택 버튼 + 와츠앱 문구에 `Size:`·상품 URL 포함
- #5 바로 결제 아래 "결제 후 와츠앱으로 색상·사이즈 알려주세요" (효과 미검증)
- #16 `/sitemap.xml`(14 URL, hreflang en/ko/ar, 1h 재생성), `/robots.txt`(/admin·/api 제외)
- 미반영: #11 배송·환불 페이지(파트너 내용 필요), #8 카테고리·#15 slug(파트너 답변 대기)
