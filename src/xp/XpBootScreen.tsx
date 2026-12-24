import type { Lang } from '../data/portfolioData';

export type XpPowerState =
  | 'off'
  | 'shutting-down'
  | 'boot-1'
  | 'boot-2'
  | 'boot-3'
  | 'login'
  | 'welcome'
  | 'desktop';

interface XpBootScreenProps {
  phase: Exclude<XpPowerState, 'login' | 'desktop'>;
  lang: Lang;
}

export function XpBootScreen({ phase, lang }: XpBootScreenProps) {
  // Authentic Windows XP "Welcome" transition screen right after clicking user account
  if (phase === 'welcome') {
    const welcomeLabel = lang === 'vi' ? 'Chào mừng' : 'Welcome';

    return (
      <section
        aria-label={welcomeLabel}
        className="xp-login-root relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
      >
        <div className="xp-login-topbar w-full h-[10.5%] min-h-[44px] sm:min-h-[54px] max-h-[96px] shrink-0" />

        <div className="flex-1 min-h-0 flex items-center justify-center px-6 text-center">
          <h1 className="xp-welcome-heading text-white text-[40px] sm:text-[48px] md:text-[54px] font-bold italic tracking-[-0.015em] leading-none">
            {welcomeLabel}
          </h1>
        </div>

        <div className="xp-login-botbar w-full h-[12%] min-h-[58px] sm:min-h-[72px] max-h-[106px] shrink-0" />
      </section>
    );
  }

  // Authentic Windows XP "Windows is shutting down..." screen before CRT powers off to black
  if (phase === 'shutting-down') {
    const shuttingDownText =
      lang === 'vi' ? 'Windows đang tắt máy...' : 'Windows is shutting down...';

    return (
      <section
        aria-label={shuttingDownText}
        className="xp-login-root relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
      >
        <div className="xp-login-topbar w-full h-[10.5%] min-h-[44px] sm:min-h-[54px] max-h-[96px] shrink-0" />

        <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 text-center -mt-4">
          <img
            src="/img/nor-logo-white.webp"
            alt="Portfolio XP"
            className="w-48 sm:w-56 md:w-64 h-auto mb-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
          />
          <p className="text-white text-[17px] sm:text-[19px] md:text-[21px] font-normal tracking-[-0.01em] drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            {shuttingDownText}
          </p>
        </div>

        <div className="xp-login-botbar w-full h-[12%] min-h-[58px] sm:min-h-[72px] max-h-[106px] shrink-0" />
      </section>
    );
  }

  // Power-off and Loader Step 1: pure black screen
  if (phase === 'off' || phase === 'boot-1') {
    return (
      <section
        aria-label={phase === 'off' ? 'Computer powered off' : 'Windows XP starting'}
        className="w-full h-full bg-black select-none"
      />
    );
  }

  // Loader Step 2: Black XP boot screen with white Portfolio logo + 3-block blue progress bar + footer
  if (phase === 'boot-2') {
    const welcomeText =
      lang === 'vi' ? 'Chào mừng đến với máy tính của tôi.' : 'Welcome to my computer.';

    return (
      <section
        aria-label="Windows XP Boot"
        className="relative w-full h-full bg-black flex flex-col items-center justify-center overflow-hidden select-none px-6"
      >
        <div className="flex flex-col items-center justify-center -mt-6">
          <img
            src="/img/nor-logo-white.webp"
            alt="Portfolio XP"
            className="w-56 sm:w-72 md:w-80 h-auto mb-10"
          />

          <div className="xp-boot-bar w-64 sm:w-80 h-6" role="progressbar" aria-label="Loading">
            <div className="xp-boot-track">
              <div className="xp-boot-box" />
              <div className="xp-boot-box" />
              <div className="xp-boot-box" />
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-8 sm:bottom-12 px-8 sm:px-14 flex items-center justify-between gap-6 text-white">
          <h1 className="text-sm sm:text-lg md:text-xl font-normal">{welcomeText}</h1>
          <h2 className="text-base sm:text-xl md:text-2xl tracking-tight font-semibold">
            HostByNor
          </h2>
        </div>
      </section>
    );
  }

  // Loader Step 3: Blue radial XP loading screen with black Portfolio logo
  return (
    <section
      aria-label="Windows XP Loading"
      className="xp-login-root relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
    >
      <div className="xp-login-topbar w-full h-[14%] min-h-[44px] sm:min-h-[58px] max-h-[112px] shrink-0" />

      <div className="flex-1 min-h-0 flex items-center justify-center px-6">
        <img
          src="/img/nor-logo-black.webp"
          alt="Portfolio XP Loading"
          className="w-56 sm:w-72 md:w-80 h-auto -mt-4"
        />
      </div>

      <div className="xp-boot-botbar w-full h-[18%] min-h-[60px] sm:min-h-[84px] max-h-[132px] shrink-0" />
    </section>
  );
}
