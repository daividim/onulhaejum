// ═══════════════════════════════════════════
// services/auth_service.dart - Phone OTP 인증
// ═══════════════════════════════════════════

import 'package:supabase_flutter/supabase_flutter.dart';

class AuthService {
  static final AuthService instance = AuthService._();
  AuthService._();

  final _supabase = Supabase.instance.client;

  String? get currentUserId => _supabase.auth.currentUser?.id;
  Session? get currentSession => _supabase.auth.currentSession;

  /// Phone OTP 전송
  Future<void> sendOtp(String phone) async {
    await _supabase.auth.signInWithOtp(phone: phone);
  }

  /// OTP 검증
  Future<AuthResponse> verifyOtp(String phone, String token) async {
    return await _supabase.auth.verifyOTP(
      phone: phone,
      token: token,
      type: OtpType.sms,
    );
  }

  /// 사용자 role 조회
  Future<String?> getUserRole() async {
    final uid = currentUserId;
    if (uid == null) return null;
    final res = await _supabase
        .from('profiles')
        .select('role')
        .eq('id', uid)
        .maybeSingle();
    return res?['role'];
  }

  /// 프로필 업데이트
  Future<void> updateProfile({
    required String name,
    String? address,
    String role = 'customer',
  }) async {
    final uid = currentUserId;
    if (uid == null) throw Exception('Not authenticated');
    await _supabase.from('profiles').upsert({
      'id': uid,
      'name': name,
      'role': role,
      'address': address,
    });
  }

  /// 전문가 프로필 업데이트
  Future<void> updateExpertProfile({
    required String name,
    required List<String> specialties,
    String? bio,
    String? bankName,
    String? bankAccount,
  }) async {
    final uid = currentUserId;
    if (uid == null) throw Exception('Not authenticated');
    await _supabase.from('profiles').update({
      'name': name,
      'specialties': specialties,
      'bio': bio,
      'bank_name': bankName,
      'bank_account': bankAccount,
    }).eq('id', uid);
  }

  /// 로그아웃
  Future<void> signOut() async {
    await _supabase.auth.signOut();
  }
}

// ═══════════════════════════════════════════
// services/request_service.dart - 요청 CRUD
// ═══════════════════════════════════════════

class RequestService {
  static final RequestService instance = RequestService._();
  RequestService._();

  final _supabase = Supabase.instance.client;

  /// 고객: 새 요청 접수 (RPC 사용)
  Future<String> createRequest({
    required String category,
    required String description,
    required String address,
    String? addressDetail,
    String? title,
    DateTime? scheduledDate,
  }) async {
    final res = await _supabase.rpc('create_service_request', params: {
      '_category': category,
      '_description': description,
      '_address': address,
      '_address_detail': addressDetail,
      '_title': title,
      '_scheduled_date': scheduledDate?.toIso8601String().split('T')[0],
    });
    return res['request_id'];
  }

  /// 고객: 내 요청 목록
  Future<List<Map<String, dynamic>>> getMyRequests() async {
    final uid = Supabase.instance.client.auth.currentUser?.id;
    return await _supabase
        .from('service_requests')
        .select('*, customer:profiles!customer_id(name), expert:profiles!expert_id(name)')
        .eq('customer_id', uid!)
        .order('created_at', ascending: false);
  }

  /// 전문가: 배정된 작업 목록
  Future<List<Map<String, dynamic>>> getMyJobs() async {
    final uid = Supabase.instance.client.auth.currentUser?.id;
    return await _supabase
        .from('service_requests')
        .select('*, customer:profiles!customer_id(name, phone)')
        .eq('expert_id', uid!)
        .order('created_at', ascending: false);
  }

  /// 요청 상세 조회
  Future<Map<String, dynamic>?> getRequestDetail(String requestId) async {
    return await _supabase
        .from('service_requests')
        .select('''
          *,
          customer:profiles!customer_id(name, phone),
          expert:profiles!expert_id(name, phone, rating_avg),
          images:request_images(id, image_url, image_type)
        ''')
        .eq('id', requestId)
        .maybeSingle();
  }

  /// 전문가: 상태 변경 (ASSIGNED→IN_PROGRESS, IN_PROGRESS→COMPLETED)
  Future<Map<String, dynamic>> updateStatus(String requestId, String newStatus) async {
    return await _supabase.rpc('update_request_status_expert', params: {
      '_request_id': requestId,
      '_new_status': newStatus,
    });
  }

  /// 고객: 요청 취소
  Future<void> cancelRequest(String requestId, String reason) async {
    await _supabase.from('service_requests').update({
      'status': 'CANCELLED',
      'cancel_reason': reason,
    }).eq('id', requestId);
  }

  /// Realtime 구독: 요청 상태 변경 감지
  RealtimeChannel subscribeToRequest(String requestId, void Function(Map<String, dynamic>) onUpdate) {
    return _supabase.channel('request-$requestId').onPostgresChanges(
      event: PostgresChangeEvent.update,
      schema: 'public',
      table: 'service_requests',
      filter: PostgresChangeFilter(type: PostgresChangeFilterType.eq, column: 'id', value: requestId),
      callback: (payload) => onUpdate(payload.newRecord),
    ).subscribe();
  }
}

// ═══════════════════════════════════════════
// services/chat_service.dart - 채팅 + Realtime
// ═══════════════════════════════════════════

class ChatService {
  static final ChatService instance = ChatService._();
  ChatService._();

  final _supabase = Supabase.instance.client;

  /// 요청에 연결된 채팅방 ID 조회
  Future<String?> getChatRoomId(String requestId) async {
    final res = await _supabase
        .from('chat_rooms')
        .select('id')
        .eq('request_id', requestId)
        .maybeSingle();
    return res?['id'];
  }

  /// 채팅 메시지 목록 조회
  Future<List<Map<String, dynamic>>> getMessages(String roomId, {int limit = 50}) async {
    return await _supabase
        .from('messages')
        .select('*, sender:profiles!sender_id(name, role)')
        .eq('room_id', roomId)
        .order('created_at', ascending: true)
        .limit(limit);
  }

  /// 메시지 전송
  Future<void> sendMessage(String roomId, String message, {String type = 'TEXT', Map<String, dynamic>? metadata}) async {
    final uid = Supabase.instance.client.auth.currentUser?.id;
    await _supabase.from('messages').insert({
      'room_id': roomId,
      'sender_id': uid,
      'message': message,
      'type': type,
      'metadata': metadata ?? {},
    });
  }

  /// 이미지 메시지 전송
  Future<void> sendImageMessage(String roomId, String imageUrl) async {
    await sendMessage(roomId, '📷 사진', type: 'IMAGE', metadata: {'image_url': imageUrl});
  }

  /// Realtime 구독: 새 메시지
  RealtimeChannel subscribeToMessages(String roomId, void Function(Map<String, dynamic>) onMessage) {
    return _supabase.channel('chat-$roomId').onPostgresChanges(
      event: PostgresChangeEvent.insert,
      schema: 'public',
      table: 'messages',
      filter: PostgresChangeFilter(type: PostgresChangeFilterType.eq, column: 'room_id', value: roomId),
      callback: (payload) => onMessage(payload.newRecord),
    ).subscribe();
  }

  /// 읽음 처리
  Future<void> markRead(String roomId) async {
    final uid = Supabase.instance.client.auth.currentUser?.id;
    await _supabase.from('chat_participants').update({
      'last_read_at': DateTime.now().toUtc().toIso8601String(),
    }).match({'room_id': roomId, 'user_id': uid!});
  }
}

// ═══════════════════════════════════════════
// services/push_service.dart - FCM 푸시
// ═══════════════════════════════════════════

import 'package:firebase_messaging/firebase_messaging.dart';

class PushService {
  static final PushService instance = PushService._();
  PushService._();

  final FirebaseMessaging _fcm = FirebaseMessaging.instance;
  final _supabase = Supabase.instance.client;

  Future<void> initialize() async {
    // 권한 요청
    await _fcm.requestPermission(alert: true, badge: true, sound: true);

    // 토큰 저장
    final token = await _fcm.getToken();
    if (token != null) await _saveToken(token);

    // 토큰 갱신 리스닝
    _fcm.onTokenRefresh.listen(_saveToken);

    // 포그라운드 메시지
    FirebaseMessaging.onMessage.listen(_handleForeground);

    // 백그라운드 탭
    FirebaseMessaging.onMessageOpenedApp.listen(_handleMessageTap);
  }

  Future<void> _saveToken(String token) async {
    final uid = _supabase.auth.currentUser?.id;
    if (uid == null) return;

    await _supabase.from('device_tokens').upsert({
      'user_id': uid,
      'fcm_token': token,
      'device_type': _getDeviceType(),
      'is_active': true,
    }, onConflict: 'user_id,fcm_token');
  }

  String _getDeviceType() {
    // 실제로는 Platform.isIOS / Platform.isAndroid 사용
    return 'android';
  }

  void _handleForeground(RemoteMessage message) {
    // 포그라운드에서 로컬 알림 표시
    // flutter_local_notifications 패키지 사용
    print('Foreground message: ${message.notification?.title}');
  }

  void _handleMessageTap(RemoteMessage message) {
    // 알림 탭 시 해당 화면으로 네비게이션
    final data = message.data;
    final type = data['type'];
    // Navigator로 해당 화면 이동
    print('Message tap - type: $type, data: $data');
  }

  /// 로그아웃 시 토큰 비활성화
  Future<void> deactivateToken() async {
    final token = await _fcm.getToken();
    if (token == null) return;
    await _supabase.from('device_tokens').update({
      'is_active': false,
    }).eq('fcm_token', token);
  }
}

// ═══════════════════════════════════════════
// services/storage_service.dart - 이미지 업로드
// ═══════════════════════════════════════════

import 'dart:io';
import 'dart:typed_data';

class StorageService {
  static final StorageService instance = StorageService._();
  StorageService._();

  final _supabase = Supabase.instance.client;

  /// 요청 이미지 업로드
  Future<String> uploadRequestImage(String requestId, File file) async {
    final uid = _supabase.auth.currentUser?.id;
    final ext = file.path.split('.').last;
    final path = '$uid/$requestId/${DateTime.now().millisecondsSinceEpoch}.$ext';

    await _supabase.storage.from('request-images').upload(path, file);

    // DB에 이미지 레코드 저장
    await _supabase.from('request_images').insert({
      'request_id': requestId,
      'image_url': path,
      'uploaded_by': uid,
      'image_type': 'before',
    });

    return path;
  }

  /// 완료 사진 업로드 (전문가)
  Future<String> uploadCompletionImage(String requestId, File file) async {
    final uid = _supabase.auth.currentUser?.id;
    final ext = file.path.split('.').last;
    final path = '$uid/$requestId/completion_${DateTime.now().millisecondsSinceEpoch}.$ext';

    await _supabase.storage.from('request-images').upload(path, file);

    await _supabase.from('request_images').insert({
      'request_id': requestId,
      'image_url': path,
      'uploaded_by': uid,
      'image_type': 'after',
    });

    return path;
  }

  /// 채팅 이미지 업로드
  Future<String> uploadChatImage(String roomId, File file) async {
    final uid = _supabase.auth.currentUser?.id;
    final ext = file.path.split('.').last;
    final path = '$roomId/${DateTime.now().millisecondsSinceEpoch}.$ext';

    await _supabase.storage.from('chat-images').upload(path, file);

    // Signed URL 반환
    final url = await _supabase.storage.from('chat-images').createSignedUrl(path, 3600);
    return url;
  }

  /// Signed URL 조회
  Future<String> getSignedUrl(String bucket, String path) async {
    return await _supabase.storage.from(bucket).createSignedUrl(path, 3600);
  }
}

// ═══════════════════════════════════════════
// services/review_service.dart - 리뷰
// ═══════════════════════════════════════════

class ReviewService {
  static final ReviewService instance = ReviewService._();
  ReviewService._();

  final _supabase = Supabase.instance.client;

  /// 리뷰 작성
  Future<void> createReview({
    required String requestId,
    required String expertId,
    required int rating,
    String? comment,
  }) async {
    final uid = _supabase.auth.currentUser?.id;
    await _supabase.from('reviews').insert({
      'request_id': requestId,
      'customer_id': uid,
      'expert_id': expertId,
      'rating': rating,
      'comment': comment,
    });
  }

  /// 요청에 대한 리뷰 조회
  Future<Map<String, dynamic>?> getReviewForRequest(String requestId) async {
    return await _supabase
        .from('reviews')
        .select()
        .eq('request_id', requestId)
        .maybeSingle();
  }
}

// ═══════════════════════════════════════════
// services/settlement_service.dart - 정산 (전문가용)
// ═══════════════════════════════════════════

class SettlementService {
  static final SettlementService instance = SettlementService._();
  SettlementService._();

  final _supabase = Supabase.instance.client;

  /// 내 정산 목록
  Future<List<Map<String, dynamic>>> getMySettlements() async {
    final uid = _supabase.auth.currentUser?.id;
    return await _supabase
        .from('settlements')
        .select('*, request:service_requests(category, description)')
        .eq('expert_id', uid!)
        .order('created_at', ascending: false);
  }

  /// 정산 요약
  Future<Map<String, dynamic>> getSettlementSummary() async {
    final uid = _supabase.auth.currentUser?.id;
    final all = await _supabase
        .from('settlements')
        .select('payout_amount, status')
        .eq('expert_id', uid!);

    int pending = 0, paid = 0;
    for (final s in all) {
      if (s['status'] == 'PENDING') pending += (s['payout_amount'] as int);
      if (s['status'] == 'PAID') paid += (s['payout_amount'] as int);
    }
    return {'pending': pending, 'paid': paid, 'total': pending + paid};
  }
}
