# 📚 BookTime

> 읽은 책을 기록하고, 마음에 남은 문장을 나누는 책 리뷰 서비스

대학 졸업작품으로 만들었던 책 리뷰 사이트([BookTime v1](https://github.com/ongshu8027-svg/booktime-v1))의 한계를 분석하고,
**Spring Boot + MyBatis + Oracle + React**로 설계부터 다시 구현한 개인 프로젝트입니다.

- 개발 기간: 2026.12 ~ 진행 중 (필수 기능 완료, 추가 기능 개발 예정)
- 개발 인원: 1명 (설계, 백엔드, 프론트엔드)

<br>

## 🖥 화면

<!-- 캡처를 docs/screenshots 폴더에 넣은 뒤, 이 줄과 표 아래의 닫는 줄을 지우면 표시됩니다
| 홈 | 리뷰 상세 |
|---|---|
| ![홈](docs/screenshots/home.png) | ![리뷰 상세](docs/screenshots/detail.png) |

| 리뷰 작성 | 마이페이지 |
|---|---|
| ![리뷰 작성](docs/screenshots/write.png) | ![마이페이지](docs/screenshots/mypage.png) |
-->

<br>

## 🛠 기술 스택

| 구분 | 기술 |
|---|---|
| Backend | Java 17, Spring Boot 4.1, Spring Security, MyBatis, Maven |
| Database | Oracle 21c XE |
| Frontend | React 19, Vite, React Router 7, Styled Components, Zustand |
| Tools | IntelliJ IDEA, VS Code, SQL Developer, ERDCloud, Git/GitHub |

<br>

## 🔁 v1 → v2 무엇이 달라졌나

v1은 대학 졸업작품으로, 동작은 했지만 구조적인 문제가 많았습니다. v2에서는 이를 분석해 처음부터 다시 설계했습니다.

| v1의 문제 | v2의 개선 |
|---|---|
| 로그인 상태가 새로고침하면 사라짐 (React state에만 저장) | Spring Security 세션으로 서버가 로그인 상태를 관리하고, 앱을 시작할 때 `/api/auth/me`로 복원 |
| 누구나 다른 사람의 리뷰를 수정·삭제할 수 있음 | 서버에서 작성자 본인인지 확인하고, 아니면 403 응답 |
| 로그인 응답에 암호화된 비밀번호까지 포함 | 응답 전용 DTO로 필요한 값만 전달 |
| DB 비밀번호가 코드에 그대로 노출 | `application-local.properties`로 분리, Git에서 제외 |
| 테이블 생성 SQL(DDL) 없음 | ERD 설계 후 DDL 작성, 제약 조건으로 데이터 무결성 보장 |
| 카테고리 1단계, 이름을 글자로 저장 | 카테고리 테이블 분리 + 2단계(대분류 > 소분류) |
| 이전글/다음글을 `id ± 1`로 이동 (삭제된 글이면 빈 페이지) | 실제 존재하는 이전·다음 글 번호를 서버가 조회 |
| 목록 응답 모양이 일정하지 않아 메인 화면에서 에러 가능성 | 모든 목록을 `PageResponse` 형식으로 통일 |
| 검색·댓글·좋아요 미완성 | 기능명세서 기반으로 단계적 구현 |

<br>

## ✅ 기능 목록

**필수**
- [x] 카테고리 목록 조회 (2단계)
- [x] 회원가입 / 아이디·닉네임 중복 확인
- [x] 로그인 / 로그아웃 (새로고침해도 유지)
- [x] 리뷰 목록 (페이지네이션, 카테고리 필터)
- [x] 리뷰 상세 / 작성 / 수정 / 삭제 (수정·삭제는 작성자만)
- [x] 표지 이미지 업로드 (jpg, png, webp / 5MB 이하)
- [x] 마이페이지 - 내가 쓴 리뷰
- [x] 입력값 검증 · 에러 응답 형식 통일 · 로그인 필요한 기능 접근 제한
- [x] CSRF 보호

**추가**
- [ ] 댓글
- [ ] 리뷰 검색
- [ ] 좋아요 + 인기 리뷰
- [ ] 리뷰 북마크
- [ ] 비밀번호 변경 / 내 정보 수정 / 회원 탈퇴
- [ ] 정렬 (최신순 / 별점순)
- [ ] 댓글 알림
- [ ] 도서 검색 API로 책 정보 자동 입력

<br>

## 🗂 ERD

![ERD](docs/erd.png)

| 테이블 | 설명 |
|---|---|
| MEMBER | 회원 (탈퇴 시 삭제하지 않고 상태값만 변경) |
| CATEGORY | 카테고리 (`PARENT_ID` 자기 참조로 2단계 표현) |
| REVIEW | 리뷰 (리뷰 제목을 비우면 책 제목으로 저장) |
| REVIEW_COMMENT | 댓글 (`COMMENT`는 Oracle 예약어라 이름 변경) |
| REVIEW_LIKE | 좋아요 (회원+리뷰 복합 PK로 중복 방지) |
| BOOKMARK | 북마크 (좋아요와 같은 구조) |
| NOTIFICATION | 댓글 알림 |

<br>

## 🔌 API

| 메서드 | URL | 설명 | 권한 |
|---|---|---|---|
| GET | `/api/categories` | 카테고리 목록 (대분류 안에 소분류) | |
| POST | `/api/members` | 회원가입 | |
| GET | `/api/members/check-login-id` | 아이디 중복 확인 | |
| GET | `/api/members/check-nickname` | 닉네임 중복 확인 | |
| POST | `/api/auth/login` | 로그인 (세션) | |
| POST | `/api/auth/logout` | 로그아웃 | 로그인 |
| GET | `/api/auth/me` | 로그인한 내 정보 | 로그인 |
| GET | `/api/reviews` | 리뷰 목록 (`page`, `size`, `categoryId`) | |
| GET | `/api/reviews/{id}` | 리뷰 상세 (이전·다음 글 번호 포함) | |
| POST | `/api/reviews` | 리뷰 작성 (multipart, 표지 선택) | 로그인 |
| PUT | `/api/reviews/{id}` | 리뷰 수정 | 작성자 |
| DELETE | `/api/reviews/{id}` | 리뷰 삭제 | 작성자 |
| GET | `/api/members/me/reviews` | 내가 쓴 리뷰 | 로그인 |

**에러 응답**은 모두 같은 형식입니다. `errors`는 입력값 검증에 실패했을 때만 포함됩니다.
```json
{
  "status": 400,
  "code": "INVALID_INPUT",
  "message": "입력값을 확인해주세요.",
  "errors": [{ "field": "rating", "message": "별점은 1~5 사이여야 합니다." }]
}
```

<br>

## 💡 구현하면서 신경 쓴 점

**작성자 확인은 화면이 아니라 서버에서**
- 수정·삭제 버튼은 작성자에게만 보이지만, API를 직접 호출하면 우회할 수 있습니다. 그래서 서버에서 리뷰 존재 여부(404)와 작성자 일치 여부(403)를 다시 확인합니다.
- 작성자 번호는 요청으로 받지 않고 세션에서 꺼내, 다른 사람인 척 글을 쓸 수 없게 했습니다.

**에러 처리를 한곳에서**
- `@RestControllerAdvice`로 모든 에러를 같은 형식으로 응답합니다.
- 비로그인(401)은 Spring Security가 Controller보다 앞에서 막기 때문에 여기서 잡히지 않아, `AuthenticationEntryPoint`에서 같은 형식으로 응답하도록 맞췄습니다.

**이미지 업로드**
- 파일명을 UUID로 바꿔 덮어쓰기와 경로 조작을 막고, DB에는 경로만 저장합니다.
- 확장자와 크기는 사용자 편의를 위해 화면에서, 실제 차단을 위해 서버에서 각각 검사합니다.

<br>

## 🧯 트러블슈팅

**리뷰를 수정했는데 똑같은 글이 하나 더 생기는 문제**
- 원인: 작성과 수정이 같은 화면(`ReviewFormPage`)을 쓰는데, 수정할 때도 작성 API(POST)를 호출하고 있었음
- 해결: 주소에 리뷰 번호가 있으면 수정으로 판단해 PUT을 호출하도록 분기

**CSRF 보호를 켠 뒤 조회는 되는데 로그인·글 등록만 403이 나는 문제**
- 원인: 데이터를 바꾸는 요청(POST·PUT·DELETE)에는 CSRF 토큰이 필요한데, 프론트에서 토큰 없이 요청을 보내고 있었음
- 해결: 요청 코드를 `api/client.js`로 모아 토큰을 헤더에 공통으로 붙임. 로그아웃하면 토큰도 지워지므로, 토큰이 없으면 먼저 받아온 뒤 요청

**ORA-65096: 공통 사용자 또는 롤 이름이 부적합합니다**
- 원인: Oracle 21c는 최상위 DB(CDB)와 실제 작업용 DB(PDB)로 나뉘는데, CDB(`xe`)에 접속한 상태에서 일반 계정을 만들려고 함
- 해결: PDB(`XEPDB1`)로 접속해서 전용 계정 생성. 애플리케이션도 `jdbc:oracle:thin:@localhost:1521/XEPDB1`로 연결

**ORA-01017: 사용자명/비밀번호가 부적합**
- 원인: SQL Developer에서 접속 설정만 만들고, 실제 DB 계정은 생성되지 않은 상태
- 해결: 관리자 계정으로 `CREATE USER` 실행 후 접속 → 접속 설정과 DB 계정은 별개라는 점을 확인

**IntelliJ에서 모듈이 Java 5로 컴파일되는 문제**
- 원인: 상위 폴더를 먼저 열어 `backend`가 Maven이 아닌 일반 모듈로 등록됨
- 해결: `.idea` 설정 삭제 후 `pom.xml`로 직접 프로젝트를 열어 Maven 프로젝트로 인식시킴

**MyBatis `Content is not allowed in prolog`**
- 원인: Mapper XML 파일 첫 줄 `<?xml` 앞에 공백이 들어감
- 해결: XML 선언이 파일의 첫 글자가 되도록 수정

**Spring Security 추가 후 모든 API가 기본 로그인 페이지로 이동**
- 원인: Spring Security는 추가하는 순간 모든 요청에 인증을 요구하고, 기본 로그인 폼(`/login`)으로 보냄
- 해결: `SecurityConfig`에서 기본 로그인 폼을 끄고, 카테고리 조회·회원가입·로그인 등 공개 API만 `permitAll()`로 지정. 나머지는 인증 필요, 인증 실패는 401로 응답

<br>

## ▶ 실행 방법

**1. DB 준비** (Oracle 21c XE, `XEPDB1`)
```sql
-- 관리자 계정으로 XEPDB1에 접속해서
CREATE USER booktime IDENTIFIED BY {비밀번호};
GRANT CONNECT, RESOURCE TO booktime;
ALTER USER booktime QUOTA UNLIMITED ON USERS;
```
이후 `booktime` 계정으로 `docs/booktime_ddl.sql` 실행

**2. 로컬 설정 파일 만들기**

`backend/src/main/resources/application-local.properties` (Git에 포함되지 않음)
```properties
spring.datasource.url=jdbc:oracle:thin:@localhost:1521/XEPDB1
spring.datasource.username=booktime
spring.datasource.password={비밀번호}
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver
# 업로드한 표지 이미지를 저장할 폴더
app.upload-dir=C:/workspace/BOOKTIME/uploads
```

**3. 백엔드 실행** (`http://localhost:8080`)
```bash
cd backend
./mvnw spring-boot:run
```

**4. 프론트엔드 실행** (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```
