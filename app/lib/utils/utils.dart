// ═══════════════════════════════════════════
// utils/formatters.dart
// ═══════════════════════════════════════════

import 'package:intl/intl.dart';

class Formatters {
  /// 금액 포맷 (150000 → "150,000원")
  static String money(int? amount) {
    if (amount == null) return '-';
    return '${NumberFormat('#,###').format(amount)}원';
  }

  /// 날짜 포맷 (2026-02-18T... → "2/18 09:30")
  static String dateTime(DateTime? dt) {
    if (dt == null) return '-';
    return '${dt.month}/${dt.day} ${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
  }

  /// 날짜만 (2026-02-18 → "2026.02.18")
  static String dateOnly(DateTime? dt) {
    if (dt == null) return '-';
    return '${dt.year}.${dt.month.toString().padLeft(2, '0')}.${dt.day.toString().padLeft(2, '0')}';
  }

  /// 상대 시간 ("3분 전", "2시간 전")
  static String timeAgo(DateTime dt) {
    final diff = DateTime.now().difference(dt);
    if (diff.inMinutes < 1) return '방금 전';
    if (diff.inHours < 1) return '${diff.inMinutes}분 전';
    if (diff.inDays < 1) return '${diff.inHours}시간 전';
    if (diff.inDays < 7) return '${diff.inDays}일 전';
    return dateOnly(dt);
  }

  /// 전화번호 포맷 ("01012345678" → "010-1234-5678")
  static String phone(String? p) {
    if (p == null || p.length < 10) return p ?? '-';
    final clean = p.replaceAll('-', '');
    if (clean.length == 11) return '${clean.substring(0, 3)}-${clean.substring(3, 7)}-${clean.substring(7)}';
    if (clean.length == 10) return '${clean.substring(0, 3)}-${clean.substring(3, 6)}-${clean.substring(6)}';
    return p;
  }
}

// ═══════════════════════════════════════════
// utils/validators.dart
// ═══════════════════════════════════════════

class Validators {
  static String? phone(String? value) {
    if (value == null || value.isEmpty) return '전화번호를 입력해주세요';
    final clean = value.replaceAll('-', '').replaceAll(' ', '');
    if (!RegExp(r'^01[0-9]{8,9}$').hasMatch(clean)) return '올바른 전화번호를 입력해주세요';
    return null;
  }

  static String? required(String? value, [String fieldName = '필드']) {
    if (value == null || value.trim().isEmpty) return '$fieldName을(를) 입력해주세요';
    return null;
  }

  static String? otp(String? value) {
    if (value == null || value.isEmpty) return '인증번호를 입력해주세요';
    if (value.length != 6) return '6자리 인증번호를 입력해주세요';
    return null;
  }

  static String? rating(int? value) {
    if (value == null || value < 1 || value > 5) return '1~5 사이의 평점을 선택해주세요';
    return null;
  }
}
