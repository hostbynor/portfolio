import { useEffect, useRef } from 'react';
import { Languages, Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import type { PlayUiSound } from '../utils/uiSound';
import { NorLogo } from './NorLogo';

interface CvPreviewModalProps {
  open: boolean;
  lang: Language;
  onToggleLang?: () => void;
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

export function CvPreviewModal({
  open,
  lang,
  onToggleLang,
  onClose,
  onPlaySound,
}: CvPreviewModalProps) {
  const { owner, experiences, projects, awards, roleLoop, ui } =
    getPortfolioContent(lang);
  const copy = ui.cvModal;
  const hud = ui.hud;

  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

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
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cv-modal-backdrop"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="nor-cv-print-root fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0B0C]/78 p-3 sm:p-6"
        >
          <motion.div
            key="cv-modal-sheet"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={copy.dialogAria}
            tabIndex={-1}
            data-native-scroll="true"
            variants={sheetVariants}
            className="nor-cv-print-sheet nor-no-scrollbar w-[min(900px,100%)] max-h-[90svh] overflow-y-auto border border-[#A7ABA6]/35 bg-[#F4F3EE] bg-clip-padding text-[#0B0B0C] shadow-[0_28px_72px_rgba(11,11,12,0.55)] origin-center outline-none will-change-transform"
          >
            {/* Clean ivory paper CV — zero scanline noise for effortless reading & printing */}
            <div className="nor-cv-print-body p-6 sm:p-10 space-y-7 print:space-y-4">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <h2 className="font-serif-nor text-3xl sm:text-4xl font-light text-[#0B0B0C]">
                        {owner.fullName}
                      </h2>
                      <NorLogo className="text-2xl text-[#0B0B0C]" animated={false} />
                    </div>
                    <p className="text-sm font-medium text-[#0B0B0C]">{owner.rolesLine}</p>
                    <p className="text-xs text-[#55575A] leading-relaxed">
                      {owner.location} · {owner.phone} · {owner.email} · {owner.githubHandle} ·{' '}
                      {owner.domain}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 no-print">
                    {onToggleLang && (
                      <motion.button
                        type="button"
                        data-testid="cv-lang-toggle"
                        whileHover={{ y: -1, transition: { duration: 0.16 } }}
                        whileTap={{ scale: 0.96 }}
                        onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                        onClick={onToggleLang}
                        aria-label={hud.langSwitchAria}
                        className="inline-flex items-center gap-1.5 border border-[#0B0B0C] px-3 py-2 font-osd-nor text-lg leading-none tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Languages className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
                        <span>{lang === 'vi' ? 'VI / EN' : 'EN / VI'}</span>
                      </motion.button>
                    )}
                    <motion.button
                      type="button"
                      whileHover={{ y: -1, transition: { duration: 0.16 } }}
                      whileTap={{ scale: 0.96 }}
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={() => {
                        onPlaySound?.('download-chime');
                        window.print();
                      }}
                      className="inline-flex items-center gap-2 bg-[#0B0B0C] px-4 py-2 font-osd-nor text-lg leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.printBtn}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ rotate: 90, scale: 1.06, transition: { duration: 0.2, ease: EASE_SETTLE } }}
                      whileTap={{ scale: 0.92, transition: { duration: 0.1 } }}
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={onClose}
                      aria-label={copy.closeAria}
                      className="inline-flex items-center justify-center w-9 h-9 border border-[#0B0B0C]/40 text-[#0B0B0C] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-[#0B0B0C]"
                />
              </div>

              {/* Summary */}
              <section className="space-y-1.5">
                <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                  {copy.summaryHeading}
                </h3>
                <p className="text-sm leading-relaxed text-[#0B0B0C]/90">{owner.summary}</p>
              </section>

              {/* Education & Core Skills */}
              <div className="nor-cv-print-two-col nor-cv-avoid-break grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#0B0B0C]/20 pt-6 print:pt-4">
                <section className="space-y-2">
                  <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                    {copy.educationHeading}
                  </h3>
                  <p className="text-sm font-medium text-[#0B0B0C]">{owner.education}</p>
                  <p className="text-sm text-[#55575A]">{owner.degree}</p>
                  <p className="text-sm text-[#0B0B0C] font-medium">
                    {owner.gpa} · {owner.graduation}
                  </p>
                  <p className="text-xs text-[#55575A]">{owner.scholarship}</p>
                  <div className="pt-2 space-y-1">
                    <p className="font-osd-nor text-base tracking-[0.08em] text-[#55575A]">
                      {copy.certsLanguagesHeading}
                    </p>
                    <p className="text-xs text-[#0B0B0C]">
                      <span className="font-medium">{copy.certificationLabel}: </span>
                      {owner.certification}
                    </p>
                    <ul className="m-0 list-disc pl-4 space-y-0.5 text-xs text-[#55575A]">
                      {owner.languages.map((langLine) => (
                        <li key={langLine}>{langLine}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                    {copy.skillsHeading}
                  </h3>
                  <div className="space-y-2.5 text-sm">
                    {roleLoop.map((role) => (
                      <div key={role.title}>
                        <span className="font-medium text-[#0B0B0C]">{role.title}: </span>
                        <span className="text-[#55575A]">{role.practices.join(' · ')}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Professional Experience */}
              <section className="space-y-4 border-t border-[#0B0B0C]/20 pt-6 print:pt-4 print:space-y-3">
                <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                  {copy.experienceHeading}
                </h3>
                <div className="space-y-5 print:space-y-3.5">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="nor-cv-avoid-break space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-[#0B0B0C]">{exp.organization}</p>
                        <p className="font-osd-nor text-base text-[#55575A] tabular-nums">
                          {exp.period}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#55575A]">
                        {exp.role} · {exp.location}
                      </p>
                      <ul className="m-0 list-disc pl-4 space-y-1 text-sm text-[#55575A]">
                        {exp.highlights.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Featured Projects */}
              <section className="space-y-3 border-t border-[#0B0B0C]/20 pt-6 print:pt-4 print:space-y-2.5">
                <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                  {copy.projectsHeading}
                </h3>
                <div className="space-y-3.5 print:space-y-2.5">
                  {projects.map((project) => (
                    <div key={project.id} className="nor-cv-avoid-break space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-[#0B0B0C]">{project.title}</p>
                        <p className="font-osd-nor text-base text-[#55575A] tabular-nums">
                          {project.subdomain} · {project.year}
                        </p>
                      </div>
                      <p className="text-sm text-[#55575A]">{project.outcome}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Honors, Scholarships & Leadership */}
              <section className="nor-cv-avoid-break space-y-2.5 border-t border-[#0B0B0C]/20 pt-6 print:pt-4 print:space-y-2">
                <h3 className="font-osd-nor text-lg tracking-[0.08em] text-[#55575A]">
                  {copy.awardsHeading}
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {awards.map((award) => (
                    <li
                      key={award.id}
                      className="flex flex-wrap items-baseline justify-between gap-2"
                    >
                      <span className="text-[#0B0B0C]">{award.title}</span>
                      <span className="text-xs text-[#55575A] tabular-nums">
                        {award.year} · {award.organizer}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
