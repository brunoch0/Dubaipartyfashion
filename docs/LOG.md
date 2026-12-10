# BellinaGrigia — 프로젝트 로그

> 살아있는 문서. 미팅·결정·작업 내역을 시간순으로 기록한다. 최신이 위.
> 스펙 스냅샷은 `docs/archive/`에 날짜별로 보관 (파일 자체는 수정하지 않음).

## 2026-10-13 — 와츠앱 번호 변경

- 파트너 와츠앱 비즈니스 번호 변경: +971 58 553 8119 — 설정 슬롯·히어로 CTA·랜딩/푸터 링크·코드 폴백 일괄 교체 (이후 변경은 어드민 → 사이트 문구 → 설정에서 셀프 가능)

## 2026-10-09 — 사이트 단순화: Lookbook + Shop 체제

- 메뉴를 **Lookbook · Shop** 둘로 축소 (About은 푸터, Journal/Events 숨김 — 라우트 유지)
- 랜딩 간소화: 히어로 → 소개 → 샵 미리보기 → 룩북 (아티클·SNS피드·대기명단 섹션 제거)
- **샵 구축 (결제 없는 와츠앱 주문형)**: products/product_images 테이블 + /shop 그리드 + 상세(갤러리·AED 가격·사이즈·마크다운 상세·"Order via WhatsApp" 버튼에 상품명 자동 포함). 어드민 "상품" 메뉴로 파트너 셀프 등록 가능 (이미지 매니저 포함)
- 상품별 **결제 링크 필드** (Ziina 등 링크 붙여넣으면 "Pay Now" 버튼 자동 표시) — API 연동 없이 결제 수용 가능한 구조
- 와츠앱 번호는 어드민 → 사이트 문구 → 설정에서 변경 가능 (settings 슬롯)
- 샘플 상품 1개 시드: Cocoa Satin Slip (AI 스튜디오컷 3장, AED 420)

## 2026-10-09 — 도메인 확인: bellinagrigia.com (GoDaddy)

- 파트너가 GoDaddy 구매 화면 영상으로 전달 — 도메인 **bellinagrigia.com** 확정
- Vercel 프로젝트에 apex + www(308→apex) 추가 완료. GoDaddy DNS 입력만 남음 (misconfigured 상태 정상)
- 파트너에게 GoDaddy Delegate Access(제품 및 도메인 권한, chohj0228@gmail.com) 초대 안내 발송
- 입력할 레코드: A @ 76.76.21.21 / CNAME www cname.vercel-dns.com
- 와츠앱 연결 완료 (10-09): +971 52 797 4613 — 히어로 CTA "Order via WhatsApp" + 랜딩/푸터 링크, 프로덕션 반영 확인
- GoDaddy 위임 수락 완료 (10-09) — DNS 수정 진행: A @ (원본 "Parked") → 76.76.21.21, CNAME www (원본 "bellinagrigia.com.") → cname.vercel-dns.com. NS/SOA/_domainconnect/_dmarc 유지
- **bellinagrigia.com 오픈 완료 (10-09)**: DNS 전파·SSL·www 리다이렉트·언어 리다이렉트 전부 검증. metadataBase 새 도메인으로 설정
- 남은 대기: 사업자 정보(법적 페이지). GoDaddy 위임 세션 Exit 권장

## 2026-09-16 — 3회차(대면): AI 인수인계 시작 / 개인사업자 등록

- 파트너와 대면 미팅: Claude 사용법 교육 시작, 인수인계 문서(docs/인수인계_민유선님.md) 전달
- 사진 1장 → AI 스튜디오 컷 워크플로우 시연: 상세페이지 샘플 + 인스타 캠페인 샘플 + 모델 교체 12컷 세트 (docs/samples/)
- 인수인계 4단계 로드맵 합의 방향: ①Claude+어드민 ②SEO 글쓰기 루틴 ③Higgsfield 이미지 ④독립 운영
- **파트너 개인사업자 등록 완료** — 도메인/결제(PG)/정산을 사업자 명의로 진행 가능해짐. 다음: 사업자 정보 확인 → 사이트 푸터 표기, 도메인 구매(사업자/파트너 명의)
- 파트너 도메인 구매 완료 — 이름/구매처 전달 대기, 연결은 Bruno
- **판매 전략 단순화 (중요 결정)**: 첫 드롭은 홈페이지 결제 없이 인스타→와츠앱 DM 직접판매. 결제/PG/주문관리 전부 보류 (와츠앱 월 30건+ 반복 시 재검토). 홈페이지 = SEO 아티클 + 브랜드 스토리 아카이브 — docs/로드맵_첫드롭.md v2
- Events 페이지 숨김: 메뉴에서 제거 + 시드 이벤트 draft 전환 (런칭 파티 때 복구 — Header.tsx 주석 한 줄 + 이벤트 공개)
- **쇼케이스 모드 확정 (투트랙)**: 판매 = 인스타→와츠앱 / 홈페이지 = 구경(About·Journal·Lookbook + 대기명단)으로 데이터 축적. Shop 메뉴·사전예약 섹션도 숨김 (복구: Header.tsx 주석 해제 + 어드민에서 사전예약 상태 변경)

---

## 2026-07-23 — 어드민 보강: 셀프 가입 + 변경 기록(audit log)

- 로그인 페이지에 회원가입 탭 — admin_emails 화이트리스트 이메일은 DB 트리거로 자동 승인(인증 메일 불필요), 그 외는 가입해도 권한 없음
- /admin/account 비밀번호 변경 페이지
- **감사 로그**: 모든 콘텐츠 테이블 insert/update/delete를 트리거로 자동 기록(누가/언제/변경 전후) → /admin/audit 뷰어(변경 필드 요약 + before/after 펼침). 제출 데이터는 관리자의 수정/삭제만 기록
- 파트너 온보딩 안내문 작성 완료. 파트너 이메일(tinamin0530@gmail.com) admin_emails 등록 완료 — 가입 대기

## 2026-07-23 — 어드민 구축 (/admin)

- 인증: Supabase Auth 이메일 로그인 + `admin_emails` 화이트리스트 (가입해도 화이트리스트 밖이면 권한 없음). RLS `is_admin()` 함수로 콘텐츠 전 테이블 CRUD 허용
- 관리 화면: 대시보드(대기명단/RSVP 수, 최근 7일 방문 이벤트) · 사이트 문구(히어로/소개/About) · 아티클 · 이벤트 · 룩북(+이미지 정렬/캡션) · SNS 링크/피드 · 사전예약 · 대기명단/RSVP 조회+CSV
- 다국어 입력: ko/en/ar 탭 폼, 이미지 업로드는 Supabase Storage `media` 버킷(공개 읽기, 어드민만 쓰기)
- 구조: 설정 기반 제네릭 CRUD (`lib/admin/resources.ts`에 필드 추가만 하면 새 리소스 관리 가능)
- 계정: 화이트리스트 이메일은 /admin/login 회원가입 탭에서 셀프 가입 (후속 보강으로 대체됨)

## 2026-07-23 — 브랜드 시스템 사이트 적용

- 표기 통일: 코드·메타데이터·DB 콘텐츠 전체 "Bellinagrigia" (B만 대문자)
- 기본 OG 공유 이미지 추가 (`/brand/og.png` — 로크업 + 웜 페이퍼 배경) + og:site_name/트위터 카드
- 로고(푸터·파비콘), 스크립트 폰트, 필름톤은 기적용 상태 유지

## 2026-07-23 — 브랜드 시스템 완성 (Claude Design)

- Claude Design "BellinaGrigia Design System" 프로젝트를 완전한 브랜드 킷으로 확장 (14개 파일):
  - Foundations 6: Brand(정의·씬 브랜드 포지셔닝·보이스&톤), Colors, Typography, Logo(재제작본 + 사용 규칙), Imagery(필름톤 공식), Spacing/Layout(+RTL)
  - Components 5: Buttons, Forms, Cards, Hero, Navigation
  - Templates 1: Instagram 피드(1:1)/스토리(9:16) 프레임 — 공동 포스팅용
  - tokens.css 요약 (단일 소스는 web/app/globals.css)
- 소스는 리포 design-system/ — 수정 시 DesignSync로 재푸시

## 2026-07-23 — 로고 재제작 / 영어 기본 정책

- 파트너 제공 로고 목업(JPEG, 종이질감)을 기반으로 클린 버전 재제작 (Higgsfield nano_banana_pro + 배경 제거 + 화이트 키잉):
  - `logo-full.png` 투명 로크업(B + Bellinagrigia + Est. 2016), `logo-mark.png` B 모노그램
  - 적용: 푸터 로고 이미지, 파비콘(`web/app/icon.png`) — 벡터(SVG) 원본은 여전히 파트너 요청 항목
- 언어 정책: **영어 기본** — 첫 방문은 브라우저 언어 무관 `/en`, 토글 선택(쿠키)만 예외. 한국어 숨김은 `VISIBLE_LOCALES`에서 'ko' 제거 한 줄이면 됨 (파트너 요청 시)

## 2026-07-21 — 2회차 미팅 반영 / 브랜드 시스템 착수

**미팅 내용** ([Notion 2회차](https://app.notion.com/p/3a43ca2e0c29809e9176ee081cc3fce2)):
- 현황: 샘플 업체 선정 진행 중 (최소 수량 50개)
- 개발(브루노): 브랜드 시스템 구축, 관리자 기능, 도메인 구매
- 운영: Journal 게시글 SEO 관점으로 채우기
- 콘텐츠: 메이킹 필름 축적, 인스타 개인+브랜드 공동 포스팅
- 비즈니스: 플랫폼 입점으로 노하우 습득

**결정/작업:**
- 예전 스펙 문서 → `docs/archive/` 날짜별 스냅샷으로 전환, 본 로그를 단일 기록으로 운영
- 브랜드 시스템을 Claude Design 프로젝트로 구축 (사이트 디자인 토큰 기반, 소스는 `design-system/`)
- B2C 회원가입은 쇼핑몰 단계로 보류 확정. 어드민(관리자)이 개발 1순위

## 2026-07-08 — 1차 스펙 → 빌드 → 배포

- 1차 미팅 산출물(기능명세서/유저플로우/와이어프레임) 기반 사이트 구축
  - 스택: Next.js 16 (App Router) + Tailwind v4 + Supabase(`yrlcysaguyjrmgpqzckd`) + Vercel
  - 페이지: 랜딩 / About / Journal / Lookbook / Events(+RSVP) / Shop(Coming Soon)
  - ko·en·ar 3개 언어 + 아랍어 RTL, 콘텐츠 전부 Supabase 데이터 기반(하드코딩 0)
  - 디자인 토큰: `web/app/globals.css` `:root` 변수 — 브랜드 확정 시 값만 교체
  - 폼: 대기명단·RSVP (허니팟/중복 처리/rate limit), 자체 분석 이벤트(`analytics_events`)
- 히어로: Higgsfield 생성 흑백 필름톤 슬로우모션 파티 영상 (`web/public/hero/`, 재생 불가 환경 포스터 폴백)
- 배포: https://dubaipartyfashion.vercel.app (Vercel rootDirectory=`web`, GitHub 연동 — main 푸시 시 자동 배포)
- 시드 콘텐츠는 전부 placeholder (실 콘텐츠 교체 필요)

## 백로그 (다음 작업 후보)

- [x] 관리자(어드민): 완료 (2026-07-23, 감사 로그 포함)
- [ ] 브랜드 톤 확정: 벤치마킹 자료 수령 → 디자인 토큰 값 교체
- [ ] 도메인: 후보 검토 → 구매(파트너/브루노) → Vercel 연결
- [ ] Journal 실제 아티클 (SEO 키워드 기반, 3개 언어)
- [ ] 샘플 50개 확정 시: 사전예약 섹션 → 목표 수량 게이지로 업그레이드
- [ ] 인수인계 준비: 어드민 사용 가이드 + Claude로 사이트 관리하는 법 문서

- 2026-11-18 [검수/플랫폼결정]: 파트너 제시용 제안서 작성 — 구축 가치(AED 40-60k) + A(네이티브 유지) vs B(Shopify 재구축) 비교, B 추천. docs/제안서_플랫폼결정.html
- 2026-12-04 [검수/런칭전]: 전체 검수 — 자동점검(audit·빌드·advisors·RLS·anon프로브·헤더) + 로컬 코드리뷰 + Codex r5-r7 + 사용성(3개 언어·모바일·RTL). 수정: 관리자 캡션 blur 저장·업로드 축소·보안헤더 4종·커밍순 제거·ko about 링크·404 페이지·관리자 오류 알림. docs/reviews/20261204-prelaunch-review/STATUS.md #done (상품 draft 상태 = 파트너가 등록 작업 중, 의도 확인됨 12-04)
- 2026-12-10: 쇼핑몰 기본 기능 점검 23항목 + Codex 교차검증 r1–r3 (docs/reviews/20261210-shop-basics-audit/). 런칭 전 권장 🔴 4건 #decision
- 2026-12-10: 런칭 전 묶음 반영 (8530760) — 모바일 상세 이미지 가로 넘기기(주문 버튼 3.6→1.1화면), 사이즈 선택→와츠앱 문구(사이즈+상품링크), 바로결제 후 와츠앱 안내, sitemap/robots. 남은 것: 배송·환불 페이지, 카테고리, slug — 파트너 답변 대기
- 2026-12-10: 파트너 답변 반영 (5eb9471) — 카테고리 메뉴(슬립 드레스·로브·랩 스커트, `web/lib/catalog.ts`), 상품 주소 8개 정리 + 옛 주소 308 리다이렉트, 관리자 slug 자동정리, 배송·교환 페이지(/shipping) + 푸터 링크, Jet Black 사이즈 S·M·L. DB: products.category 추가.
- 2026-12-10: 주문방식 ②(사이트 카드결제 완결) 선택됨 — 현재 Ziina 링크는 가격별 2개라 상품·사이즈 식별 불가. Ziina API(payment_intent + webhook) 기반 결제 구축 여부 Bruno 결정 대기 #decision
