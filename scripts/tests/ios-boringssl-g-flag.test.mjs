import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  flagListHasUnsupportedG,
  podfileHasBoringSslWorkaround,
  stripUnsupportedGFlag,
} from '../ios-boringssl-g-flag.mjs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('committed Podfile strips the BoringSSL-GRPC -G flags from compiler settings', () => {
  const podfile = read('../../ios/Podfile');
  assert.equal(podfileHasBoringSslWorkaround(podfile), true);
  assert.match(podfile, /config\.build_settings\['OTHER_CFLAGS'\] = strip_unsupported_g_flag/);
  assert.match(podfile, /config\.build_settings\['OTHER_CXXFLAGS'\] = strip_unsupported_g_flag/);
  assert.match(podfile, /file\.settings\['COMPILER_FLAGS'\] = strip_unsupported_g_flag/);
  assert.match(podfile, /next unless target\.name == 'BoringSSL-GRPC'/);
});

test('iOS workflow restores the Podfile, guards the Pods project, and builds BoringSSL-GRPC for the failing simulator triple', () => {
  const workflow = read('../../.github/workflows/ios-build-preparation.yml');
  assert.match(workflow, /cp ios\/Podfile "\$RUNNER_TEMP\/lingo-ios-Podfile"/);
  assert.match(workflow, /cp "\$RUNNER_TEMP\/lingo-ios-Podfile" ios\/Podfile/);
  assert.match(workflow, /BoringSSL-GRPC is present and the unsupported -G flag is absent\./);
  assert.match(workflow, /xcodebuild -project ios\/Pods\/Pods\.xcodeproj -target BoringSSL-GRPC -sdk iphonesimulator -arch x86_64 IPHONEOS_DEPLOYMENT_TARGET=15\.0 CODE_SIGNING_ALLOWED=NO/);
  assert.match(workflow, /unsupported option '-G'/);
  assert.match(workflow, /x86_64-apple-ios15\.0-simulator/);
  const podGuard = workflow.indexOf('Install pods and confirm the BoringSSL-GRPC flag workaround');
  const podBuild = workflow.indexOf('Build BoringSSL-GRPC for the x86_64 iOS 15 simulator');
  const appBuild = workflow.indexOf('Compile unsigned iOS release app');
  assert.ok(podGuard >= 0 && podBuild > podGuard && appBuild > podBuild);
});

test('strip function leaves nil unchanged and removes only the unsupported -G flags', () => {
  assert.equal(stripUnsupportedGFlag(null), null);
  assert.equal(stripUnsupportedGFlag(undefined), undefined);
  assert.equal(
    stripUnsupportedGFlag('-isysroot SDK -GCC_WARN_INHIBIT_ALL_WARNINGS -G -O2'),
    '-isysroot SDK -O2',
  );
  assert.deepEqual(
    stripUnsupportedGFlag(['-isysroot', 'SDK', '-GCC_WARN_INHIBIT_ALL_WARNINGS', '-G', '-O2']),
    ['-isysroot', 'SDK', '-O2'],
  );
  assert.equal(stripUnsupportedGFlag('-O2 -DNDEBUG'), '-O2 -DNDEBUG');
});

test('negative case: an unfixed Podfile or flag list still carries the unsupported -G flags', () => {
  const unfixedPodfile = `
post_install do |installer|
  installer.pods_project.targets.each do |target|
    flutter_additional_ios_build_settings(target)
  end
end
`;
  const unfixedFlags = '-isysroot SDK -GCC_WARN_INHIBIT_ALL_WARNINGS -G -O2';
  assert.equal(podfileHasBoringSslWorkaround(unfixedPodfile), false);
  assert.equal(flagListHasUnsupportedG(unfixedFlags), true);
  assert.equal(flagListHasUnsupportedG(stripUnsupportedGFlag(unfixedFlags)), false);
  assert.throws(() => {
    assert.equal(podfileHasBoringSslWorkaround(unfixedPodfile), true);
  });
  assert.throws(() => {
    assert.equal(flagListHasUnsupportedG(unfixedFlags), false);
  });
});
