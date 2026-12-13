# 📚 BookTime

> 읽은 책을 기록하고, 마음에 남은 문장을 나누는 책 리뷰 서비스

대학 졸업작품으로 만들었던 책 리뷰 사이트([BookTime v1](https://github.com/ongshu8027-svg/booktime-v1))의 한계를 분석하고,
**Spring Boot + MyBatis + Oracle + React**로 설계부터 다시 구현하고 있는 개인 프로젝트입니다.

🚧 **현재 개발 중** (진행 상황은 아래 [기능 목록](#-기능-목록) 참고)

<br>

## 🛠 기술 스택

| 구분 | 기술 |
|---|---|
| Backend | Java 17, Spring Boot 4.1, MyBatis 4, Maven |
| Database | Oracle 21c XE |
| Frontend | React 19, React Router 7, Styled Components, Zustand *(예정)* |
| Tools | IntelliJ IDEA, VS Code, SQL Developer, ERDCloud, Git/GitHub |

<br>

## 🔁 v1 → v2 무엇이 달라졌나

v1은 대학 졸업작품으로, 동작은 했지만 구조적인 문제가 많았습니다. v2에서는 이를 분석해 처음부터 다시 설계했습니다.

| v1의 문제 | v2의 개선 |
|---|---|
| 로그인 상태가 새로고침하면 사라짐 (React state에만 저장) | 서버에서 로그인 상태를 관리 *(Spring Security, 예정)* |
| 누구나 다른 사람의 리뷰를 수정·삭제할 수 있음 | 서버에서 작성자 본인인지 확인 |
| 로그인 응답에 암호화된 비밀번호까지 포함 | 응답 전용 DTO로 필요한 값만 전달 |
| DB 비밀번호가 코드에 그대로 노출 | `application-local.properties`로 분리, Git에서 제외 |
| 테이블 생성 SQL(DDL) 없음 | ERD 설계 후 DDL 작성, 제약 조건으로 데이터 무결성 보장 |
| 카테고리 1단계, 이름을 글자로 저장 | 카테고리 테이블 분리 + 2단계(대분류 > 소분류) |
| 이전글/다음글을 `id ± 1`로 이동 (삭제된 글이면 빈 페이지) | 실제 존재하는 이전·다음 글 번호를 서버가 계산 |
| 검색·댓글·좋아요 미완성 | 기능명세서 기반으로 단계적 구현 |

<br>

## ✅ 기능 목록

**필수**
- [x] 카테고리 목록 조회 (2단계)
- [x] 회원가입 / 아이디·닉네임 중복 확인
- [x] 로그인 / 로그아웃 (새로고침해도 유지)
- [ ] 리뷰 목록 (페이지네이션, 카테고리 필터)
- [ ] 리뷰 상세 / 작성 / 수정 / 삭제 (작성자만)
- [ ] 마이페이지 - 내가 쓴 리뷰
- [ ] 입력값 검증 · 에러 응답 형식 통일 · 로그인 필요한 기능 접근 제한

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

<!-- ERDCloud에서 내보낸 이미지를 docs/erd.png로 저장하면 아래에 표시됩니다 -->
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

| 메서드 | URL | 설명 | 상태 |
|---|---|---|---|
| GET | `/api/categories` | 카테고리 목록 (대분류 안에 소분류) | ✅ |
| POST | `/api/members` | 회원가입 | ✅ |
| GET | `/api/members/check-login-id` | 아이디 중복 확인 | ✅ |
| GET | `/api/members/check-nickname` | 닉네임 중복 확인 | ✅ |
| POST | `/api/auth/login` | 로그인 (세션) | ✅ |
| POST | `/api/auth/logout` | 로그아웃 | ✅ |
| GET | `/api/auth/me` | 로그인한 내 정보 | ✅ |
| GET | `/api/reviews` | 리뷰 목록 (페이지·카테고리·검색·정렬) | 🚧 |
| GET | `/api/reviews/{id}` | 리뷰 상세 | 🚧 |
| POST | `/api/reviews` | 리뷰 작성 | 🚧 |

전체 API는 추후 문서로 정리 예정

<br>

## 🧯 트러블슈팅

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
```

**3. 실행**
```bash
cd backend
./mvnw spring-boot:run
```
`http://localhost:8080/api/categories` 에서 확인
