interface NorLogoProps {
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

export function NorLogo({
  compact = false,
  animated = true,
  className = '',
}: NorLogoProps) {
  return (
    <span
      className={`font-serif-nor font-light leading-none tracking-[-0.02em] whitespace-nowrap inline-flex items-baseline ${className}`}
      aria-label={compact ? 'n_' : 'nor_'}
    >
      <span>{compact ? 'n' : 'nor'}</span>
      <span
        aria-hidden="true"
        className={animated ? 'nor-cursor-blink' : undefined}
      >
        _
      </span>
      <span
        aria-hidden="true"
        className="inline-block rounded-full bg-[#E5372B]"
        style={{
          width: '0.14em',
          height: '0.14em',
          transform: 'translateY(-0.5em)',
          marginLeft: '0.04em',
        }}
      />
    </span>
  );
}

/**
 * Generates clean standalone vector SVG markup for print/digital brand usage.
 */
export function buildNorLogoSvg(variant: 'dark' | 'light' = 'dark'): string {
  const bg = variant === 'dark' ? '#0B0B0C' : '#E9E7E0';
  const fg = variant === 'dark' ? '#E9E7E0' : '#0B0B0C';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" width="320" height="120" role="img" aria-label="nor_ brand mark">
  <rect width="320" height="120" fill="${bg}" />
  <text x="68" y="84" fill="${fg}" font-family="Newsreader, Georgia, serif" font-size="76" font-weight="300" letter-spacing="-1.5">nor_</text>
  <circle cx="242" cy="40" r="6.5" fill="#E5372B" />
</svg>`;
}
