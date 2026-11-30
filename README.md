# Gemini Task Prompt Builder — Cloudflare Pages + D1 키트

## 포함된 파일
- `public/index.html` : D1 저장/불러오기 버튼이 포함된 Gemini 태스크 지시서 빌더
- `functions/api/prompts.js` : Cloudflare Pages Functions 백엔드 API (`/api/prompts`)
- `schema.sql` : D1 테이블 생성 SQL

## 배포 및 D1 연결 방법
1. D1 콘솔에서 `schema.sql`을 실행해 `saved_prompts` 테이블을 만듭니다.
2. Pages 프로젝트 **설정 -> 바인딩 -> 추가 -> D1 데이터베이스**에서 변수 이름을 `DB`로 지정하고 연결합니다.
3. **중요**: `functions/` 폴더가 동작하려면 대시보드 Direct Upload가 아니라 **GitHub 연동 배포** 또는 터미널에서 아래 명령어로 배포해야 합니다.
   ```bash
   npx wrangler pages deploy public
   ```
   (프로젝트 루트에서 실행하면 `functions/api/prompts.js`가 자동으로 함께 배포됩니다.)
