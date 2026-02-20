// ═══════════════════════════════════════════
// config/supabase_config.dart
// ═══════════════════════════════════════════

class SupabaseConfig {
  static const String url = 'https://YOUR_PROJECT_ID.supabase.co';
  static const String anonKey = 'YOUR_ANON_KEY';
  
  // ※ 실제 배포 시 환경변수 또는 --dart-define으로 주입
  // flutter run --dart-define=SUPABASE_URL=https://...
}
