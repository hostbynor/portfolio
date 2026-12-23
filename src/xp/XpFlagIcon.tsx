import type { Lang } from '../data/portfolioData';

interface XpFlagIconProps {
  lang: Lang;
  className?: string;
}

export function XpFlagIcon({ lang, className = 'w-5 h-3.5' }: XpFlagIconProps) {
  if (lang === 'en') {
    return (
      <img
        src="/img/icons/langs/flag-en.webp"
        alt="English"
        className={`${className} object-cover rounded-[1px] shrink-0`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 30 20"
      aria-label="Tiếng Việt"
      className={`${className} rounded-[1px] shrink-0`}
    >
      <rect width="30" height="20" fill="#DA251D" />
      <polygon
        fill="#FFFF00"
        points="15,4.2 16.45,8.66 21.14,8.66 17.35,11.42 18.8,15.88 15,13.12 11.2,15.88 12.65,11.42 8.86,8.66 13.55,8.66"
      />
    </svg>
  );
}
