# 오늘해줌 Flutter App (Customer + Expert)

## 📁 프로젝트 구조

```
lib/
├── main.dart                    # 앱 진입점
├── app.dart                     # MaterialApp + 라우팅
│
├── config/
│   ├── supabase_config.dart     # Supabase 초기화
│   ├── theme.dart               # 앱 테마 (다크모드)
│   └── constants.dart           # 상수 정의
│
├── models/
│   ├── profile.dart             # 사용자 프로필
│   ├── service_request.dart     # 서비스 요청
│   ├── message.dart             # 채팅 메시지
│   ├── review.dart              # 리뷰
│   ├── settlement.dart          # 정산
│   └── notification_item.dart   # 알림
│
├── services/
│   ├── auth_service.dart        # 인증 (Phone OTP)
│   ├── request_service.dart     # 요청 CRUD
│   ├── chat_service.dart        # 채팅 + Realtime
│   ├── push_service.dart        # FCM 푸시
│   ├── storage_service.dart     # 이미지 업로드
│   ├── review_service.dart      # 리뷰
│   └── settlement_service.dart  # 정산 조회
│
├── screens/
│   ├── auth/
│   │   ├── login_screen.dart        # 전화번호 입력
│   │   ├── otp_screen.dart          # OTP 인증
│   │   └── register_screen.dart     # 프로필 등록 (이름, role)
│   │
│   ├── customer/
│   │   ├── home_screen.dart         # 고객 홈 (카테고리 선택)
│   │   ├── request_form_screen.dart # 요청 접수 폼
│   │   ├── request_list_screen.dart # 내 요청 목록
│   │   ├── request_detail_screen.dart # 요청 상세 + 타임라인
│   │   ├── chat_screen.dart         # 채팅
│   │   ├── review_screen.dart       # 리뷰 작성
│   │   └── profile_screen.dart      # 내 정보
│   │
│   ├── expert/
│   │   ├── home_screen.dart         # 전문가 홈 (배정 목록)
│   │   ├── job_detail_screen.dart   # 작업 상세
│   │   ├── chat_screen.dart         # 채팅
│   │   ├── settlement_screen.dart   # 정산 조회
│   │   └── profile_screen.dart      # 내 정보
│   │
│   └── shared/
│       ├── notifications_screen.dart # 알림 목록
│       └── splash_screen.dart        # 스플래시
│
├── widgets/
│   ├── status_badge.dart            # 상태 뱃지
│   ├── status_timeline.dart         # 진행 타임라인
│   ├── chat_bubble.dart             # 채팅 말풍선
│   ├── category_card.dart           # 카테고리 카드
│   ├── request_card.dart            # 요청 카드
│   ├── star_rating.dart             # 별점
│   ├── image_picker_widget.dart     # 이미지 선택
│   └── loading_overlay.dart         # 로딩
│
└── utils/
    ├── formatters.dart              # 날짜, 금액 포맷
    └── validators.dart              # 입력 검증
```

## 📦 pubspec.yaml 핵심 의존성

```yaml
dependencies:
  flutter:
    sdk: flutter
  supabase_flutter: ^2.3.0
  firebase_core: ^2.24.0
  firebase_messaging: ^14.7.0
  go_router: ^13.0.0
  flutter_riverpod: ^2.4.0
  image_picker: ^1.0.0
  cached_network_image: ^3.3.0
  intl: ^0.19.0
  flutter_local_notifications: ^17.0.0
  permission_handler: ^11.0.0
```

## 🚀 설치 및 실행

```bash
# 1. 프로젝트 생성
flutter create onulhaejum_app
cd onulhaejum_app

# 2. 의존성 설치
flutter pub get

# 3. 환경 설정
# lib/config/supabase_config.dart에 URL/Key 입력

# 4. Firebase 설정
# android/app/google-services.json
# ios/Runner/GoogleService-Info.plist

# 5. 실행
flutter run
```

## 📱 화면 흐름

### 고객 플로우
```
스플래시 → 로그인(OTP) → 홈(카테고리) → 접수폼 → 요청목록 → 상세(타임라인+채팅) → 리뷰
```

### 전문가 플로우
```
스플래시 → 로그인(OTP) → 홈(배정목록) → 작업상세(수락/시작/완료) → 채팅 → 정산조회
```
