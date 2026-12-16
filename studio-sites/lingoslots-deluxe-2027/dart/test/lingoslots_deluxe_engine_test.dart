import 'dart:convert';
import 'dart:io';

import 'package:lingoslots_deluxe_engine/lingoslots_deluxe_engine.dart';
import 'package:test/test.dart';

void main() {
  final vectorsFile = File('../contracts/scoring-vectors-v2.1.json');
  final vectors = jsonDecode(vectorsFile.readAsStringSync()) as Map<String, dynamic>;

  final malformedVectorsFile = File('../contracts/scoring-malformed-vectors-v2.2.json');
  final malformedVectors = jsonDecode(malformedVectorsFile.readAsStringSync()) as Map<String, dynamic>;

  group('shared JSON-representable malformed scoring corpus', () {
    expect(malformedVectors['contract_version'], equals('2.2.0'));
    for (final vector in malformedVectors['cases'] as List<dynamic>) {
      test(vector['id'] as String, () {
        expect(
          () => scoreRound(vector['rows'], vector['solved']),
          throwsArgumentError,
        );
      });
    }
  });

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

  group('malformed score-row parity cases', () {
    final absent = ['absent', 'absent', 'absent', 'absent', 'absent'];

    test('rejects null, empty, and over-limit row containers', () {
      expect(() => scoreRound(null, false), throwsArgumentError);
      expect(() => scoreRound([], false), throwsArgumentError);
      expect(
        () => scoreRound(List.generate(7, (_) => {'word': 'CRANE', 'feedback': absent}), false),
        throwsArgumentError,
      );
    });

    test('rejects non-map rows and missing or extra row fields', () {
      expect(() => scoreRound([null], false), throwsArgumentError);
      expect(() => scoreRound([['CRANE', absent]], false), throwsArgumentError);
      expect(() => scoreRound([{'word': 'CRANE'}], false), throwsArgumentError);
      expect(() => scoreRound([{'feedback': absent}], false), throwsArgumentError);
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': absent, 'extra': true}], false),
        throwsArgumentError,
      );
    });

    test('rejects malformed word values', () {
      for (final word in ['crane', 'CRAN', 'CRANES', 'CR4NE', '', null, 42]) {
        expect(
          () => scoreRound([{'word': word, 'feedback': absent}], false),
          throwsArgumentError,
        );
      }
    });

    test('rejects null, wrong-length, and invalid feedback', () {
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': null}], false),
        throwsArgumentError,
      );
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': ['absent', 'absent']}], false),
        throwsArgumentError,
      );
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': ['absent', 'absent', 'absent', 'absent', 'unknown']}], false),
        throwsArgumentError,
      );
    });

    test('rejects non-boolean solved flags and final-row mismatch', () {
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': absent}], 0),
        throwsArgumentError,
      );
      expect(
        () => scoreRound([{'word': 'LINGO', 'feedback': ['correct', 'correct', 'correct', 'correct', 'correct']}], false),
        throwsArgumentError,
      );
      expect(
        () => scoreRound([{'word': 'CRANE', 'feedback': absent}], true),
        throwsArgumentError,
      );
    });
  });

  // Dart Lists cannot represent JavaScript sparse-array holes or custom
  // non-index properties. Those structural cases are covered by Node tests.
}
