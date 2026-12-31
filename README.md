# DIDIMA | 영상 편집 포트폴리오

영상 편집자 디디마의 작업물을 소개하고 관리하는 반응형 포트폴리오 웹사이트.
ChatGPT Sites에서 함께 제작한 최신 버전의 소스 코드입니다.

## 주요 기능

- 편집자 프로필, 소개, 경력, 사용 프로그램, 연락처
- 롱폼 / 숏폼 / 썸네일 분류 및 작업 그룹별 목록
- YouTube 영상 미리보기 및 재생, 이미지 업로드
- 작업 그룹 및 작업물 순서 변경·추가·삭제
- 썸네일 그룹 이름 및 개별 제목 선택 입력
- 관리자 인증 및 편집 화면
- 라이트 / 다크 모드, 시스템 테마 및 브라우저 선택 저장
- PC 및 모바일 대응

## 기술 스택

React · TypeScript · Vinext · Vite · Tailwind CSS · Cloudflare Workers · D1 · R2

## 로컬에서 실행

Node.js 22.13 이상과 npm을 설치한 뒤 프로젝트 폴더에서 실행합니다.

```bash
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_colorful_ben_grimm.sql
npm run dev
```

터미널에 표시되는 로컬 주소로 접속합니다. 최초 한 번만 빈 로컬 DB에 마이그레이션을 적용합니다.

관리 기능을 로컬에서 확인하려면 프로젝트 루트의 Git 추적 대상이 아닌 `.dev.vars` 파일에 아래의 **로컬 테스트용** 설정을 추가하고 개발 서버를 재시작합니다.

```dotenv
PORTFOLIO_OWNER_EMAIL=seedy@sites.test
```

브라우저에서 개발 서버의 `/signin-with-chatgpt?return_to=/` 경로로 접속하면 로컬 테스트 사용자로 로그인할 수 있습니다(기본 portable 개발 모드, loopback 접속에서만 지원).

## 저장소 범위 및 배포 시 유의사항

이 저장소는 사이트 소스 코드, DB 스키마 및 포트폴리오 데이터의 백업입니다. [backup/](backup/)에는 등록된 작업물 68개, 영상 링크, 편집자 소개와 경력, 프로필 및 썸네일 원본 이미지 6개가 들어 있습니다. 운영 계정 정보와 인증 토큰은 포함되지 않습니다. 새 로컬 환경에서 실제 등록 내용을 보려면 아래의 복원 명령을 실행하세요.

```bash
npm run build
node backup/restore-local.mjs
npm run dev
```

복원은 빈 로컬 DB와 로컬 R2에만 적용됩니다. 운영 사이트나 기존 GitHub 데이터는 변경하지 않습니다. 자세한 내용은 [백업 안내](backup/README.md)를 참고하세요.

원본 사이트의 배포 식별자와 개인 설정은 내보낸 사본에서 제거했습니다. 현재 운영 사이트에는 아무런 변경도 하지 않았습니다.

관리자 인증은 ChatGPT Sites가 검증한 요청 헤더를 신뢰하도록 구성되어 있습니다. 다른 호스팅 서비스에 그대로 배포하거나 헤더를 직접 신뢰하면 안 됩니다. 독립 배포하려면 신뢰할 수 있는 서버 인증을 새로 연동하고 D1/R2 환경을 연결해야 합니다. GitHub Pages는 정적 호스팅이므로 이 사이트의 관리자 API와 이미지/DB 저장 기능을 그대로 실행할 수 없습니다.

개발 환경과 기존 스타터에 대한 세부 설명은 [기술 문서](docs/STARTER.md)를 참고하세요.
