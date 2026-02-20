import 'package:flutter/material.dart';

class AppTheme {
  // ─── Colors ───
  static const Color primary = Color(0xFF3B82F6);
  static const Color secondary = Color(0xFF10B981);
  static const Color background = Color(0xFF0B0E14);
  static const Color surface = Color(0xFF151B28);
  static const Color surfaceVariant = Color(0xFF171D2A);
  static const Color card = Color(0xFF111620);
  static const Color textPrimary = Color(0xFFE8ECF4);
  static const Color textSecondary = Color(0xFF8B95A8);
  static const Color textMuted = Color(0xFF5A6478);
  static const Color border = Color(0xFF1E2738);
  static const Color error = Color(0xFFEF4444);
  static const Color success = Color(0xFF10B981);
  static const Color warning = Color(0xFFF59E0B);
  static const Color purple = Color(0xFF8B5CF6);

  // ─── Status Colors ───
  static const Map<String, Color> statusColors = {
    'REQUESTED': Color(0xFF9CA3AF),
    'CONSULTING': Color(0xFF60A5FA),
    'ASSIGNED': Color(0xFFFB923C),
    'IN_PROGRESS': Color(0xFFA78BFA),
    'COMPLETED': Color(0xFF4ADE80),
    'CANCELLED': Color(0xFFF87171),
  };

  static const Map<String, Color> statusBgColors = {
    'REQUESTED': Color(0xFF374151),
    'CONSULTING': Color(0xFF1E3A5F),
    'ASSIGNED': Color(0xFF7C2D12),
    'IN_PROGRESS': Color(0xFF4C1D95),
    'COMPLETED': Color(0xFF14532D),
    'CANCELLED': Color(0xFF7F1D1D),
  };

  static const Map<String, String> statusLabels = {
    'REQUESTED': '접수대기',
    'CONSULTING': '상담중',
    'ASSIGNED': '배정완료',
    'IN_PROGRESS': '진행중',
    'COMPLETED': '완료',
    'CANCELLED': '취소',
  };

  // ─── Category Icons ───
  static const Map<String, String> categoryIcons = {
    'home_repair': '🔧',
    'plumbing': '🔩',
    'cleaning': '🧹',
    'moving': '📦',
    'car_wash': '🚗',
    'appliance': '🔌',
  };

  static const Map<String, String> categoryLabels = {
    'home_repair': '집수리',
    'plumbing': '배관',
    'cleaning': '청소',
    'moving': '짐정리',
    'car_wash': '세차',
    'appliance': '가전수리',
  };

  // ─── Theme Data ───
  static ThemeData get darkTheme => ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    colorScheme: const ColorScheme.dark(
      primary: primary,
      secondary: secondary,
      surface: surface,
      error: error,
      onPrimary: Colors.white,
      onSurface: textPrimary,
    ),
    scaffoldBackgroundColor: background,
    appBarTheme: const AppBarTheme(
      backgroundColor: card,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        color: textPrimary,
        fontSize: 18,
        fontWeight: FontWeight.w700,
      ),
      iconTheme: IconThemeData(color: textSecondary),
    ),
    cardTheme: CardTheme(
      color: surface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: const BorderSide(color: border),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surfaceVariant,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: primary, width: 2),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      hintStyle: const TextStyle(color: textMuted, fontSize: 14),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: Colors.white,
        elevation: 0,
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
      ),
    ),
    bottomNavigationBarTheme: const BottomNavigationBarThemeData(
      backgroundColor: card,
      selectedItemColor: primary,
      unselectedItemColor: textMuted,
      type: BottomNavigationBarType.fixed,
    ),
    dividerTheme: const DividerThemeData(color: border, thickness: 1),
  );
}
