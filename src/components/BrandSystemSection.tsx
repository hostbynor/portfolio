import { memo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import type { PlayUiSound } from '../utils/uiSound';
import { NorLogo, buildNorLogoSvg } from './NorLogo';
import { ScrollReveal } from './ScrollReveal';

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

interface BrandSystemSectionProps {
  lang: Language;
  onPlaySound?: PlayUiSound;
}

export const BrandSystemSection = memo(function BrandSystemSection({
  lang,
  onPlaySound,
}: BrandSystemSectionProps) {
  const { owner, brandSwatches, ui } = getPortfolioContent(lang);
  const copy = ui.brand;
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [downloadedVariant, setDownloadedVariant] = useState<'dark' | 'light' | null>(null);

  const handleCopyHex = async (hex: string) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      onPlaySound?.('action-error');
      return;
    }
    onPlaySound?.('copy-success');
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1800);
  };

  const handleDownloadSvg = (variant: 'dark' | 'light') => {
    try {
      const svg = buildNorLogoSvg(variant);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nor-logo-${variant}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onPlaySound?.('download-chime');
      setDownloadedVariant(variant);
      window.setTimeout(() => setDownloadedVariant(null), 2000);
    } catch {
      onPlaySound?.('action-error');
    }
  };

  return (
    <section id="brand-system" className="scroll-mt-20 space-y-12 border-t border-[#0B0B0C] pt-10">
      <ScrollReveal
        y={20}
        duration={0.46}
        innerClassName="flex flex-wrap items-end justify-between gap-4"
      >
        <div className="space-y-2 max-w-[62ch]">
          <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
            {copy.eyebrow}
          </p>
          <h2 className="font-serif-nor text-[clamp(32px,4.2vw,52px)] font-light text-[#0B0B0C]">
            {copy.title}
          </h2>
          <p className="text-[15px] text-[#55575A]">{copy.sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onMouseEnter={() =>
              onPlaySound?.('hover-button', { sceneIndex: 0, fromUserGesture: false })
            }
            onClick={() => handleDownloadSvg('dark')}
            className="inline-flex items-center gap-2 bg-[#0B0B0C] px-4 py-2 font-osd-nor text-[19px] tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
          >
            {downloadedVariant === 'dark' ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copy.downloadDark}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onMouseEnter={() =>
              onPlaySound?.('hover-button', { sceneIndex: 1, fromUserGesture: false })
            }
            onClick={() => handleDownloadSvg('light')}
            className="inline-flex items-center gap-2 border border-[#0B0B0C] px-4 py-2 font-osd-nor text-[19px] tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
          >
            {downloadedVariant === 'light' ? (
              <Check className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copy.downloadLight}</span>
          </motion.button>
        </div>
      </ScrollReveal>

      {/* Color system — clickable to copy HEX */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {brandSwatches.map((swatch, index) => {
            const isCopied = copiedHex === swatch.hex;
            return (
              <ScrollReveal
                key={swatch.hex}
                y={18}
                scale={0.96}
                duration={0.38}
                delay={index * 0.045}
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -4, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                  whileTap={{ scale: 0.97, transition: { duration: 0.1 } }}
                  onMouseEnter={() =>
                    onPlaySound?.('hover-swatch', {
                      sceneIndex: index,
                      fromUserGesture: false,
                    })
                  }
                  onClick={() => handleCopyHex(swatch.hex)}
                  aria-label={`${copy.copyColorAriaPrefix} ${swatch.name} ${swatch.hex}`}
                  className="group flex h-[132px] w-full flex-col justify-between border border-[#0B0B0C]/20 p-3.5 text-left cursor-pointer"
                  style={{ backgroundColor: swatch.hex, color: swatch.textColor }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-osd-nor text-lg tracking-[0.06em]">{swatch.name}</span>
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy
                        className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-osd-nor text-lg leading-none">
                      {isCopied ? copy.copied : swatch.hex}
                    </p>
                    <p className="text-[11px] opacity-80 leading-tight">{swatch.usage}</p>
                  </div>
                </motion.button>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Typography trio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-[#0B0B0C]/15 py-7">
        <ScrollReveal y={18} duration={0.42} innerClassName="space-y-1.5">
          <p className="font-serif-nor text-[40px] font-light leading-none text-[#0B0B0C]">
            {copy.type1Sample}
          </p>
          <p className="text-sm text-[#55575A]">
            <strong className="font-medium text-[#0B0B0C]">Newsreader Light</strong> — {copy.type1Desc}
          </p>
        </ScrollReveal>
        <ScrollReveal y={18} duration={0.42} delay={0.06} innerClassName="space-y-1.5">
          <p className="font-sans-nor text-[26px] font-light leading-snug text-[#0B0B0C]">
            {copy.type2Sample}
          </p>
          <p className="text-sm text-[#55575A]">
            <strong className="font-medium text-[#0B0B0C]">Be Vietnam Pro</strong> — {copy.type2Desc}
          </p>
        </ScrollReveal>
        <ScrollReveal y={18} duration={0.42} delay={0.12} innerClassName="space-y-1.5">
          <p className="font-osd-nor text-[42px] leading-none text-[#0B0B0C]">
            REC 00:28:11
          </p>
          <p className="text-sm text-[#55575A]">
            <strong className="font-medium text-[#0B0B0C]">VT323</strong> — {copy.type3Desc}
          </p>
        </ScrollReveal>
      </div>

      {/* Artifact specimens grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Avatar */}
        <ScrollReveal y={20} scale={0.97} duration={0.44}>
          <motion.figure
            whileHover={{ y: -3, transition: { duration: 0.18, ease: EASE_SETTLE } }}
            onMouseEnter={() =>
              onPlaySound?.('hover-card', { sceneIndex: 0, fromUserGesture: false })
            }
            className="m-0 grid gap-2.5 content-start"
          >
            <div className="flex aspect-video items-center justify-center border border-[#0B0B0C]/15 bg-[#F4F3EE] p-4">
              <div className="grid h-32 w-32 place-items-center rounded-full bg-[#0B0B0C] text-[#E9E7E0] text-5xl">
                <NorLogo compact animated={false} />
              </div>
            </div>
            <figcaption className="text-xs text-[#55575A]">{copy.capAvatar}</figcaption>
          </motion.figure>
        </ScrollReveal>

        {/* 2. Business card front */}
        <ScrollReveal y={20} scale={0.97} duration={0.44} delay={0.05}>
          <motion.figure
            whileHover={{ y: -3, transition: { duration: 0.18, ease: EASE_SETTLE } }}
            onMouseEnter={() =>
              onPlaySound?.('hover-card', { sceneIndex: 1, fromUserGesture: false })
            }
            className="m-0 grid gap-2.5 content-start"
          >
            <div className="nor-crt-card flex aspect-video w-full flex-col justify-between bg-[#0B0B0C] p-5 text-[#E9E7E0]">
              <div className="flex justify-between font-osd-nor text-base tracking-[0.08em] text-[#A7ABA6]">
                <span>▶ PLAY</span>
                <span>SP</span>
              </div>
              <div className="text-center text-[clamp(36px,4vw,52px)]">
                <NorLogo animated={false} />
              </div>
              <div className="flex justify-between font-osd-nor text-base tracking-[0.08em] text-[#A7ABA6]">
                <span>{owner.domain.toUpperCase()}</span>
                <span>NOR_</span>
              </div>
            </div>
            <figcaption className="text-xs text-[#55575A]">{copy.capCardFront}</figcaption>
          </motion.figure>
        </ScrollReveal>

        {/* 3. Business card back / CV paper */}
        <ScrollReveal y={20} scale={0.97} duration={0.44} delay={0.1}>
          <motion.figure
            whileHover={{ y: -3, transition: { duration: 0.18, ease: EASE_SETTLE } }}
            onMouseEnter={() =>
              onPlaySound?.('hover-card', { sceneIndex: 2, fromUserGesture: false })
            }
            className="m-0 grid gap-2.5 content-start"
          >
            <div className="nor-crt-card nor-crt-clean flex aspect-video w-full flex-col justify-between border border-[#0B0B0C]/20 bg-[#F4F3EE] p-5 text-[#0B0B0C]">
              <div className="space-y-1">
                <p className="font-serif-nor text-2xl font-light">{owner.fullName}</p>
                <p className="text-xs text-[#55575A]">{copy.capCardBackRole}</p>
              </div>
              <div className="border-t border-[#0B0B0C]/20 pt-2.5 flex justify-between gap-2 font-osd-nor text-sm tracking-[0.05em] text-[#55575A]">
                <span className="shrink-0">DEV · DEVOPS · BA</span>
                <span className="truncate">{owner.githubHandle}</span>
              </div>
            </div>
            <figcaption className="text-xs text-[#55575A]">{copy.capCardBack}</figcaption>
          </motion.figure>
        </ScrollReveal>

        {/* 4. Slide / README cover */}
        <ScrollReveal
          y={20}
          scale={0.97}
          duration={0.44}
          delay={0.05}
          className="md:col-span-2 lg:col-span-2"
        >
          <motion.figure
            whileHover={{ y: -3, transition: { duration: 0.18, ease: EASE_SETTLE } }}
            onMouseEnter={() =>
              onPlaySound?.('hover-card', { sceneIndex: 3, fromUserGesture: false })
            }
            className="m-0 grid gap-2.5 content-start"
          >
            <div className="nor-crt-card flex min-h-[170px] w-full flex-col justify-between bg-[#0B0B0C] p-6 text-[#E9E7E0]">
              <div className="flex justify-between font-osd-nor text-lg tracking-[0.08em] text-[#A7ABA6]">
                <span>TAPE 01 · CASE STUDY</span>
                <span>{owner.domain.toUpperCase()}</span>
              </div>
              <p className="font-serif-nor text-2xl sm:text-3xl font-light text-[#E9E7E0] py-3">
                {copy.capSlideHeadline}
              </p>
              <div className="flex justify-between font-osd-nor text-lg tracking-[0.08em] text-[#A7ABA6]">
                <span>{owner.fullName.toUpperCase()}</span>
                <span>2025 · NOR_</span>
              </div>
            </div>
            <figcaption className="text-xs text-[#55575A]">{copy.capSlide}</figcaption>
          </motion.figure>
        </ScrollReveal>

        {/* 5. Shared Subdomain Top Bar Spec */}
        <ScrollReveal y={20} scale={0.97} duration={0.44} delay={0.1}>
          <motion.figure
            whileHover={{ y: -3, transition: { duration: 0.18, ease: EASE_SETTLE } }}
            onMouseEnter={() =>
              onPlaySound?.('hover-card', { sceneIndex: 4, fromUserGesture: false })
            }
            className="m-0 grid gap-2.5 content-start"
          >
            <div className="flex min-h-[170px] flex-col justify-between border border-[#0B0B0C]/20 bg-[#F4F3EE]">
              <div className="flex items-center justify-between gap-2 bg-[#0B0B0C] px-4 py-3 text-[#E9E7E0]">
                <span className="inline-flex items-baseline gap-1.5 text-lg">
                  <NorLogo animated={false} />
                  <span className="font-osd-nor text-base text-[#A7ABA6]">
                    {copy.capSubdomainSlug}
                  </span>
                </span>
                <span className="font-osd-nor text-sm text-[#A7ABA6]">
                  {copy.capSubdomainBack}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <p className="font-serif-nor text-lg text-[#0B0B0C]">
                  {copy.capSubdomainTitle}
                </p>
                <p className="text-xs text-[#55575A]">{copy.capSubdomainDesc}</p>
              </div>
            </div>
            <figcaption className="text-xs text-[#55575A]">{copy.capSubdomain}</figcaption>
          </motion.figure>
        </ScrollReveal>
      </div>
    </section>
  );
});
