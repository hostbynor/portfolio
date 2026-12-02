import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { ProjectItem } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import type { PlayUiSound } from '../utils/uiSound';
import { NorLogo } from './NorLogo';

interface ProjectModalProps {
  project: ProjectItem | null;
  lang: Language;
  onClose: () => void;
  onPlaySound?: PlayUiSound;
}

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;
const EASE_SHUT = [0.55, 0, 0.25, 1] as const;

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.22, ease: EASE_SETTLE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_SHUT },
  },
};

const sheetVariants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.988,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.26,
      ease: EASE_SETTLE,
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.988,
    transition: {
      duration: 0.18,
      ease: EASE_SHUT,
    },
  },
};

export function ProjectModal({ project, lang, onClose, onPlaySound }: ProjectModalProps) {
  const copy = getPortfolioContent(lang).ui.projectModal;
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [copiedUrl, setCopiedUrl] = useState(false);

  const isOpen = Boolean(project);

  useEffect(() => {
    if (!isOpen) return;
    setCopiedUrl(false);

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, project?.id]);

  const handleCopySubdomain = async () => {
    if (!project) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`https://${project.subdomain}`);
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
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0B0C]/78 p-3 sm:p-6"
        >
          <motion.div
            key={project.id}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${copy.dialogAriaPrefix} ${project.title}`}
            tabIndex={-1}
            data-native-scroll="true"
            variants={sheetVariants}
            className="flex flex-col w-[min(920px,100%)] max-h-[90svh] overflow-hidden border border-[#A7ABA6]/35 bg-[#E9E7E0] bg-clip-padding text-[#0B0B0C] shadow-[0_28px_72px_rgba(11,11,12,0.55)] origin-center outline-none will-change-transform"
          >
            <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
              {/* Subdomain signature top bar — locked rigidly to the ivory window surface */}
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-4 border-b border-[#E9E7E0]/12 bg-[#0B0B0C] px-5 py-4 text-[#E9E7E0] sm:px-8">
                <div className="flex items-center gap-3 min-w-0">
                  <NorLogo className="text-2xl" animated={false} />
                  <span className="font-osd-nor text-xl tracking-[0.06em] text-[#A7ABA6] truncate">
                    / {project.slug}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <motion.button
                    type="button"
                    whileHover={{ x: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 font-osd-nor text-lg tracking-[0.06em] text-[#A7ABA6] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.backHome}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ rotate: 90, scale: 1.06, transition: { duration: 0.2, ease: EASE_SETTLE } }}
                    whileTap={{ scale: 0.92, transition: { duration: 0.1 } }}
                    onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                    onClick={onClose}
                    aria-label={copy.closeAria}
                    className="inline-flex items-center justify-center w-9 h-9 border border-[#A7ABA6]/60 text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>

              <div
                data-native-scroll="true"
                className="nor-no-scrollbar flex-1 overflow-y-auto p-6 sm:p-10 space-y-8"
              >
                {/* Editorial metadata line — zero pills */}
                <div className="space-y-3 border-b border-[#0B0B0C]/15 pb-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-osd-nor text-xl tracking-[0.08em] text-[#55575A]">
                    <span>{project.tapeCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.roles.join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.status}</span>
                  </div>
                  <h2 className="font-serif-nor text-3xl sm:text-4xl font-light text-[#0B0B0C]">
                    {project.title}
                  </h2>
                  <p className="text-base text-[#55575A] max-w-[64ch]">{project.summary}</p>
                </div>

                {/* Subdomain strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 border border-[#0B0B0C]/20 bg-[#F4F3EE] px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                      {copy.subdomainLabel}
                    </p>
                    <p className="font-serif-nor text-xl sm:text-2xl text-[#0B0B0C] break-all">
                      https://{project.subdomain}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={handleCopySubdomain}
                      className="inline-flex items-center gap-2 border border-[#0B0B0C] px-4 py-2 font-osd-nor text-lg tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
                          <span>{copy.copiedUrl}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>{copy.copyUrl}</span>
                        </>
                      )}
                    </motion.button>
                    <motion.a
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      href={`https://${project.subdomain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#0B0B0C] px-4 py-2 font-osd-nor text-lg tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors whitespace-nowrap"
                    >
                      <span>{copy.openSubdomain}</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </motion.a>
                  </div>
                </div>

                {/* 3-step storytelling format: Problem -> Decision -> Outcome */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { code: copy.step1, text: project.problem },
                    { code: copy.step2, text: project.decision },
                    { code: copy.step3, text: project.outcome },
                  ].map((step) => (
                    <div
                      key={step.code}
                      className="border-t border-[#0B0B0C]/25 pt-4 space-y-2"
                    >
                      <p className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                        {step.code}
                      </p>
                      <p className="text-[15px] leading-relaxed text-[#0B0B0C]/90">
                        {step.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Key outcomes row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#0B0B0C]/15 py-5">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="space-y-1">
                      <p className="font-serif-nor text-2xl sm:text-3xl font-light text-[#0B0B0C] tabular-nums">
                        {metric.value}
                      </p>
                      <p className="text-xs text-[#55575A]">{metric.label}</p>
                    </div>
                  ))}
                </div>

                {/* Tech stack as clean unboxed typographic text */}
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                      {copy.stackLabel}
                    </p>
                    <p className="text-sm text-[#0B0B0C]">{project.stack.join(' · ')}</p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.96 }}
                    onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                    onClick={onClose}
                    className="font-osd-nor text-xl tracking-[0.06em] text-[#0B0B0C] border-b border-[#0B0B0C] pb-0.5 hover:text-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer"
                  >
                    {copy.closeTape}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
