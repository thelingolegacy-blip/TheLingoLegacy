import 'dart:convert';
import 'dart:io';

import 'package:lingoslots_deluxe_engine/lingoslots_deluxe_engine.dart';
import 'package:test/test.dart';

void main() {
  final vectorsFile = File('../contracts/scoring-vectors-v2.1.json');
  final vectors = jsonDecode(vectorsFile.readAsStringSync()) as Map<String, dynamic>;

  group('shared guess vectors', () {
    for (final vector in vectors['guess_vectors'] as List<dynamic>) {
      test(vector['id'] as String, () {
        expect(
          evaluateGuess(vector['answer'], vector['guess']),
          equals(vector['expected_feedback']),
        );
      });
    }
  });

  group('shared score vectors', () {
    for (final vector in vectors['vectors'] as List<dynamic>) {
      test(vector['id'] as String, () {
        expect(
          scoreRound(vector['rows'], vector['solved']),
          equals(vector['expected_score']),
        );
      });
    }
  });

  test('rejects malformed score rows and solved-state mismatch', () {
    expect(() => scoreRound(null, false), throwsArgumentError);
    expect(() => scoreRound([], false), throwsArgumentError);
    expect(() => scoreRound([
      {'word': 'crane', 'feedback': ['absent', 'absent', 'absent', 'absent', 'absent']}
    ], false), throwsArgumentError);
    expect(() => scoreRound([
      {'word': 'CRANE', 'feedback': ['absent', 'absent', 'absent', 'absent', 'unknown']}
    ], false), throwsArgumentError);
    expect(() => scoreRound([
      {'word': 'LINGO', 'feedback': ['correct', 'correct', 'correct', 'correct', 'correct']}
    ], false), throwsArgumentError);
  });
}
