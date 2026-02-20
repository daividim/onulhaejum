// ═══════════════════════════════════════════
// screens/expert/home_screen.dart - 전문가 홈
// ═══════════════════════════════════════════

import 'package:flutter/material.dart';
import '../../config/theme.dart';

class ExpertHomeScreen extends StatefulWidget {
  const ExpertHomeScreen({super.key});
  @override State<ExpertHomeScreen> createState() => _ExpertHomeScreenState();
}

class _ExpertHomeScreenState extends State<ExpertHomeScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          _ExpertJobsPage(),
          _ExpertSettlementPage(),
          _ExpertProfilePage(),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (i) => setState(() => _currentIndex = i),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.work_outline_rounded), label: '내 작업'),
          BottomNavigationBarItem(icon: Icon(Icons.account_balance_wallet_outlined), label: '정산'),
          BottomNavigationBarItem(icon: Icon(Icons.person_rounded), label: '내 정보'),
        ],
      ),
    );
  }
}

// ─── 전문가 작업 목록 ───
class _ExpertJobsPage extends StatelessWidget {
  const _ExpertJobsPage();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 12),
            const Row(children: [
              Text('내 작업', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
              Spacer(),
              Icon(Icons.notifications_outlined, color: AppTheme.textSecondary),
            ]),
            const SizedBox(height: 20),

            // KPI 요약
            Row(children: [
              _MiniKPI(label: '진행중', value: '3', color: AppTheme.purple),
              const SizedBox(width: 10),
              _MiniKPI(label: '이번달 완료', value: '12', color: AppTheme.success),
              const SizedBox(width: 10),
              _MiniKPI(label: '평점', value: '4.8', color: AppTheme.warning),
            ]),
            const SizedBox(height: 20),

            // 탭
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(children: [
                _FilterChip(label: '배정됨', selected: true),
                _FilterChip(label: '진행중', selected: false),
                _FilterChip(label: '완료', selected: false),
              ]),
            ),
            const SizedBox(height: 16),

            // 작업 목록
            Expanded(
              child: ListView.builder(
                itemCount: 5,
                itemBuilder: (context, i) => _JobCard(
                  category: ['home_repair', 'plumbing', 'cleaning', 'appliance', 'car_wash'][i % 5],
                  description: ['화장실 수전 교체', '싱크대 누수 수리', '에어컨 청소', '세탁기 수리', 'SUV 세차'][i % 5],
                  customerName: ['홍길동', '김서현', '이준호', '박소연', '최태영'][i % 5],
                  status: ['ASSIGNED', 'ASSIGNED', 'IN_PROGRESS', 'IN_PROGRESS', 'COMPLETED'][i % 5],
                  address: '부산시 해운대구',
                  price: '${(i + 1) * 5}0,000원',
                  onTap: () {
                    Navigator.push(context, MaterialPageRoute(
                      builder: (_) => JobDetailScreen(
                        status: ['ASSIGNED', 'ASSIGNED', 'IN_PROGRESS', 'IN_PROGRESS', 'COMPLETED'][i % 5],
                      ),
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

class _MiniKPI extends StatelessWidget {
  final String label, value;
  final Color color;
  const _MiniKPI({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppTheme.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppTheme.border),
        ),
        child: Column(children: [
          Text(value, style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: color)),
          const SizedBox(height: 4),
          Text(label, style: const TextStyle(fontSize: 11, color: AppTheme.textMuted)),
        ]),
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

class _JobCard extends StatelessWidget {
  final String category, description, customerName, status, address, price;
  final VoidCallback? onTap;
  const _JobCard({required this.category, required this.description, required this.customerName, required this.status, required this.address, required this.price, this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Text(AppTheme.categoryIcons[category] ?? '🔧', style: const TextStyle(fontSize: 24)),
              const SizedBox(width: 10),
              Expanded(child: Text(description, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600))),
              _StatusBadge(status: status),
            ]),
            const SizedBox(height: 10),
            Row(children: [
              const Icon(Icons.person_outline, size: 14, color: AppTheme.textMuted),
              const SizedBox(width: 4),
              Text(customerName, style: const TextStyle(fontSize: 12, color: AppTheme.textSecondary)),
              const SizedBox(width: 14),
              const Icon(Icons.location_on_outlined, size: 14, color: AppTheme.textMuted),
              const SizedBox(width: 4),
              Text(address, style: const TextStyle(fontSize: 12, color: AppTheme.textSecondary)),
              const Spacer(),
              Text(price, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppTheme.primary)),
            ]),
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
// screens/expert/job_detail_screen.dart - 작업 상세
// ═══════════════════════════════════════════

class JobDetailScreen extends StatefulWidget {
  final String status;
  const JobDetailScreen({super.key, this.status = 'ASSIGNED'});
  @override State<JobDetailScreen> createState() => _JobDetailScreenState();
}

class _JobDetailScreenState extends State<JobDetailScreen> {
  late String _status;

  @override
  void initState() {
    super.initState();
    _status = widget.status;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('작업 상세')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          // 상태
          Center(child: _StatusBadge(status: _status)),
          const SizedBox(height: 20),

          // 고객 정보
          _DetailSection(title: '고객 정보', children: [
            _DetailRow('고객명', '홍길동'),
            _DetailRow('연락처', '010-9876-5432'),
            _DetailRow('주소', '부산시 해운대구 우동 123-4'),
          ]),
          const SizedBox(height: 14),

          // 작업 내용
          _DetailSection(title: '작업 내용', children: [
            _DetailRow('카테고리', '🔧 집수리'),
            _DetailRow('설명', '화장실 수전 교체 필요합니다'),
            _DetailRow('희망날짜', '2026.02.20'),
            _DetailRow('금액', '150,000원'),
          ]),
          const SizedBox(height: 24),

          // 액션 버튼들
          if (_status == 'ASSIGNED') ...[
            // 수락 / 거절
            Row(children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () {
                    // 거절 처리
                    Navigator.pop(context);
                  },
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppTheme.error),
                    foregroundColor: AppTheme.error,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  child: const Text('거절'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                flex: 2,
                child: ElevatedButton(
                  onPressed: () {
                    setState(() => _status = 'IN_PROGRESS');
                    // RequestService.instance.updateStatus(requestId, 'IN_PROGRESS');
                  },
                  style: ElevatedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 14)),
                  child: const Text('수락 및 작업 시작'),
                ),
              ),
            ]),
          ],

          if (_status == 'IN_PROGRESS') ...[
            // 완료 사진 업로드
            InkWell(
              onTap: () {
                // ImagePicker로 완료 사진 촬영
              },
              child: Container(
                height: 100,
                decoration: BoxDecoration(
                  color: AppTheme.surfaceVariant,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.border),
                ),
                child: const Center(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.camera_alt, color: AppTheme.warning, size: 28),
                    SizedBox(height: 6),
                    Text('완료 사진 촬영 (필수)', style: TextStyle(fontSize: 13, color: AppTheme.warning, fontWeight: FontWeight.w600)),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed: () {
                  setState(() => _status = 'COMPLETED');
                  // RequestService.instance.updateStatus(requestId, 'COMPLETED');
                },
                style: ElevatedButton.styleFrom(backgroundColor: AppTheme.success),
                child: const Text('작업 완료', style: TextStyle(fontSize: 16)),
              ),
            ),
          ],

          if (_status == 'COMPLETED')
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppTheme.statusBgColors['COMPLETED'],
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(children: [
                Icon(Icons.check_circle, color: AppTheme.statusColors['COMPLETED'], size: 48),
                const SizedBox(height: 8),
                Text('작업 완료', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppTheme.statusColors['COMPLETED'])),
              ]),
            ),

          const SizedBox(height: 16),
          // 채팅 버튼
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () {
                // 채팅 화면 이동
              },
              icon: const Icon(Icons.chat_bubble_outline),
              label: const Text('고객과 채팅'),
            ),
          ),
        ]),
      ),
    );
  }
}

class _DetailSection extends StatelessWidget {
  final String title;
  final List<Widget> children;
  const _DetailSection({required this.title, required this.children});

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
        ...children,
      ]),
    );
  }
}

class _DetailRow extends StatelessWidget {
  final String label, value;
  const _DetailRow(this.label, this.value);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SizedBox(width: 80, child: Text(label, style: const TextStyle(fontSize: 13, color: AppTheme.textMuted))),
        Expanded(child: Text(value, style: const TextStyle(fontSize: 13))),
      ]),
    );
  }
}

// ═══════════════════════════════════════════
// screens/expert/settlement_screen.dart - 정산 조회
// ═══════════════════════════════════════════

class _ExpertSettlementPage extends StatelessWidget {
  const _ExpertSettlementPage();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const SizedBox(height: 12),
          const Text('정산', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
          const SizedBox(height: 20),

          // 정산 요약
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppTheme.surface,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: AppTheme.border),
            ),
            child: Column(children: [
              const Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Text('정산 대기', style: TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
                Text('480,000원', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: AppTheme.warning)),
              ]),
              const Divider(height: 24),
              Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                _SummaryItem(label: '이번달 수익', value: '1,200,000원', color: AppTheme.success),
                _SummaryItem(label: '총 수익', value: '5,400,000원', color: AppTheme.primary),
              ]),
            ]),
          ),
          const SizedBox(height: 20),

          const Text('정산 내역', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 12),

          // 정산 목록
          Expanded(
            child: ListView.builder(
              itemCount: 8,
              itemBuilder: (context, i) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppTheme.surface,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Row(children: [
                  Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(['집수리', '청소', '세차', '배관수리'][i % 4], style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500)),
                    const SizedBox(height: 4),
                    Text('2/1${8 - i}', style: const TextStyle(fontSize: 12, color: AppTheme.textMuted)),
                  ])),
                  Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                    Text('${(i + 1) * 4}0,000원', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(
                        color: i < 3 ? AppTheme.statusBgColors['ASSIGNED'] : AppTheme.statusBgColors['COMPLETED'],
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        i < 3 ? '대기' : '지급완료',
                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: i < 3 ? AppTheme.warning : AppTheme.success),
                      ),
                    ),
                  ]),
                ]),
              ),
            ),
          ),
        ]),
      ),
    );
  }
}

class _SummaryItem extends StatelessWidget {
  final String label, value;
  final Color color;
  const _SummaryItem({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.textMuted)),
      const SizedBox(height: 4),
      Text(value, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: color)),
    ]);
  }
}

// ═══════════════════════════════════════════
// screens/expert/profile_screen.dart - 전문가 프로필
// ═══════════════════════════════════════════

class _ExpertProfilePage extends StatelessWidget {
  const _ExpertProfilePage();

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
            child: Row(children: [
              const CircleAvatar(radius: 28, backgroundColor: AppTheme.warning,
                child: Text('김', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: Colors.white))),
              const SizedBox(width: 16),
              const Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('김철수', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                SizedBox(height: 4),
                Text('010-1234-5678', style: TextStyle(fontSize: 13, color: AppTheme.textSecondary)),
                SizedBox(height: 4),
                Row(children: [
                  Icon(Icons.star_rounded, size: 16, color: AppTheme.warning),
                  SizedBox(width: 4),
                  Text('4.8', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppTheme.warning)),
                  Text(' (32건)', style: TextStyle(fontSize: 12, color: AppTheme.textMuted)),
                ]),
              ])),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(color: AppTheme.statusBgColors['COMPLETED'], borderRadius: BorderRadius.circular(6)),
                child: Text('승인됨', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppTheme.statusColors['COMPLETED'])),
              ),
            ]),
          ),
          const SizedBox(height: 14),

          // 전문분야
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.surface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppTheme.border),
            ),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('전문 분야', style: TextStyle(fontSize: 13, color: AppTheme.textMuted)),
              const SizedBox(height: 8),
              Wrap(spacing: 8, children: ['🔧 집수리', '🔩 배관'].map((s) => Chip(
                label: Text(s, style: const TextStyle(fontSize: 12)),
                backgroundColor: AppTheme.surfaceVariant,
                side: const BorderSide(color: AppTheme.border),
              )).toList()),
            ]),
          ),
          const SizedBox(height: 14),

          // 메뉴
          _ProfileMenuItem(icon: Icons.edit_outlined, label: '프로필 수정'),
          _ProfileMenuItem(icon: Icons.account_balance_outlined, label: '계좌 정보'),
          _ProfileMenuItem(icon: Icons.notifications_outlined, label: '알림 설정'),
          _ProfileMenuItem(icon: Icons.help_outline, label: '고객센터'),
          const Spacer(),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () {},
              style: OutlinedButton.styleFrom(side: const BorderSide(color: AppTheme.error), foregroundColor: AppTheme.error),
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
