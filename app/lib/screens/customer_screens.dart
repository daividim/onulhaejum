// ═══════════════════════════════════════════
// screens/auth/login_screen.dart
// ═══════════════════════════════════════════

import 'package:flutter/material.dart';
import '../../config/theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _phoneController = TextEditingController();
  final _otpController = TextEditingController();
  bool _otpSent = false;
  bool _loading = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Text('🛠️', style: TextStyle(fontSize: 64)),
              const SizedBox(height: 16),
              const Text('오늘해줌', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: AppTheme.textPrimary)),
              const SizedBox(height: 8),
              const Text('생활 서비스 플랫폼', style: TextStyle(fontSize: 14, color: AppTheme.textMuted)),
              const SizedBox(height: 48),

              // 전화번호 입력
              TextField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(
                  hintText: '전화번호 입력 (010-xxxx-xxxx)',
                  prefixIcon: const Icon(Icons.phone, color: AppTheme.textMuted),
                  enabled: !_otpSent,
                ),
              ),
              const SizedBox(height: 12),

              if (_otpSent) ...[
                TextField(
                  controller: _otpController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    hintText: '인증번호 6자리 입력',
                    prefixIcon: Icon(Icons.lock_outline, color: AppTheme.textMuted),
                  ),
                ),
                const SizedBox(height: 12),
              ],

              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _loading ? null : (_otpSent ? _verifyOtp : _sendOtp),
                  child: _loading
                      ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                      : Text(_otpSent ? '인증 확인' : '인증번호 받기'),
                ),
              ),

              if (_otpSent)
                TextButton(
                  onPressed: () => setState(() { _otpSent = false; _otpController.clear(); }),
                  child: const Text('전화번호 다시 입력', style: TextStyle(color: AppTheme.textMuted)),
                ),

              const SizedBox(height: 32),
              const Text('※ Supabase Phone OTP 인증', style: TextStyle(fontSize: 11, color: AppTheme.textMuted)),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _sendOtp() async {
    // AuthService.instance.sendOtp(_phoneController.text);
    setState(() { _otpSent = true; });
  }

  Future<void> _verifyOtp() async {
    // AuthService.instance.verifyOtp(_phoneController.text, _otpController.text);
  }
}

// ═══════════════════════════════════════════
// screens/shared/splash_screen.dart
// ═══════════════════════════════════════════

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('🛠️', style: TextStyle(fontSize: 72)),
            SizedBox(height: 16),
            Text('오늘해줌', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppTheme.textPrimary)),
            SizedBox(height: 24),
            CircularProgressIndicator(strokeWidth: 2),
          ],
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/home_screen.dart - 고객 홈
// ═══════════════════════════════════════════

class CustomerHomeScreen extends StatefulWidget {
  const CustomerHomeScreen({super.key});
  @override State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          _CustomerHomePage(),
          _CustomerRequestListPage(),
          _CustomerProfilePage(),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) => setState(() => _currentIndex = i),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home_rounded), label: '홈'),
          BottomNavigationBarItem(icon: Icon(Icons.list_alt_rounded), label: '내 요청'),
          BottomNavigationBarItem(icon: Icon(Icons.person_rounded), label: '내 정보'),
        ],
      ),
    );
  }
}

// ─── 고객 홈 (카테고리 선택) ───
class _CustomerHomePage extends StatelessWidget {
  const _CustomerHomePage();

  @override
  Widget build(BuildContext context) {
    final categories = AppTheme.categoryLabels.entries.toList();

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 12),
            const Text('오늘해줌 🛠️', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            const Text('어떤 도움이 필요하세요?', style: TextStyle(fontSize: 14, color: AppTheme.textSecondary)),
            const SizedBox(height: 24),

            Expanded(
              child: GridView.builder(
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2, mainAxisSpacing: 14, crossAxisSpacing: 14, childAspectRatio: 1.3,
                ),
                itemCount: categories.length,
                itemBuilder: (context, i) {
                  final cat = categories[i];
                  final icon = AppTheme.categoryIcons[cat.key] ?? '🔧';
                  return InkWell(
                    borderRadius: BorderRadius.circular(14),
                    onTap: () {
                      Navigator.push(context, MaterialPageRoute(
                        builder: (_) => RequestFormScreen(category: cat.key),
                      ));
                    },
                    child: Container(
                      decoration: BoxDecoration(
                        color: AppTheme.surface,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: AppTheme.border),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(icon, style: const TextStyle(fontSize: 36)),
                          const SizedBox(height: 10),
                          Text(cat.value, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/request_form_screen.dart - 요청 접수
// ═══════════════════════════════════════════

class RequestFormScreen extends StatefulWidget {
  final String category;
  const RequestFormScreen({super.key, required this.category});
  @override State<RequestFormScreen> createState() => _RequestFormScreenState();
}

class _RequestFormScreenState extends State<RequestFormScreen> {
  final _descController = TextEditingController();
  final _addressController = TextEditingController();
  DateTime? _scheduledDate;
  bool _loading = false;

  @override
  Widget build(BuildContext context) {
    final catLabel = AppTheme.categoryLabels[widget.category] ?? widget.category;
    final catIcon = AppTheme.categoryIcons[widget.category] ?? '🔧';

    return Scaffold(
      appBar: AppBar(title: Text('$catIcon $catLabel 요청')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 카테고리 표시
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.surface,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.border),
              ),
              child: Row(children: [
                Text(catIcon, style: const TextStyle(fontSize: 32)),
                const SizedBox(width: 12),
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(catLabel, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                  const Text('서비스를 선택하셨습니다', style: TextStyle(fontSize: 12, color: AppTheme.textMuted)),
                ]),
              ]),
            ),
            const SizedBox(height: 24),

            // 설명
            const Text('상세 설명 *', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            TextField(
              controller: _descController,
              maxLines: 4,
              decoration: const InputDecoration(hintText: '어떤 작업이 필요한지 자세히 설명해주세요'),
            ),
            const SizedBox(height: 20),

            // 주소
            const Text('주소 *', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            TextField(
              controller: _addressController,
              decoration: const InputDecoration(hintText: '작업 장소 주소를 입력해주세요'),
            ),
            const SizedBox(height: 20),

            // 희망 날짜
            const Text('희망 날짜', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            InkWell(
              onTap: () async {
                final date = await showDatePicker(
                  context: context,
                  initialDate: DateTime.now().add(const Duration(days: 1)),
                  firstDate: DateTime.now(),
                  lastDate: DateTime.now().add(const Duration(days: 30)),
                );
                if (date != null) setState(() => _scheduledDate = date);
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                decoration: BoxDecoration(
                  color: AppTheme.surfaceVariant,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Row(children: [
                  const Icon(Icons.calendar_today, color: AppTheme.textMuted, size: 18),
                  const SizedBox(width: 12),
                  Text(
                    _scheduledDate != null
                        ? '${_scheduledDate!.year}.${_scheduledDate!.month}.${_scheduledDate!.day}'
                        : '날짜를 선택해주세요 (선택)',
                    style: TextStyle(color: _scheduledDate != null ? AppTheme.textPrimary : AppTheme.textMuted, fontSize: 14),
                  ),
                ]),
              ),
            ),
            const SizedBox(height: 20),

            // 사진 첨부
            const Text('사진 첨부', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            InkWell(
              onTap: () {
                // ImagePicker 연동
              },
              child: Container(
                height: 100,
                decoration: BoxDecoration(
                  color: AppTheme.surfaceVariant,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.border, style: BorderStyle.solid),
                ),
                child: const Center(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.camera_alt_outlined, color: AppTheme.textMuted, size: 28),
                    SizedBox(height: 6),
                    Text('사진 추가 (선택)', style: TextStyle(fontSize: 12, color: AppTheme.textMuted)),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 32),

            // 제출 버튼
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed: _loading ? null : _submitRequest,
                child: _loading
                    ? const CircularProgressIndicator(strokeWidth: 2, color: Colors.white)
                    : const Text('요청 접수하기', style: TextStyle(fontSize: 16)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _submitRequest() async {
    if (_descController.text.isEmpty || _addressController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('설명과 주소를 입력해주세요')),
      );
      return;
    }
    setState(() => _loading = true);
    // RequestService.instance.createRequest(...)
    // Navigator.pop + 성공 알림
    setState(() => _loading = false);
  }
}

// ═══════════════════════════════════════════
// screens/customer/request_list_screen.dart
// ═══════════════════════════════════════════

class _CustomerRequestListPage extends StatelessWidget {
  const _CustomerRequestListPage();

  @override
  Widget build(BuildContext context) {
    // 실제로는 RequestService.instance.getMyRequests() 사용
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 12),
            const Text('내 요청', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
            const SizedBox(height: 20),

            // 탭 필터
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(children: [
                _FilterChip(label: '전체', selected: true),
                _FilterChip(label: '진행중', selected: false),
                _FilterChip(label: '완료', selected: false),
              ]),
            ),
            const SizedBox(height: 16),

            // 요청 목록 (샘플)
            Expanded(
              child: ListView.builder(
                itemCount: 5,
                itemBuilder: (context, i) => _RequestCard(
                  category: ['home_repair', 'cleaning', 'car_wash', 'plumbing', 'moving'][i % 5],
                  description: ['화장실 수전 교체', '에어컨 청소', 'SUV 세차', '싱크대 누수', '이사 짐정리'][i % 5],
                  status: ['REQUESTED', 'CONSULTING', 'IN_PROGRESS', 'COMPLETED', 'ASSIGNED'][i % 5],
                  date: '2/1${i} 09:${i}0',
                  onTap: () {
                    Navigator.push(context, MaterialPageRoute(
                      builder: (_) => const RequestDetailScreen(),
                    ));
                  },
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool selected;
  const _FilterChip({required this.label, required this.selected});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: selected,
        selectedColor: AppTheme.primary,
        backgroundColor: AppTheme.surfaceVariant,
        labelStyle: TextStyle(color: selected ? Colors.white : AppTheme.textSecondary, fontSize: 13),
        side: BorderSide(color: selected ? AppTheme.primary : AppTheme.border),
      ),
    );
  }
}

class _RequestCard extends StatelessWidget {
  final String category, description, status, date;
  final VoidCallback? onTap;
  const _RequestCard({required this.category, required this.description, required this.status, required this.date, this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(children: [
            Text(AppTheme.categoryIcons[category] ?? '🔧', style: const TextStyle(fontSize: 28)),
            const SizedBox(width: 14),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(description, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
              const SizedBox(height: 4),
              Text(date, style: const TextStyle(fontSize: 12, color: AppTheme.textMuted)),
            ])),
            _StatusBadge(status: status),
          ]),
        ),
      ),
    );
  }
}

class _StatusBadge extends StatelessWidget {
  final String status;
  const _StatusBadge({required this.status});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: AppTheme.statusBgColors[status],
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        AppTheme.statusLabels[status] ?? status,
        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppTheme.statusColors[status]),
      ),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/request_detail_screen.dart
// ═══════════════════════════════════════════

class RequestDetailScreen extends StatelessWidget {
  const RequestDetailScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('요청 상세')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 상태 타임라인
            const _StatusTimeline(currentStatus: 'IN_PROGRESS'),
            const SizedBox(height: 24),

            // 기본 정보
            _InfoSection(title: '요청 정보', items: const [
              ['카테고리', '🔧 집수리'],
              ['설명', '화장실 수전 교체 필요합니다'],
              ['주소', '부산시 해운대구 우동 123-4'],
              ['희망날짜', '2026.02.20'],
            ]),
            const SizedBox(height: 16),

            // 전문가 정보
            _InfoSection(title: '배정 전문가', items: const [
              ['이름', '김철수'],
              ['평점', '★ 4.8'],
            ]),
            const SizedBox(height: 16),

            // 금액
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.surface,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.border),
              ),
              child: const Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Text('견적 금액', style: TextStyle(color: AppTheme.textSecondary)),
                Text('150,000원', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppTheme.primary)),
              ]),
            ),
            const SizedBox(height: 24),

            // 채팅 버튼
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const ChatScreen()));
                },
                icon: const Icon(Icons.chat_bubble_outline),
                label: const Text('채팅하기'),
              ),
            ),
            const SizedBox(height: 12),

            // 리뷰 작성 (완료 시)
            SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                onPressed: () {
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const ReviewScreen()));
                },
                icon: const Icon(Icons.star_outline),
                label: const Text('리뷰 작성'),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: AppTheme.warning),
                  foregroundColor: AppTheme.warning,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StatusTimeline extends StatelessWidget {
  final String currentStatus;
  const _StatusTimeline({required this.currentStatus});

  @override
  Widget build(BuildContext context) {
    final steps = ['REQUESTED', 'CONSULTING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];
    final currentIdx = steps.indexOf(currentStatus);

    return Column(children: steps.asMap().entries.map((e) {
      final i = e.key;
      final status = e.value;
      final isActive = i <= currentIdx;
      final isCurrent = status == currentStatus;
      final color = isActive ? (AppTheme.statusColors[status] ?? AppTheme.textMuted) : AppTheme.textMuted;

      return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Column(children: [
          Container(
            width: 28, height: 28,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: isActive ? AppTheme.statusBgColors[status] : AppTheme.surfaceVariant,
              border: Border.all(color: color, width: 2),
            ),
            child: Center(child: isActive
                ? const Icon(Icons.check, size: 14, color: Colors.white)
                : Text('${i + 1}', style: TextStyle(fontSize: 11, color: color, fontWeight: FontWeight.w600))),
          ),
          if (i < steps.length - 1)
            Container(width: 2, height: 28, color: isActive ? color.withOpacity(0.4) : AppTheme.border),
        ]),
        const SizedBox(width: 12),
        Padding(
          padding: const EdgeInsets.only(top: 4),
          child: Text(
            AppTheme.statusLabels[status] ?? status,
            style: TextStyle(fontSize: 14, color: isActive ? AppTheme.textPrimary : AppTheme.textMuted, fontWeight: isCurrent ? FontWeight.w600 : FontWeight.w400),
          ),
        ),
      ]);
    }).toList());
  }
}

class _InfoSection extends StatelessWidget {
  final String title;
  final List<List<String>> items;
  const _InfoSection({required this.title, required this.items});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppTheme.border),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppTheme.primary)),
        const SizedBox(height: 12),
        ...items.map((item) => Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(width: 80, child: Text(item[0], style: const TextStyle(fontSize: 13, color: AppTheme.textMuted))),
            Expanded(child: Text(item[1], style: const TextStyle(fontSize: 13))),
          ]),
        )),
      ]),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/chat_screen.dart
// ═══════════════════════════════════════════

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});
  @override State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _msgController = TextEditingController();
  final _scrollController = ScrollController();
  final List<Map<String, dynamic>> _messages = [
    {'role': 'system', 'text': '새 요청이 접수되었습니다.', 'time': '09:00'},
    {'role': 'admin', 'text': '접수 확인했습니다. 확인 후 안내드리겠습니다.', 'time': '09:05'},
    {'role': 'customer', 'text': '네 감사합니다!', 'time': '09:07'},
    {'role': 'admin', 'text': '전문가 배정 완료했습니다.', 'time': '09:30'},
    {'role': 'expert', 'text': '안녕하세요, 내일 오전 방문 가능합니다.', 'time': '09:45'},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('채팅'),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            child: const Row(children: [
              CircleAvatar(radius: 4, backgroundColor: AppTheme.success),
              SizedBox(width: 6),
              Text('실시간', style: TextStyle(fontSize: 12, color: AppTheme.success)),
            ]),
          ),
        ],
      ),
      body: Column(children: [
        // 메시지 목록
        Expanded(
          child: ListView.builder(
            controller: _scrollController,
            padding: const EdgeInsets.all(16),
            itemCount: _messages.length,
            itemBuilder: (context, i) {
              final msg = _messages[i];
              return _ChatBubble(
                role: msg['role'],
                text: msg['text'],
                time: msg['time'],
                isMe: msg['role'] == 'customer', // 고객 앱 기준
              );
            },
          ),
        ),

        // 입력창
        Container(
          padding: const EdgeInsets.all(12),
          decoration: const BoxDecoration(
            color: AppTheme.card,
            border: Border(top: BorderSide(color: AppTheme.border)),
          ),
          child: Row(children: [
            IconButton(
              icon: const Icon(Icons.image_outlined, color: AppTheme.textMuted),
              onPressed: () {},
            ),
            Expanded(
              child: TextField(
                controller: _msgController,
                decoration: const InputDecoration(
                  hintText: '메시지 입력...',
                  border: InputBorder.none,
                  contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                ),
              ),
            ),
            IconButton(
              icon: const Icon(Icons.send_rounded, color: AppTheme.primary),
              onPressed: () {
                if (_msgController.text.isNotEmpty) {
                  setState(() {
                    _messages.add({'role': 'customer', 'text': _msgController.text, 'time': 'now'});
                    _msgController.clear();
                  });
                }
              },
            ),
          ]),
        ),
      ]),
    );
  }
}

class _ChatBubble extends StatelessWidget {
  final String role, text, time;
  final bool isMe;
  const _ChatBubble({required this.role, required this.text, required this.time, required this.isMe});

  @override
  Widget build(BuildContext context) {
    if (role == 'system') {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Center(
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            decoration: BoxDecoration(color: AppTheme.surfaceVariant, borderRadius: BorderRadius.circular(12)),
            child: Text(text, style: const TextStyle(fontSize: 12, color: AppTheme.textMuted)),
          ),
        ),
      );
    }

    final roleLabels = {'admin': '관리자', 'expert': '전문가', 'customer': '나'};
    final roleColors = {'admin': AppTheme.primary, 'expert': AppTheme.warning, 'customer': AppTheme.success};

    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: isMe ? CrossAxisAlignment.end : CrossAxisAlignment.start,
        children: [
          Text(roleLabels[role] ?? role, style: TextStyle(fontSize: 11, color: roleColors[role], fontWeight: FontWeight.w600)),
          const SizedBox(height: 3),
          Container(
            constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.72),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: isMe ? const Color(0xFF1E3A5F) : AppTheme.surfaceVariant,
              borderRadius: BorderRadius.only(
                topLeft: const Radius.circular(12), topRight: const Radius.circular(12),
                bottomLeft: Radius.circular(isMe ? 12 : 2),
                bottomRight: Radius.circular(isMe ? 2 : 12),
              ),
            ),
            child: Text(text, style: const TextStyle(fontSize: 14, height: 1.4)),
          ),
          const SizedBox(height: 2),
          Text(time, style: const TextStyle(fontSize: 10, color: AppTheme.textMuted)),
        ],
      ),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/review_screen.dart
// ═══════════════════════════════════════════

class ReviewScreen extends StatefulWidget {
  const ReviewScreen({super.key});
  @override State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  int _rating = 5;
  final _commentController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('리뷰 작성')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(children: [
          const Text('서비스는 어떠셨나요?', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
          const SizedBox(height: 24),

          // 별점
          Row(mainAxisAlignment: MainAxisAlignment.center, children: List.generate(5, (i) =>
            GestureDetector(
              onTap: () => setState(() => _rating = i + 1),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6),
                child: Icon(
                  i < _rating ? Icons.star_rounded : Icons.star_outline_rounded,
                  size: 44,
                  color: i < _rating ? AppTheme.warning : AppTheme.textMuted,
                ),
              ),
            ),
          )),
          const SizedBox(height: 8),
          Text('$_rating / 5', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppTheme.warning)),
          const SizedBox(height: 24),

          TextField(
            controller: _commentController,
            maxLines: 4,
            decoration: const InputDecoration(hintText: '후기를 남겨주세요 (선택)'),
          ),
          const Spacer(),

          SizedBox(
            width: double.infinity,
            height: 52,
            child: ElevatedButton(
              onPressed: () {
                // ReviewService.instance.createReview(...)
                Navigator.pop(context);
              },
              child: const Text('리뷰 제출', style: TextStyle(fontSize: 16)),
            ),
          ),
        ]),
      ),
    );
  }
}

// ═══════════════════════════════════════════
// screens/customer/profile_screen.dart
// ═══════════════════════════════════════════

class _CustomerProfilePage extends StatelessWidget {
  const _CustomerProfilePage();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const SizedBox(height: 12),
          const Text('내 정보', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
          const SizedBox(height: 24),

          // 프로필 카드
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppTheme.surface,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppTheme.border),
            ),
            child: const Row(children: [
              CircleAvatar(radius: 28, backgroundColor: AppTheme.primary,
                child: Text('홍', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: Colors.white))),
              SizedBox(width: 16),
              Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('홍길동', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                SizedBox(height: 4),
                Text('010-9876-5432', style: TextStyle(fontSize: 13, color: AppTheme.textSecondary)),
              ]),
            ]),
          ),
          const SizedBox(height: 16),

          // 메뉴 항목
          _ProfileMenuItem(icon: Icons.notifications_outlined, label: '알림 설정'),
          _ProfileMenuItem(icon: Icons.help_outline, label: '고객센터'),
          _ProfileMenuItem(icon: Icons.info_outline, label: '앱 정보'),
          const Spacer(),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () {
                // AuthService.instance.signOut();
              },
              style: OutlinedButton.styleFrom(
                side: const BorderSide(color: AppTheme.error),
                foregroundColor: AppTheme.error,
              ),
              child: const Text('로그아웃'),
            ),
          ),
        ]),
      ),
    );
  }
}

class _ProfileMenuItem extends StatelessWidget {
  final IconData icon;
  final String label;
  const _ProfileMenuItem({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: Icon(icon, color: AppTheme.textSecondary),
        title: Text(label, style: const TextStyle(fontSize: 14)),
        trailing: const Icon(Icons.chevron_right, color: AppTheme.textMuted, size: 20),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        tileColor: AppTheme.surface,
        onTap: () {},
      ),
    );
  }
}
