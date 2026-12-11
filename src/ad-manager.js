/**
 * @module ad-manager
 * @description TapTap 小游戏激励视频广告统一适配层。
 * 业务层仅调用 `adManager.showRewardedVideo(scene)`，本地 Web 调试自动 Mock，
 * 上线 TapTap 小游戏后只需将正式 adUnitId 填入 AD_UNIT_MAP。
 */

const AD_UNIT_MAP = {
    revive: 'REPLACE_WITH_TAPTAP_REVIVE_AD_UNIT_ID',
    reroll_upgrade: 'REPLACE_WITH_TAPTAP_REROLL_AD_UNIT_ID'
};

function getMiniGameRuntime() {
    if (typeof globalThis === 'undefined') return null;
    return globalThis.tap || globalThis.wx || null;
}

export class AdManager {
    constructor() {
        this._showing = false;
        this._hooks = { onBeforeShow: null, onAfterClose: null };
    }

    setHooks(hooks) {
        this._hooks = { ...this._hooks, ...hooks };
    }

    getPlatformName() {
        const rt = getMiniGameRuntime();
        return rt ? 'taptap-minigame' : 'web-mock';
    }

    /**
     * 展示激励视频广告
     * @param {'revive'|'reroll_upgrade'} scene
     * @returns {Promise<boolean>} true 表示完整观看可发奖
     */
    async showRewardedVideo(scene) {
        if (this._showing) return false;
        this._showing = true;
        this._hooks.onBeforeShow?.(scene);

        let rewarded = false;
        try {
            const rgcSdk = typeof globalThis !== 'undefined' ? globalThis.__RGC_SDK__ : null;
            if (rgcSdk && rgcSdk.ads) {
                const res = await rgcSdk.ads.showRewarded(scene);
                rewarded = Boolean(res && res.rewarded);
            } else {
                const rt = getMiniGameRuntime();
                if (!rt || typeof rt.createRewardedVideoAd !== 'function') {
                    // Web 调试阶段自动模拟观看完成，方便验收完整业务流程
                    rewarded = true;
                } else {
                    const adUnitId = AD_UNIT_MAP[scene] || AD_UNIT_MAP.revive;
                    const ad = rt.createRewardedVideoAd({ adUnitId });
                    rewarded = await new Promise((resolve) => {
                        let settled = false;
                        const done = (ok) => {
                            if (settled) return;
                            settled = true;
                            ad.offClose?.(onClose);
                            ad.offError?.(onError);
                            resolve(ok);
                        };
                        const onClose = (res) => done(Boolean(res && res.isEnded));
                        const onError = () => done(false);
                        ad.onClose(onClose);
                        ad.onError(onError);
                        ad.load()
                            .then(() => ad.show())
                            .catch(() => done(false));
                    });
                }
            }
        } catch {
            rewarded = false;
        } finally {
            this._showing = false;
            this._hooks.onAfterClose?.(scene, rewarded);
        }

        return rewarded;
    }
}

export const adManager = new AdManager();
