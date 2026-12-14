const int maxAttempts = 6;
const int wordLength = 5;
const Set<String> feedbackStatuses = {'correct', 'present', 'absent'};

String normalizeWord(Object? value) =>
    value is String ? value.trim().toUpperCase() : '';

bool isValidWord(Object? value, Set<String> dictionary) {
  final word = normalizeWord(value);
  return RegExp(r'^[A-Z]{5}$').hasMatch(word) && dictionary.contains(word);
}

List<String> evaluateGuess(Object? answerValue, Object? guessValue) {
  final answer = normalizeWord(answerValue);
  final guess = normalizeWord(guessValue);
  if (!RegExp(r'^[A-Z]{5}$').hasMatch(answer) ||
      !RegExp(r'^[A-Z]{5}$').hasMatch(guess)) {
    throw ArgumentError('Answer and guess must each contain exactly five letters.');
  }

  final result = List<String>.filled(wordLength, 'absent');
  final remaining = <String, int>{};

  for (var i = 0; i < wordLength; i++) {
    if (guess[i] == answer[i]) {
      result[i] = 'correct';
    } else {
      remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1;
    }
  }

  for (var i = 0; i < wordLength; i++) {
    if (result[i] == 'correct') continue;
    final letter = guess[i];
    final count = remaining[letter] ?? 0;
    if (count > 0) {
      result[i] = 'present';
      remaining[letter] = count - 1;
    }
  }

  return result;
}

Never _invalid(String message) => throw ArgumentError(message);

int scoreRound(Object? rowsValue, Object? solvedValue) {
  if (solvedValue is! bool) _invalid('The solved flag must be a boolean.');
  if (rowsValue is! List ||
      rowsValue.isEmpty ||
      rowsValue.length > maxAttempts) {
    _invalid('Scoring rows must contain between 1 and $maxAttempts entries.');
  }

  final rows = <Map<String, Object?>>[];
  for (var rowIndex = 0; rowIndex < rowsValue.length; rowIndex++) {
    final rawRow = rowsValue[rowIndex];
    if (rawRow is! Map) _invalid('Scoring row $rowIndex must be a map.');
    if (rawRow.length != 2 ||
        !rawRow.containsKey('word') ||
        !rawRow.containsKey('feedback')) {
      _invalid('Scoring row $rowIndex must contain exactly word and feedback.');
    }

    final word = rawRow['word'];
    if (word is! String || !RegExp(r'^[A-Z]{5}$').hasMatch(word)) {
      _invalid('Scoring row $rowIndex word must be five uppercase letters.');
    }

    final feedbackValue = rawRow['feedback'];
    if (feedbackValue is! List || feedbackValue.length != wordLength) {
      _invalid('Scoring row $rowIndex feedback must contain exactly five statuses.');
    }
    final feedback = <String>[];
    for (var position = 0; position < wordLength; position++) {
      final status = feedbackValue[position];
      if (status is! String || !feedbackStatuses.contains(status)) {
        _invalid('Scoring row $rowIndex contains an invalid feedback status.');
      }
      feedback.add(status);
    }
    rows.add({'word': word, 'feedback': feedback});
  }

  final finalFeedback = rows.last['feedback'] as List<String>;
  final finalRowSolved = finalFeedback.every((status) => status == 'correct');
  if (finalRowSolved != solvedValue) {
    _invalid('The solved flag must match the final scoring row.');
  }
  if (!solvedValue) return 0;

  var exact = 0;
  for (final row in rows) {
    exact += (row['feedback'] as List<String>)
        .where((status) => status == 'correct')
        .length;
  }
  return 100 + (maxAttempts - rows.length) * 20 + exact * 5;
}
