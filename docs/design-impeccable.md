# AMONG 디자인 점검 도구 (impeccable)

도입일: 2026-12-01 (Asia/Seoul)

## 설치 및 출처

Paul Bakaus의 [impeccable](https://github.com/pbakaus/impeccable)을 원문 그대로 프로젝트에 포함했다.
웹 화면을 만들거나 고칠 때 AI 에이전트가 쓰는 디자인 지침과 점검 명령 모음이다.

- 고정 버전: `d0a9235405a0e7878f6dc674679806d580fd5d8e` (스킬 4.12.1, 점검 엔진 0.1.33).
- 라이선스: Apache-2.0. 원문 `LICENSE`, `NOTICE.md`와 파일별 해시를 각 폴더의 `UPSTREAM.json`에 함께 보관한다.
- Claude Code용: `.claude/skills/impeccable/`, 보조 검토자 `.claude/agents/impeccable-*.md`.
- Codex용: `.agents/skills/impeccable/` (보조 검토자는 같은 폴더의 `agents/`).
- 사이트 배포 폴더는 `web`이므로 이 파일들은 amongpick.com에 올라가지 않는다.

외부 패키지를 매번 내려받는 설치 명령이나 자동 업데이트는 추가하지 않았다.
점검 엔진(실행 파일 1개)만 처음 쓸 때 GitHub 릴리스(engine-v0.1.33)에서 `~/.impeccable/bin/`으로 받아 오고,
`scripts/engine-checksums.txt`의 sha256과 맞을 때만 실행한다.

## 일부러 켜지 않은 것

- **자동 디자인 훅**(파일을 고칠 때마다·작업 끝날 때마다 자동 점검): 켜지 않았다. 대표가 정한 화면 규칙
  (카테고리 아이콘 유지, 쿠폰 카드에 상태 문구 없음 등)과 다른 '고칠 거리'를 에이전트가 스스로 고치러 가지 않게 하기 위해서다.
  필요하면 대표 승인 후 `.claude/skills/impeccable/scripts/impeccable hooks on`으로 켠다.
- **사용 통계 전송·업데이트 확인**: `.claude/settings.json`의 `IMPECCABLE_NO_TELEMETRY`, `IMPECCABLE_NO_UPDATE_CHECK`,
  `IMPECCABLE_NO_STALENESS_CHECK`로 끈다. Codex에서 쓸 때도 같은 환경변수를 설정한다.
- impeccable.style 계정 로그인·유료(Pro) 규칙, live 모드의 자동 적용: 쓰지 않는다.

## 사용 방법

에이전트에게 명령과 대상을 함께 말한다. 대상은 좁을수록 결과가 좋다.

| 하고 싶은 것 | 요청 예 |
|---|---|
| 처음 한 번, 서비스 설명 정리(PRODUCT.md 작성) | `/impeccable init` |
| 지금 화면의 디자인 규칙 정리(DESIGN.md 작성) | `/impeccable document` |
| 사용성 평가와 고칠 순서 | `/impeccable critique 홈 화면 핫딜 영역` |
| 접근성·성능·반응형 기술 점검 | `/impeccable audit 쿠폰 목록` |
| 배포 전 마무리 손질 | `/impeccable polish 브랜드 페이지` |
| 글씨 크기·위계 정리 | `/impeccable typeset 소개 페이지` |
| 오류·빈 화면·긴 글자 대비 | `/impeccable harden 검색 결과` |

Codex에서는 `/impeccable` 대신 `$impeccable`을 쓴다.

명령 없이 기계적 점검만 할 때:

```sh
.claude/skills/impeccable/scripts/impeccable detect web/
```

결과는 참고 자료다. AMONG의 기존 결정(대표 확정 문구·아이콘·카드 구성)이 점검 규칙보다 우선한다.
화면 캡처(`.impeccable/` 아래 그림 파일)는 `.gitignore`로 공개 저장소에서 제외한다.

## 업데이트

자동 업데이트는 하지 않는다. 올릴 때는 원본 변경 내용을 검토하고, `LICENSE`·`NOTICE.md`를 유지하며,
각 `UPSTREAM.json`의 고정 버전과 해시, 날짜별 업데이트 기록을 함께 고친다.
