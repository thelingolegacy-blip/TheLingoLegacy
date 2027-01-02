/**
 * SAMPLE / DEMO data for the LINGOtalent MVP.
 * Every person, poster, organization and opening here is fictional and labeled SAMPLE.
 * No real people or companies are represented, and nothing here is a partnership.
 */

export const SAMPLE_NOTICE = 'SAMPLE DATA: fictional demo profiles, posters and openings. Not real people, companies or partners.';

const DAY = 24 * 60 * 60 * 1000;
// Fixed reference time so demo scores are deterministic.
export const SAMPLE_NOW = Date.UTC(2026, 11, 15, 12, 0, 0);

export const SAMPLE_RATERS = [
  { rater_id: 'sample_rater_a', display_name: 'Demo rater A (SAMPLE)', verified_rater: true, created_at: SAMPLE_NOW - 400 * DAY },
  { rater_id: 'sample_rater_b', display_name: 'Demo rater B (SAMPLE)', verified_rater: false, created_at: SAMPLE_NOW - 300 * DAY },
  { rater_id: 'sample_rater_c', display_name: 'Demo rater C (SAMPLE)', verified_rater: true, created_at: SAMPLE_NOW - 200 * DAY },
  { rater_id: 'sample_rater_d', display_name: 'Demo rater D (SAMPLE)', verified_rater: false, created_at: SAMPLE_NOW - 150 * DAY },
  { rater_id: 'sample_rater_e', display_name: 'Demo rater E (SAMPLE)', verified_rater: false, created_at: SAMPLE_NOW - 90 * DAY },
  { rater_id: 'sample_poster_desk', display_name: 'Harbor Line Casting Desk (SAMPLE)', verified_rater: true, created_at: SAMPLE_NOW - 500 * DAY },
];

export const SAMPLE_TALENTS = [
  {
    talent_id: 'mira-voss',
    handle: 'mira.voss',
    display_name: 'Mira Voss',
    discipline: 'Screen & stage actor',
    location: 'Philadelphia, PA (SAMPLE)',
    headline: 'Character actor for stage, screen and voice.',
    bio: 'Fictional demo performer. Builds grounded, specific characters and trains weekly in stage combat and dialect work.',
    skills: ['Screen acting', 'Stage acting', 'Voice acting', 'Stage combat', 'Dialects'],
    credits: [
      { title: 'Night Ledger (SAMPLE short film)', role: 'Lead, "Detective Rowe"', year: 2026, content_rating: 'general' },
      { title: 'City Stage Workshop (SAMPLE)', role: 'Ensemble', year: 2025, content_rating: 'general' },
      { title: 'After Hours Radio Play (SAMPLE)', role: 'Voice, "The Caller"', year: 2025, content_rating: 'mature' },
    ],
    media: [
      { kind: 'reel', title: 'Demo reel (SAMPLE)', duration: '1:42', art: 'crimson', content_rating: 'general' },
      { kind: 'headshot', title: 'Headshot set (SAMPLE)', art: 'gold', content_rating: 'general' },
      { kind: 'clip', title: 'Stage combat clip (SAMPLE)', duration: '0:38', art: 'night', content_rating: 'general' },
    ],
    content_rating: 'general',
    sample: true,
  },
  {
    talent_id: 'andre-cole',
    handle: 'andre.cole',
    display_name: 'Andre Cole',
    discipline: 'Music director & pianist',
    location: 'Philadelphia, PA (SAMPLE)',
    headline: 'Pianist, arranger and music director for theatre and sessions.',
    bio: 'Fictional demo musician. Directs pit bands, writes arrangements and records keys for independent artists.',
    skills: ['Piano', 'Arrangement', 'Music direction', 'Session keys', 'Ear training'],
    credits: [
      { title: 'Gold Line EP (SAMPLE session)', role: 'Keys and arrangement', year: 2026, content_rating: 'general' },
      { title: 'Riverfront Revue (SAMPLE)', role: 'Music director', year: 2025, content_rating: 'general' },
    ],
    media: [
      { kind: 'audio', title: 'Solo piano demo (SAMPLE)', duration: '2:10', art: 'gold', content_rating: 'general' },
      { kind: 'video', title: 'Rehearsal room session (SAMPLE)', duration: '0:55', art: 'night', content_rating: 'general' },
    ],
    content_rating: 'general',
    sample: true,
  },
  {
    talent_id: 'nia-brooks',
    handle: 'nia.brooks',
    display_name: 'Nia Brooks',
    discipline: 'Stand-up comedian & writer',
    location: 'Camden, NJ (SAMPLE)',
    headline: 'Story-driven stand-up with an R-rated vocabulary and clean boundaries.',
    bio: 'Fictional demo comic. Crowd work, storytelling sets, and punchlines that swear like a sailor without ever going sexual.',
    skills: ['Stand-up', 'Comedy writing', 'Crowd work', 'Hosting'],
    credits: [
      { title: 'Late Set Live (SAMPLE showcase)', role: 'Feature', year: 2026, content_rating: 'mature' },
      { title: 'Open Mic Circuit (SAMPLE)', role: 'Host', year: 2025, content_rating: 'general' },
    ],
    media: [
      { kind: 'clip', title: 'Late set clip, strong language (SAMPLE)', duration: '3:05', art: 'crimson', content_rating: 'mature' },
      { kind: 'headshot', title: 'Press photo (SAMPLE)', art: 'gold', content_rating: 'general' },
    ],
    content_rating: 'mature',
    sample: true,
  },
  {
    talent_id: 'jordan-hale',
    handle: 'jordan.hale',
    display_name: 'Jordan Hale',
    discipline: 'Illustrator & motion designer',
    location: 'Philadelphia, PA (SAMPLE)',
    headline: 'Illustrator making bold posters and short animated loops.',
    bio: 'Fictional demo teen creator, used to show how profiles look for younger talent.',
    skills: ['Illustration', 'Motion design', 'Poster design', 'Storyboards'],
    credits: [
      { title: 'After School Lines zine (SAMPLE)', role: 'Illustrator', year: 2026, content_rating: 'general' },
    ],
    media: [
      { kind: 'gallery', title: 'Poster gallery (SAMPLE)', art: 'night', content_rating: 'general' },
      { kind: 'video', title: 'Animation loop (SAMPLE)', duration: '0:12', art: 'crimson', content_rating: 'general' },
    ],
    content_rating: 'general',
    sample: true,
  },
  {
    talent_id: 'devon-price',
    handle: 'devon.price',
    display_name: 'Devon Price',
    discipline: 'Choreographer & dancer',
    location: 'Wilmington, DE (SAMPLE)',
    headline: 'Choreographer blending hip-hop, house and contemporary.',
    bio: 'Fictional demo dancer. Builds routines for music videos, stage shows and crew battles.',
    skills: ['Choreography', 'Hip-hop', 'House', 'Contemporary', 'Crew direction'],
    credits: [
      { title: 'Block Party Showcase (SAMPLE)', role: 'Choreographer', year: 2026, content_rating: 'general' },
      { title: 'Crew Battle Finals (SAMPLE)', role: 'Crew captain', year: 2025, content_rating: 'general' },
    ],
    media: [
      { kind: 'video', title: 'Routine demo (SAMPLE)', duration: '1:20', art: 'gold', content_rating: 'general' },
    ],
    content_rating: 'general',
    sample: true,
  },
  {
    talent_id: 'sana-okafor',
    handle: 'sana.okafor',
    display_name: 'Sana Okafor',
    discipline: 'Voice actor & narrator',
    location: 'Philadelphia, PA (SAMPLE)',
    headline: 'Warm, versatile voice for narration, games and audio drama.',
    bio: 'Fictional demo voice actor with a home booth and a range from documentary narration to character voices.',
    skills: ['Narration', 'Character voices', 'Audio drama', 'Commercial reads'],
    credits: [
      { title: 'Harbor Lights Audio Drama (SAMPLE)', role: 'Narrator', year: 2026, content_rating: 'general' },
    ],
    media: [
      { kind: 'audio', title: 'Narration demo (SAMPLE)', duration: '1:05', art: 'crimson', content_rating: 'general' },
      { kind: 'audio', title: 'Character reel (SAMPLE)', duration: '1:30', art: 'night', content_rating: 'general' },
    ],
    content_rating: 'general',
    sample: true,
  },
];

const r = (talent_id, rater_id, score, daysAgo, comment = '', content_rating = 'general') => ({
  talent_id, rater_id, score, comment, content_rating,
  created_at: SAMPLE_NOW - daysAgo * DAY, updated_at: SAMPLE_NOW - daysAgo * DAY, sample: true,
});

export const SAMPLE_RATINGS = [
  r('mira-voss', 'sample_rater_a', 9, 30, 'Commanding stage presence.'),
  r('mira-voss', 'sample_rater_b', 8, 25, 'Great timing in the reel.'),
  r('mira-voss', 'sample_rater_c', 9, 20),
  r('mira-voss', 'sample_poster_desk', 10, 12, 'Prepared, professional, easy to direct.'),
  r('mira-voss', 'sample_rater_d', 3, 5, 'Not my style.'),
  r('andre-cole', 'sample_rater_a', 9, 40),
  r('andre-cole', 'sample_rater_b', 9, 33, 'Arrangements were tight.'),
  r('andre-cole', 'sample_rater_e', 8, 9),
  r('nia-brooks', 'sample_rater_c', 8, 21, 'Damn funny storytelling.', 'mature'),
  r('nia-brooks', 'sample_rater_d', 7, 14),
  r('nia-brooks', 'sample_rater_e', 9, 3),
  r('jordan-hale', 'sample_rater_b', 8, 18),
  r('jordan-hale', 'sample_rater_e', 7, 6),
  r('devon-price', 'sample_rater_a', 10, 28),
  r('devon-price', 'sample_rater_c', 9, 16),
  r('devon-price', 'sample_rater_d', 9, 2),
  r('sana-okafor', 'sample_rater_b', 9, 11),
];

export const SAMPLE_BOOKINGS = [
  { talent_id: 'mira-voss', poster_id: 'sample_poster_desk', status: 'completed', sample: true },
];

export const SAMPLE_OPPORTUNITIES = [
  {
    opportunity_id: 'sample-opp-stage-ensemble',
    title: 'Ensemble actors for a winter stage reading (SAMPLE)',
    organization: 'Harbor Line Casting Desk (SAMPLE verified poster)',
    source_type: 'verified_poster',
    poster_verified: true,
    summary: 'Fictional demo casting call for four ensemble roles. Auditions by self-tape.',
    disciplines: ['Stage acting'],
    location: 'Philadelphia, PA',
    closes: '2027-02-15',
    content_rating: 'general',
    sample: true,
  },
  {
    opportunity_id: 'sample-opp-pit-keys',
    title: 'Keys player for a community revue (SAMPLE)',
    organization: 'Harbor Line Casting Desk (SAMPLE verified poster)',
    source_type: 'verified_poster',
    poster_verified: true,
    summary: 'Fictional demo opening for a keyboard player for six rehearsal dates.',
    disciplines: ['Piano', 'Music direction'],
    location: 'Philadelphia, PA',
    closes: '2027-02-01',
    content_rating: 'general',
    sample: true,
  },
  {
    opportunity_id: 'sample-opp-open-mic',
    title: 'City open mic comedy night, sign-up list (SAMPLE public opening)',
    organization: 'Public listing (SAMPLE)',
    source_type: 'public_opening',
    public_opening_labeled: true,
    public_source_url: 'https://example.com/sample-public-opening/open-mic',
    summary: 'Fictional demo public opening. Listed as a public opening, not a partnership.',
    disciplines: ['Stand-up'],
    location: 'Philadelphia, PA',
    closes: '2027-01-20',
    content_rating: 'mature',
    sample: true,
  },
  {
    opportunity_id: 'sample-opp-poster-contest',
    title: 'Neighborhood poster design call (SAMPLE public opening)',
    organization: 'Public listing (SAMPLE)',
    source_type: 'public_opening',
    public_opening_labeled: true,
    public_source_url: 'https://example.com/sample-public-opening/poster-call',
    summary: 'Fictional demo public call for poster illustrations.',
    disciplines: ['Illustration', 'Poster design'],
    location: 'Remote',
    closes: '2027-03-01',
    content_rating: 'general',
    sample: true,
  },
];
