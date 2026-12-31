import fs from 'node:fs';

const expectedProjectId = 'lingo-legacy-staging';
const firebaseRc = JSON.parse(fs.readFileSync('.firebaserc', 'utf8'));
const projects = firebaseRc?.projects;

if (!projects || typeof projects !== 'object' || Array.isArray(projects) || Object.keys(projects).length !== 0) {
  throw new Error('Firebase CLI projects must remain unbound; staging is pinned in Flutter source only.');
}

const optionsSource = fs.readFileSync('lib/firebase_options.dart', 'utf8');
const environmentSource = fs.readFileSync('lib/firebase/firebase_configuration.dart', 'utf8');
const androidGradlePath = ['android/app/build.gradle.kts', 'android/app/build.gradle']
  .find((path) => fs.existsSync(path));

if (!androidGradlePath) {
  throw new Error('Android app Gradle file is missing (expected build.gradle.kts or build.gradle).');
}

const androidGradle = fs.readFileSync(androidGradlePath, 'utf8');
const firestoreRules = fs.readFileSync('firestore.rules', 'utf8');

if (!optionsSource.includes(`_projectId = '${expectedProjectId}'`)) {
  throw new Error('Flutter Firebase options are not pinned to the staging project.');
}
if (!environmentSource.includes(`const expectedFirebaseProjectId = '${expectedProjectId}'`)) {
  throw new Error('Firebase runtime environment is not pinned to staging.');
}
if (environmentSource.includes('String.fromEnvironment')) {
  throw new Error('Staging source must not permit runtime project selection through a build define.');
}
if (optionsSource.includes('lingo-legacy-production') || environmentSource.includes('lingo-legacy-production')) {
  throw new Error('Production Firebase project ID must not appear in staging client options.');
}
if (optionsSource.includes('YOUR_')) {
  throw new Error('Firebase placeholder tokens remain in client options.');
}
if (!/(?:minSdk\s*=\s*21\b|minSdkVersion\s+21\b)/.test(androidGradle)) {
  throw new Error('Android minimum SDK must remain explicitly set to 21.');
}
if (!/allow\s+read,\s*write:\s*if\s+false\s*;/.test(firestoreRules)) {
  throw new Error('Firestore staging rules must remain fail-closed until authorization review.');
}

const requiredDefines = [
  'LINGO_FIREBASE_MESSAGING_SENDER_ID',
  'LINGO_FIREBASE_WEB_API_KEY',
  'LINGO_FIREBASE_WEB_APP_ID',
  'LINGO_FIREBASE_ANDROID_API_KEY',
  'LINGO_FIREBASE_ANDROID_APP_ID',
  'LINGO_FIREBASE_IOS_API_KEY',
  'LINGO_FIREBASE_IOS_APP_ID',
  'LINGO_FIREBASE_MACOS_API_KEY',
  'LINGO_FIREBASE_MACOS_APP_ID',
];

for (const define of requiredDefines) {
  const declaration = new RegExp(`String\\.fromEnvironment\\(\\s*['"]${define}['"]`);
  if (!declaration.test(optionsSource)) {
    throw new Error(`Missing compile-time Firebase define: ${define}`);
  }
}

if (process.argv.includes('--require-runtime-config')) {
  const platformArg = process.argv.find((argument) => argument.startsWith('--platform='));
  const platform = platformArg?.split('=')[1];
  const platformDefines = {
    web: ['LINGO_FIREBASE_WEB_API_KEY', 'LINGO_FIREBASE_WEB_APP_ID'],
    android: ['LINGO_FIREBASE_ANDROID_API_KEY', 'LINGO_FIREBASE_ANDROID_APP_ID'],
    ios: ['LINGO_FIREBASE_IOS_API_KEY', 'LINGO_FIREBASE_IOS_APP_ID'],
    macos: ['LINGO_FIREBASE_MACOS_API_KEY', 'LINGO_FIREBASE_MACOS_APP_ID'],
  };
  if (!platform || !Object.hasOwn(platformDefines, platform)) {
    throw new Error('Strict runtime verification requires --platform=web|android|ios|macos.');
  }
  const runtimeDefines = [
    'LINGO_FIREBASE_MESSAGING_SENDER_ID',
    ...platformDefines[platform],
  ];
  const missing = runtimeDefines.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Staging Firebase ${platform} build configuration is incomplete: ${missing.join(', ')}`);
  }
}

console.log('FLUTTER_FIREBASE_CONTRACT=PASS');
console.log(`FIREBASE_PROJECT_ID=${expectedProjectId}`);
console.log('ANDROID_MIN_SDK=21');
console.log('FIRESTORE_RULES=FAIL_CLOSED');
console.log('FIREBASE_CONFIG_MODE=BUILD_TIME_STAGING_INJECTION');
