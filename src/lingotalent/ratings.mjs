const SCORE_MIN = 1;
const SCORE_MAX = 10;

export function clampScore(value) {
  const score = Number(value);
  if (!Number.isInteger(score) || score < SCORE_MIN || score > SCORE_MAX) return null;
  return score;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function hoursBetween(a, b) {
  return Math.abs(Number(a) - Number(b)) / (60 * 60 * 1000);
}

/**
 * Weighted talent score with anti-abuse:
 * one rating per rater, no self-rating, verified/booking weight,
 * outlier down-weight, and brigading detection for new accounts.
 */
export function computeTalentScore({ talentId, ratings, ratersById, bookings, now = Date.now() }) {
  const reasons = [];
  const usable = [];
  for (const rating of ratings || []) {
    if (rating.talent_id !== talentId) continue;
    if (rating.rater_id === talentId) {
      reasons.push('Self-ratings are ignored.');
      continue;
    }
    usable.push(rating);
  }

  const scores = usable.map((rating) => rating.score);
  const mid = median(scores);
  const recentWindow = usable.filter((rating) => hoursBetween(now, rating.created_at) <= 24);
  const newAccountBurst = recentWindow.filter((rating) => {
    const rater = ratersById.get(rating.rater_id);
    if (!rater) return false;
    const accountAgeHours = hoursBetween(now, rater.created_at);
    return accountAgeHours <= 72 && !rater.verified_rater;
  });
  const brigading = newAccountBurst.length >= 4;
  if (brigading) {
    reasons.push('A burst of new-account ratings in 24 hours was down-weighted as possible brigading.');
  }

  let weightedTotal = 0;
  let weightSum = 0;
  const contributions = [];

  for (const rating of usable) {
    const rater = ratersById.get(rating.rater_id) || {};
    let weight = 1;
    const notes = [];
    if (rater.verified_rater) {
      weight *= 1.5;
      notes.push('verified rater');
    }
    const completed = (bookings || []).some((booking) => (
      booking.talent_id === talentId
      && booking.poster_id === rating.rater_id
      && booking.status === 'completed'
    ));
    if (completed) {
      weight *= 2;
      notes.push('completed booking');
    }
    const outlier = scores.length >= 3 && Math.abs(rating.score - mid) >= 3 && !completed;
    if (outlier) {
      weight *= 0.35;
      notes.push('outlier down-weight');
    }
    if (brigading && newAccountBurst.includes(rating)) {
      weight *= 0.25;
      notes.push('brigade down-weight');
    }
    weightedTotal += rating.score * weight;
    weightSum += weight;
    contributions.push({
      rater_id: rating.rater_id,
      score: rating.score,
      weight: Number(weight.toFixed(3)),
      notes,
    });
  }

  const rawAverage = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
  const weighted = weightSum ? weightedTotal / weightSum : 0;
  if (!scores.length) reasons.push('No eligible ratings yet.');
  else {
    reasons.push(`${scores.length} eligible rating${scores.length === 1 ? '' : 's'}.`);
    reasons.push('Verified raters count 1.5×; completed bookings count 2×.');
    reasons.push('Outliers more than 3 points from the median are down-weighted unless tied to a completed booking.');
  }

  return {
    talent_id: talentId,
    rating_count: scores.length,
    raw_average: Number(rawAverage.toFixed(2)),
    weighted_score: Number(weighted.toFixed(2)),
    median: Number(mid.toFixed(2)),
    brigading_flag: brigading,
    why: reasons,
    contributions,
  };
}

export function rankScoreboard(entries) {
  return [...entries].sort((a, b) => {
    if (b.weighted_score !== a.weighted_score) return b.weighted_score - a.weighted_score;
    if (b.rating_count !== a.rating_count) return b.rating_count - a.rating_count;
    return String(a.handle).localeCompare(String(b.handle));
  }).map((entry, index) => ({ ...entry, rank: index + 1 }));
}
