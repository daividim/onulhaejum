// ═══════════════════════════════════════════
// models/profile.dart
// ═══════════════════════════════════════════

class Profile {
  final String id;
  final String role;
  final String name;
  final String? phone;
  final String? email;
  final String? avatarUrl;
  final bool isApproved;
  final double ratingAvg;
  final int ratingCount;
  final List<String> specialties;
  final String? bio;
  final String? bankName;
  final String? bankAccount;
  final String? address;
  final DateTime createdAt;

  Profile({
    required this.id,
    required this.role,
    required this.name,
    this.phone,
    this.email,
    this.avatarUrl,
    this.isApproved = false,
    this.ratingAvg = 0,
    this.ratingCount = 0,
    this.specialties = const [],
    this.bio,
    this.bankName,
    this.bankAccount,
    this.address,
    required this.createdAt,
  });

  factory Profile.fromJson(Map<String, dynamic> json) => Profile(
    id: json['id'],
    role: json['role'],
    name: json['name'] ?? '',
    phone: json['phone'],
    email: json['email'],
    avatarUrl: json['avatar_url'],
    isApproved: json['is_approved'] ?? false,
    ratingAvg: (json['rating_avg'] ?? 0).toDouble(),
    ratingCount: json['rating_count'] ?? 0,
    specialties: List<String>.from(json['specialties'] ?? []),
    bio: json['bio'],
    bankName: json['bank_name'],
    bankAccount: json['bank_account'],
    address: json['address'],
    createdAt: DateTime.parse(json['created_at']),
  );

  bool get isCustomer => role == 'customer';
  bool get isExpert => role == 'expert';
  bool get isAdmin => role == 'admin';
}

// ═══════════════════════════════════════════
// models/service_request.dart
// ═══════════════════════════════════════════

class ServiceRequest {
  final String id;
  final String customerId;
  final String? expertId;
  final String category;
  final String? title;
  final String description;
  final String address;
  final String? addressDetail;
  final String status;
  final int? estimatedPrice;
  final int? finalPrice;
  final String paymentStatus;
  final DateTime? scheduledDate;
  final String? completionNote;
  final String? cancelReason;
  final DateTime createdAt;
  final DateTime updatedAt;
  // Joined fields
  final String? customerName;
  final String? expertName;
  final List<String> imageUrls;

  ServiceRequest({
    required this.id,
    required this.customerId,
    this.expertId,
    required this.category,
    this.title,
    required this.description,
    required this.address,
    this.addressDetail,
    this.status = 'REQUESTED',
    this.estimatedPrice,
    this.finalPrice,
    this.paymentStatus = 'UNPAID',
    this.scheduledDate,
    this.completionNote,
    this.cancelReason,
    required this.createdAt,
    required this.updatedAt,
    this.customerName,
    this.expertName,
    this.imageUrls = const [],
  });

  factory ServiceRequest.fromJson(Map<String, dynamic> json) => ServiceRequest(
    id: json['id'],
    customerId: json['customer_id'],
    expertId: json['expert_id'],
    category: json['category'],
    title: json['title'],
    description: json['description'],
    address: json['address'],
    addressDetail: json['address_detail'],
    status: json['status'],
    estimatedPrice: json['estimated_price'],
    finalPrice: json['final_price'],
    paymentStatus: json['payment_status'] ?? 'UNPAID',
    scheduledDate: json['scheduled_date'] != null ? DateTime.parse(json['scheduled_date']) : null,
    completionNote: json['completion_note'],
    cancelReason: json['cancel_reason'],
    createdAt: DateTime.parse(json['created_at']),
    updatedAt: DateTime.parse(json['updated_at']),
    customerName: json['customer']?['name'],
    expertName: json['expert']?['name'],
  );

  int get price => finalPrice ?? estimatedPrice ?? 0;
  bool get isCompleted => status == 'COMPLETED';
  bool get isCancelled => status == 'CANCELLED';
  bool get isActive => !isCompleted && !isCancelled;
}

// ═══════════════════════════════════════════
// models/message.dart
// ═══════════════════════════════════════════

class ChatMessage {
  final String id;
  final String roomId;
  final String? senderId;
  final String message;
  final String type; // TEXT, IMAGE, SYSTEM
  final Map<String, dynamic> metadata;
  final DateTime createdAt;
  // Joined
  final String? senderName;
  final String? senderRole;

  ChatMessage({
    required this.id,
    required this.roomId,
    this.senderId,
    required this.message,
    this.type = 'TEXT',
    this.metadata = const {},
    required this.createdAt,
    this.senderName,
    this.senderRole,
  });

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
    id: json['id'],
    roomId: json['room_id'],
    senderId: json['sender_id'],
    message: json['message'],
    type: json['type'] ?? 'TEXT',
    metadata: json['metadata'] ?? {},
    createdAt: DateTime.parse(json['created_at']),
    senderName: json['sender']?['name'],
    senderRole: json['sender']?['role'],
  );

  bool get isSystem => type == 'SYSTEM';
  bool get isImage => type == 'IMAGE';
  bool isMe(String userId) => senderId == userId;
}

// ═══════════════════════════════════════════
// models/review.dart
// ═══════════════════════════════════════════

class Review {
  final String id;
  final String requestId;
  final String customerId;
  final String expertId;
  final int rating;
  final String? comment;
  final DateTime createdAt;

  Review({
    required this.id,
    required this.requestId,
    required this.customerId,
    required this.expertId,
    required this.rating,
    this.comment,
    required this.createdAt,
  });

  factory Review.fromJson(Map<String, dynamic> json) => Review(
    id: json['id'],
    requestId: json['request_id'],
    customerId: json['customer_id'],
    expertId: json['expert_id'],
    rating: json['rating'],
    comment: json['comment'],
    createdAt: DateTime.parse(json['created_at']),
  );
}

// ═══════════════════════════════════════════
// models/settlement.dart
// ═══════════════════════════════════════════

class Settlement {
  final String id;
  final String expertId;
  final String requestId;
  final int totalAmount;
  final int platformFee;
  final int payoutAmount;
  final double feeRate;
  final String status;
  final DateTime? paidAt;
  final DateTime createdAt;

  Settlement({
    required this.id,
    required this.expertId,
    required this.requestId,
    required this.totalAmount,
    required this.platformFee,
    required this.payoutAmount,
    this.feeRate = 20.0,
    this.status = 'PENDING',
    this.paidAt,
    required this.createdAt,
  });

  factory Settlement.fromJson(Map<String, dynamic> json) => Settlement(
    id: json['id'],
    expertId: json['expert_id'],
    requestId: json['request_id'],
    totalAmount: json['total_amount'],
    platformFee: json['platform_fee'],
    payoutAmount: json['payout_amount'],
    feeRate: (json['fee_rate'] ?? 20).toDouble(),
    status: json['status'] ?? 'PENDING',
    paidAt: json['paid_at'] != null ? DateTime.parse(json['paid_at']) : null,
    createdAt: DateTime.parse(json['created_at']),
  );

  bool get isPaid => status == 'PAID';
}
