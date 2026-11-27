# 공공기관 안전관리 학습실

1~16장 서브노트의 Vercel 배포용 Next.js 소스입니다. 장별 옆 목차, 복습 답안과 브라우저 저장, 장 간 연결, 장별 논문 주제, JHA·Q방법론 연구설계 워크북, 학습 기록 대시보드와 JSON 백업을 제공합니다.

## Vercel 배포

1. ZIP 전체를 압축 해제합니다. `package.json`이 있는 폴더의 내용을 Git 저장소에 올립니다.
2. Vercel에서 **Add New → Project**로 저장소를 가져옵니다. 프로젝트가 저장소 하위 폴더에 있으면 **Root Directory**로 해당 폴더를 선택합니다.
3. Framework Preset은 **Next.js**, Node.js는 **22.x**를 사용합니다. **Output Directory**의 Override를 끄면 Vercel이 기본 Next.js 빌드 결과를 사용합니다.
4. 배포 후 홈, 13장 복습 답안 저장, 학습 대시보드 JSON 내보내기를 확인합니다.

환경변수는 필요 없습니다. 로컬 확인은 Node.js 22 환경에서 다음 순서로 실행합니다.

```sh
npm install
npm run check
npm run build
npm run dev
```

개발 주소는 일반적으로 http://localhost:3000 입니다. 프로덕션 빌드 결과는 기본 `.next/`에 생성되며 16개 장은 빌드 시 미리 렌더링됩니다. Vercel 설정 설명은 https://vercel.com/docs/builds/configure-a-build 에서 확인할 수 있습니다.

## 수정 위치

- `content/`의 장별 JSON에서 학습 내용을 편집합니다. 문항의 `field` 값은 저장된 답변과 연결되므로 기존 값을 유지합니다.
- `app/style.css`에서 화면의 공통 표시를 관리합니다.
- `lib/records.mjs`에서 브라우저 저장 및 백업 형식을 관리합니다.

공개 배포용 패키지는 교재 지면 이미지와 사용자 입력 기록을 포함하지 않습니다. 개별 HTML에 있는 교재 지면은 해당 로컬 학습본에서 열 수 있습니다. 공개 전에 기관 정보나 제3자 자료의 이용 범위를 확인하세요.

이 버전은 학습용 첫 통합판입니다. 기존 1~10장 전용 앱과 8개 안전지표 계산, 기존 JSON 이관, 실제 연구 응답 수집과 Q요인분석은 후속 구현 범위입니다. 새 앱의 JSON 백업은 이 패키지의 저장 형식을 사용합니다. 저장은 현재 브라우저와 주소에 연결되므로, 주소나 기기를 옮길 때는 JSON을 내보내고 새 주소에서 가져옵니다.
