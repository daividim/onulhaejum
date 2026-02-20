import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:firebase_core/firebase_core.dart';
import 'config/supabase_config.dart';
import 'config/theme.dart';
import 'services/push_service.dart';
import 'services/auth_service.dart';
import 'screens/shared/splash_screen.dart';
import 'screens/auth/login_screen.dart';
import 'screens/customer/home_screen.dart' as customer;
import 'screens/expert/home_screen.dart' as expert;

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 세로 모드 고정
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);

  // Supabase 초기화
  await Supabase.initialize(
    url: SupabaseConfig.url,
    anonKey: SupabaseConfig.anonKey,
  );

  // Firebase 초기화
  await Firebase.initializeApp();

  // FCM 초기화
  await PushService.instance.initialize();

  runApp(const OnulHaejumApp());
}

class OnulHaejumApp extends StatelessWidget {
  const OnulHaejumApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '오늘해줌',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      home: const AuthGate(),
    );
  }
}

/// 인증 상태에 따라 화면 분기
class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  bool _isLoading = true;
  Session? _session;

  @override
  void initState() {
    super.initState();
    _checkAuth();

    // 인증 상태 변화 리스닝
    Supabase.instance.client.auth.onAuthStateChange.listen((data) {
      setState(() => _session = data.session);
    });
  }

  Future<void> _checkAuth() async {
    await Future.delayed(const Duration(seconds: 2)); // 스플래시
    final session = Supabase.instance.client.auth.currentSession;
    if (mounted) {
      setState(() {
        _session = session;
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) return const SplashScreen();
    if (_session == null) return const LoginScreen();

    // role에 따라 화면 분기
    return FutureBuilder<String?>(
      future: AuthService.instance.getUserRole(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const SplashScreen();
        }
        final role = snapshot.data;
        if (role == 'expert') return const expert.ExpertHomeScreen();
        return const customer.CustomerHomeScreen();
      },
    );
  }
}
