# AMONG 보안 점검 운영

도입일: 2026-12-01 (Asia/Seoul)

## 설치 및 출처

Cloudflare의 [security-audit-skill](https://github.com/cloudflare/security-audit-skill)을 프로젝트 안의 `.agents/skills/security-audit/`에 원문 그대로 포함했다.
고정 버전: `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8`. MIT 라이선스와 원본 파일 해시는 같은 폴더의 `LICENSE`, `UPSTREAM.json`에 있다.
외부 패키지를 매번 내려받는 설치 명령이나 자동 업데이트는 추가하지 않았다.
저장소의 `AGENTS.md`에서 점검 지침 경로를 명시한다. 특정 클라이언트의 자동 검색 동작까지 검증했다는 뜻은 아니다.

## 점검 대상

- `apps-script/`: 공개 입력, 관리자·수집기 인증, 시트 저장, 개인정보 제거와 보관.
- `functions/api/`, `server/`: Cloudflare Pages Functions·D1 API, 권한과 공개 필드, 마이그레이션·fallback.
- `collector/`: 외부 페이지·RSS·URL·이미지, AI 입력과 출력, 게시 규칙, 비용·요청 제한.
- `web/`: 외부 데이터 표시, URL·HTML 처리, 관리 화면, CSP·서비스 워커.
- `.github/`: 실행 주체, 비밀값 취급, 액션·의존성, 캐시와 배포 권한.

## 실행 방식

에이전트에 다음과 같이 요청한다.

> AMONG 저장소의 보안 감사를 실행해 주세요. 먼저 고정 버전의 보안 점검 지침을 읽고, 소스 커밋과 점검 범위를 기록하세요. 운영 서비스에 시험 요청을 보내지 마세요. 결과는 저장소 밖의 비공개 폴더에 보관하고, 확인된 문제·추가 검증 필요·기각을 구분하세요. 확인된 수정 사항은 별도 커밋하고 날짜별 업데이트 기록을 남기세요.

첫 도입 점검은 `quick` 방식의 부분 점검이다. 이후 중요한 변경에는 `standard` 점검을 기본으로 하고, 이전 기록의 미확인 항목을 재검토한다.
기존 하루 6회 테스트와 push/PR 테스트는 유지한다. AI 심층 감사를 매번 자동 실행하는 스케줄은 추가하지 않는다.

## 결과와 검증

정식 결과: `run-metadata.json`, `architecture.md`, `coverage-ledger.json`, `findings.json`, `REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`.
결과는 저장소 밖에서 관리한다. 공개 기록에는 점검 범위·결과 요약·제약만 남긴다.

검증 명령(필요한 파일 안전 열기 기능을 지원하는 환경):

```sh
node .agents/skills/security-audit/validate-coverage-ledger.cjs <비공개_결과경로>/coverage-ledger.json
node .agents/skills/security-audit/validate-findings.cjs <비공개_결과경로>/findings.json
```

Windows에서는 원본 CLI가 요구하는 `O_NOFOLLOW`·`O_NONBLOCK`을 지원하지 않을 수 있다. 이 경우 보호 로직을 수정하거나 꺼서 실행하지 않는다.
부모 에이전트가 직접 만든 신뢰 가능한 메모리 객체를 원본 `validateDocument` 함수로 검증했다면, 이를 CLI의 안전한 파일 읽기 검증과 구분해 기록한다.

취약점 재현 코드는 외부 네트워크 차단, 허용된 환경변수만 제공, 읽기 전용 소스·도구, 지정 임시 폴더 쓰기, 자원·시간 제한을 모두 갖춘 격리 환경에서만 실행한다.
조건을 확인하지 못하면 소스 검토만 수행하고 결정적인 실행 사실은 추가 검증 대상으로 남긴다.
실제 Cloudflare 설정, D1 활성화, Apps Script 배포본 일치는 코드만으로 확정하지 않는다.

## 변경 이력

2026-12-01부터 [월별 업데이트 기록](updates/2026-12.md)에 도입·점검·검증·커밋·배포 상태를 날짜별로 기록한다.
