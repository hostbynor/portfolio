import {
  AmbientBgmEngine,
  BGM_DEFAULT_VOLUME,
  clampBgmVolume,
} from '../utils/ambientBgm';
import {
  DEFAULT_SFX_VOLUME,
  UiSoundEngine,
  clampSfxVolume,
  type UiSoundEvent,
} from '../utils/uiSound';

const COOKIE_KEYS = {
  sfxMuted: 'nor_sfx_muted',
  sfxVol: 'nor_sfx_vol',
  bgmEnabled: 'nor_bgm_enabled',
  bgmVol: 'nor_bgm_vol',
  theme: 'nor_theme',
  lang: 'nor_lang',
} as const;

function getCookieDomainAttr(): string {
  const host = window.location.hostname;
  if (host === 'hostbynor.id.vn' || host.endsWith('.hostbynor.id.vn')) {
    return '; Domain=.hostbynor.id.vn';
  }
  return '';
}

function readPref(key: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${key}=([^;]*)`));
  if (match) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePref(key: string, value: string): void {
  document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${getCookieDomainAttr()}`;
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage errors
  }
}

const isPopup = Boolean(window.opener);
let sfxMuted = readPref(COOKIE_KEYS.sfxMuted) === '1';
let sfxVolume = clampSfxVolume(Number(readPref(COOKIE_KEYS.sfxVol) ?? DEFAULT_SFX_VOLUME));
let bgmEnabled = !isPopup && readPref(COOKIE_KEYS.bgmEnabled) === '1';
let bgmVolume = clampBgmVolume(Number(readPref(COOKIE_KEYS.bgmVol) ?? BGM_DEFAULT_VOLUME));
let bgmDucked = false;

const sfxEngine = new UiSoundEngine({ initialMuted: sfxMuted, initialVolume: sfxVolume });
const bgmEngine = new AmbientBgmEngine({ initialEnabled: bgmEnabled, initialVolume: bgmVolume });

function syncBgmPlayback(fromGesture = false): void {
  if (isPopup || !bgmEnabled || bgmDucked) {
    bgmEngine.setEnabled(false);
    return;
  }
  bgmEngine.setEnabled(true);
  if (fromGesture) {
    void bgmEngine.unlockAndStart?.();
  }
}

export const NorAudio = {
  play(event: UiSoundEvent = 'hover-button', fromUserGesture = true) {
    if (sfxMuted) return;
    sfxEngine.play(event, { fromUserGesture });
  },
  toggleSfx() {
    sfxMuted = !sfxMuted;
    writePref(COOKIE_KEYS.sfxMuted, sfxMuted ? '1' : '0');
    sfxEngine.setMuted(sfxMuted);
    if (!sfxMuted) sfxEngine.play('sound-on', { fromUserGesture: true });
    return !sfxMuted;
  },
  setSfxVolume(v: number) {
    sfxVolume = clampSfxVolume(v);
    writePref(COOKIE_KEYS.sfxVol, String(sfxVolume));
    sfxEngine.setVolume(sfxVolume);
  },
  toggleBgm() {
    bgmEnabled = !bgmEnabled;
    writePref(COOKIE_KEYS.bgmEnabled, bgmEnabled ? '1' : '0');
    syncBgmPlayback(true);
    return bgmEnabled;
  },
  setBgmVolume(v: number) {
    bgmVolume = clampBgmVolume(v);
    writePref(COOKIE_KEYS.bgmVol, String(bgmVolume));
    bgmEngine.setVolume(bgmVolume);
  },
  duckBgm(ducked: boolean) {
    bgmDucked = ducked;
    syncBgmPlayback(false);
  },
  getState() {
    return { sfxMuted, sfxVolume, bgmEnabled, bgmVolume, bgmDucked };
  },
  attachGlobalUiSounds() {
    document.addEventListener(
      'click',
      (e) => {
        const target = e.target as HTMLElement | null;
        if (!target) return;
        if (target.closest('button, a, [role="button"], [role="tab"]')) {
          NorAudio.play('hover-button', true);
        }
        if (bgmEnabled && !bgmDucked && !isPopup) {
          syncBgmPlayback(true);
        }
      },
      { passive: true }
    );
  },
  mountHud() {
    if (isPopup || document.getElementById('nor-audio-hud')) return;
    const wrap = document.createElement('div');
    wrap.id = 'nor-audio-hud';
    wrap.style.cssText =
      'position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(11,16,32,0.86);border:1px solid rgba(148,163,184,0.28);backdrop-filter:blur(8px);font:500 12px/1 system-ui,sans-serif;color:#e2e8f0;';

    const sfxBtn = document.createElement('button');
    sfxBtn.type = 'button';
    sfxBtn.style.cssText = 'background:none;border:0;color:inherit;cursor:pointer;padding:2px 6px;';
    const bgmBtn = document.createElement('button');
    bgmBtn.type = 'button';
    bgmBtn.style.cssText = 'background:none;border:0;color:inherit;cursor:pointer;padding:2px 6px;';

    const render = () => {
      sfxBtn.textContent = sfxMuted ? 'SFX: OFF' : 'SFX: ON';
      bgmBtn.textContent = bgmEnabled ? 'BGM: ON' : 'BGM: OFF';
    };

    sfxBtn.onclick = () => {
      NorAudio.toggleSfx();
      render();
    };
    bgmBtn.onclick = () => {
      NorAudio.toggleBgm();
      render();
    };

    render();
    wrap.append(sfxBtn, bgmBtn);
    document.body.appendChild(wrap);
  },
};

export const NorPrefs = {
  getTheme(): 'dark' | 'light' {
    return readPref(COOKIE_KEYS.theme) === 'light' ? 'light' : 'dark';
  },
  setTheme(theme: 'dark' | 'light') {
    writePref(COOKIE_KEYS.theme, theme);
    window.dispatchEvent(new CustomEvent('nor-theme-change', { detail: theme }));
  },
  getLang(): 'vi' | 'en' {
    return readPref(COOKIE_KEYS.lang) === 'en' ? 'en' : 'vi';
  },
  setLang(lang: 'vi' | 'en') {
    writePref(COOKIE_KEYS.lang, lang);
    window.dispatchEvent(new CustomEvent('nor-lang-change', { detail: lang }));
  },
};

(window as unknown as { NorAudio: typeof NorAudio; NorPrefs: typeof NorPrefs }).NorAudio = NorAudio;
(window as unknown as { NorAudio: typeof NorAudio; NorPrefs: typeof NorPrefs }).NorPrefs = NorPrefs;
NorAudio.attachGlobalUiSounds();

const currentScript = document.currentScript as HTMLScriptElement | null;
if (currentScript?.dataset.autoHud === 'true') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => NorAudio.mountHud(), { once: true });
  } else {
    NorAudio.mountHud();
  }
}
