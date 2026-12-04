# 런칭 전 전체 검수 (2026-12-04)

상태: REVIEWED (Codex r5–r7 — 실질 지적 해소, 잔여 2건은 의견 차이로 브루노 판단 대기)
대상: 커밋 49a3f14(r4 PASS) 이후 → a59f4dd

## 자동 점검 (Claude 직접 실행 — VERIFIED)
- npm audit: cross-spawn critical 1건(eslint 전용 devDep) → `npm audit fix`로 0건
- 프로덕션 빌드: 통과
- 번들 시크릿 스캔(.next/static): service_role·sk_live 등 없음
- Supabase advisors(security): WARN 2 — ① `is_admin()` authenticated 실행 가능(RLS 헬퍼라 의도됨, 수용) ② Leaked password protection OFF(대시보드 토글 권장, 브루노 액션)
- Supabase advisors(performance): multiple permissive policies(알려진 패턴, 수용) / 미사용 인덱스 1(무시)
- RLS: public 15개 테이블 전부 ON + 정책 존재
- 익명 REST 프로브: admin_emails/audit_log/analytics_events/rsvp/waitlist 전부 차단([]), site_content 공개(의도), rpc/is_admin 거부(42501)
- 보안 헤더: HSTS만 있던 것에 nosniff/X-Frame-Options/Referrer-Policy/Permissions-Policy 추가(9b87a27). CSP는 런칭 직전 리스크로 미적용(추후 과제)

## Codex 교차검증 (growtoday-codex-review MCP)
- r5 req 731b86d32285490184a13180cb8dca2f, input_sha256 0c680c2a… → CHANGES_REQUESTED 4건
- r6 req a53296bcccf14a328d3f92dc683f9e59, input_sha256 5e853e79… → 수정 2건 통과(조용한 실패 알림, load 오류 처리), 잔여 2건
- r7 req 6248fa2874714303b227731329bf85f7, input_sha256 27664086… → count 검증·행 모양 필터 추가 후에도 신규 이론적 지적 4건(배열 아님 응답, 전 행 필터 탈락, 조회 실패 후 쓰기, 부분 목록 maxSort)
- 판단: 프로토콜 "2회 수정 후 의견 차이는 브루노에게" 적용. 잔여 지적은 ~50장 규모 관리자 화면에서 비현실적 시나리오로 보고 수정 중단. 코드 반영분: 04bf4a6
- 미확인(Codex limitations): 라이브 UI/이미지 미검증, 제출 텍스트 범위만

## 사용성 검수 (실사이트 브라우저 — VERIFIED)
- 랜딩 ko/en/ar: 정상, 커밍순 제거 확인(배지·푸터·메타)
- ko 히어로 "브랜드 더 알아보기"가 /en/about 고정 → DB secondary_href 삭제로 로케일별 링크 복구
- 룩북 목록/상세: 정상(이미지 lazy-load), RTL 미러링 정상, 모바일(375px) 정상
- 404: Next 기본 무브랜드 → app/[locale]/not-found.tsx 추가(a59f4dd)
- ⚠️ Shop 전체 비어 있음: 상품 5개 전부 status=draft (파트너가 변경한 것으로 추정 — 임의 복구하지 않음, 브루노 확인 필요)

## 남은 액션
- [x] 상품 draft 상태: 파트너가 등록 작업 중 — 의도 확인됨 (12-04)
- [ ] 브루노: Supabase 대시보드 Auth → Leaked password protection ON
- [ ] 선택: 기존 업로드 원본(7–10MB) 축소본 재업로드(방문자 영향 없음, 저장용량만)
- [ ] 선택: CSP 헤더(런칭 후)
