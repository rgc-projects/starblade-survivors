import { defineRgcConfig } from '@rgc/game-kit/config';

export default defineRgcConfig({
  gameId: 'starblade-survivors',
  displayName: '星刃猫侠',
  defaultTarget: 'taptap',
  orientation: 'landscape',
  targets: {
    taptap: {
      shell: 'web',
      platform: 'taptap',
      cloud: 'taptap-cloud',
      appId: 'REPLACE_WITH_TAPTAP_APP_ID',
      orientation: 'landscape',
      ads: {
        rewardedDefault: 'REPLACE_WITH_TAPTAP_REVIVE_AD_UNIT_ID',
        rewardedByScene: {
          revive: 'REPLACE_WITH_TAPTAP_REVIVE_AD_UNIT_ID',
          reroll_upgrade: 'REPLACE_WITH_TAPTAP_REROLL_AD_UNIT_ID',
        },
      },
      defaultRemoteConfig: { adsEnabled: true },
      gate: { maxBundleMB: 5, requireRelativeBase: true, excludeDirs: ['official'] },
    },
    web: {
      shell: 'web',
      platform: 'web',
      cloud: 'local',
      orientation: 'landscape',
      defaultRemoteConfig: { adsEnabled: true },
      gate: { maxBundleMB: 8, requireRelativeBase: true },
    },
    android: {
      shell: 'web',
      platform: 'capacitor',
      cloud: 'local',
      appId: 'com.rgc.starbladesurvivors',
      orientation: 'landscape',
      defaultRemoteConfig: { adsEnabled: true },
      gate: { maxBundleMB: 8, requireRelativeBase: true },
    },
  },
});
