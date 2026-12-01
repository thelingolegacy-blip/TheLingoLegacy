import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

/// Produces tenant/product/resource path references for preview integration.
/// Path construction and a signed-in client session are NOT authorization.
/// Server-side Firestore rules and SAAAE must enforce tenant membership and
/// resource permissions. Rules currently deny all reads and writes.
/// This class intentionally exposes no wallet or balance mutation methods.
class TenantScopedFirestore {
  TenantScopedFirestore({
    FirebaseFirestore? firestore,
    FirebaseAuth? auth,
  })  : _firestore = firestore ?? FirebaseFirestore.instance,
        _auth = auth ?? FirebaseAuth.instance;

  final FirebaseFirestore _firestore;
  final FirebaseAuth _auth;

  CollectionReference<Map<String, dynamic>> resourceCollection({
    required String tenantId,
    required String productId,
    required String resourceType,
  }) {
    final user = _auth.currentUser;
    if (user == null) {
      throw StateError(
          'A signed-in Firebase Authentication session is required.');
    }
    _validateSegment(tenantId, 'tenantId');
    _validateSegment(productId, 'productId');
    _validateSegment(resourceType, 'resourceType');

    return _firestore
        .collection('tenants')
        .doc(tenantId)
        .collection('products')
        .doc(productId)
        .collection(resourceType);
  }

  void _validateSegment(String value, String name) {
    if (value.trim().isEmpty || value.contains('/')) {
      throw ArgumentError.value(
          value, name, 'Must be a non-empty path segment.');
    }
  }
}
Formatted 1 file (1 changed) in 0.00 seconds.
