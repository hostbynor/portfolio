import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText, Send } from 'lucide-react';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type {
  AwardItem,
  ContactTopicKey,
  ProjectItem,
  RoleCategory,
} from '../data/portfolioData';
import { findAwardIdAtPoint } from '../utils/awardCursor';
import type { AwardRowBounds } from '../utils/awardCursor';
import type { Language } from '../utils/i18n';
import { buildVibrationKeyframes } from '../utils/scrollTactile';
import type { TactileImpulse } from '../utils/scrollTactile';
import {
  filterProjectsByRole,
  validateContactForm,
} from '../utils/storyMath';
import type { ContactFormValues } from '../utils/storyMath';
import type { PlayUiSound } from '../utils/uiSound';
import rawCredentials from '../data/credentials.json';
import {
  computeCredentialStats,
  getFeaturedCertificates,
} from '../utils/credentials';
import type { CredentialItem, CredentialKindFilter } from '../utils/credentials';
import { AwardCursorPreview } from './AwardCursorPreview';
import type { AwardCursorPreviewHandle } from './AwardCursorPreview';
import { BrandSystemSection } from './BrandSystemSection';
import { CertificateSpecimen } from './CertificateSpecimen';
import { NorLogo } from './NorLogo';
import { ScrollReveal, useStableInView } from './ScrollReveal';

const ALL_CREDENTIALS = rawCredentials as CredentialItem[];

interface ArchiveSectionProps {
  lang: Language;
  calm: boolean;
  tactileImpulse: TactileImpulse | null;
  backToTopDocked?: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onOpenCv: () => void;
  onOpenCredentialsVault: (options?: {
    itemId?: string | null;
    kind?: CredentialKindFilter;
  }) => void;
  onJumpToTop: () => void;
  onPlaySound?: PlayUiSound;
}

const TOPIC_KEYS: ContactTopicKey[] = ['hiring', 'freelance', 'collab', 'hello'];

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  topic: 'hiring',
  message: '',
};

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

const AwardRow = memo(function AwardRow({
  award,
  index,
  isActive,
  onRowEnter,
  onRowMove,
}: {
  award: AwardItem;
  index: number;
  isActive: boolean;
  onRowEnter: (awardId: string, clientX: number, clientY: number) => void;
  onRowMove: (clientX: number, clientY: number) => void;
}) {
  const rowRef = useRef<HTMLTableRowElement>(null);
  const visible = useStableInView(rowRef, { enterRatio: 0.1, enterPixels: 20 });
  const delayMs = Math.min(index, 4) * 40;
  const cellMotionStyle = {
    transitionDelay: visible ? `${delayMs}ms` : '0ms',
  };
  const cellMotionClass = `transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform] ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2.5'
  }`;

  return (
    <tr
      ref={rowRef}
      data-testid={`award-row-${award.id}`}
      data-award-row-id={award.id}
      data-hovered={isActive ? 'true' : 'false'}
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch') return;
        onRowEnter(award.id, e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        onRowMove(e.clientX, e.clientY);
      }}
      className={`transition-colors duration-150 ${
        isActive ? 'bg-[#0B0B0C]/[0.05] cursor-none' : 'hover:bg-[#0B0B0C]/[0.03]'
      }`}
    >
      <td className="py-4 pr-3 sm:pr-4 align-top font-osd-nor text-[20px] text-[#0B0B0C] tabular-nums whitespace-nowrap">
        <div className={cellMotionClass} style={cellMotionStyle}>
          {award.year}
        </div>
      </td>
      <td className="py-4 pr-2 sm:pr-4 align-top">
        <div className={`space-y-1 ${cellMotionClass}`} style={cellMotionStyle}>
          <p className="font-medium text-[#0B0B0C]">{award.title}</p>
          <p className="text-xs text-[#55575A]">
            {award.organizer} · {award.note}
          </p>
          <p className="sm:hidden pt-0.5 font-osd-nor text-[15px] tracking-[0.04em] text-[#55575A]">
            {award.role}
          </p>
        </div>
      </td>
      <td className="hidden sm:table-cell py-4 align-top text-xs leading-snug text-[#55575A]">
        <div className={cellMotionClass} style={cellMotionStyle}>
          {award.role}
        </div>
      </td>
    </tr>
  );
});

export const ArchiveSection = memo(function ArchiveSection({
  lang,
  calm,
  tactileImpulse,
  backToTopDocked = true,
  onSelectProject,
  onOpenCv,
  onOpenCredentialsVault,
  onJumpToTop,
  onPlaySound,
}: ArchiveSectionProps) {
  const { owner, projects, experiences, awards, roleLoop, ui } =
    getPortfolioContent(lang);
  const copy = ui.archive;
  const credentialStats = useMemo(() => computeCredentialStats(ALL_CREDENTIALS), []);
  const featuredCertificates = useMemo(
    () => getFeaturedCertificates(ALL_CREDENTIALS, 4),
    []
  );

  const roleFilters = useMemo<{ value: RoleCategory; label: string }[]>(
    () => [
      { value: 'All', label: copy.filterAll },
      { value: 'Business Analyst', label: 'Business Analyst' },
      { value: 'Developer', label: 'Developer' },
      { value: 'DevOps', label: 'DevOps' },
    ],
    [copy.filterAll]
  );

  const archiveRef = useRef<HTMLElement>(null);
  const [archiveImpulseScope, animateArchiveImpulse] = useAnimate();
  const [roleFilter, setRoleFilter] = useState<RoleCategory>('All');
  const [formValues, setFormValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ContactFormValues, string>>
  >({});
  const [submittedInquiry, setSubmittedInquiry] = useState<ContactFormValues | null>(
    null
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hoveredAwardId, setHoveredAwardId] = useState<string | null>(null);
  const awardPreviewRef = useRef<AwardCursorPreviewHandle>(null);
  const awardsTbodyRef = useRef<HTMLTableSectionElement>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const hoveredAwardIdRef = useRef<string | null>(null);

  const hoveredAward = useMemo(
    () =>
      hoveredAwardId ? awards.find((a) => a.id === hoveredAwardId) ?? null : null,
    [awards, hoveredAwardId]
  );

  const activateAwardAtPoint = useCallback(
    (awardId: string, x: number, y: number) => {
      lastPointerRef.current = { x, y };
      const wasInactive = hoveredAwardIdRef.current === null;
      awardPreviewRef.current?.moveTo(x, y, wasInactive);
      if (hoveredAwardIdRef.current !== awardId) {
        hoveredAwardIdRef.current = awardId;
        setHoveredAwardId(awardId);
        const awardIdx = Math.max(
          0,
          awards.findIndex((item) => item.id === awardId)
        );
        onPlaySound?.('hover-film-slide', {
          sceneIndex: awardIdx,
          fromUserGesture: false,
        });
      }
    },
    [awards, onPlaySound]
  );

  const handleAwardRowMove = useCallback((x: number, y: number) => {
    lastPointerRef.current = { x, y };
    awardPreviewRef.current?.moveTo(x, y, false);
  }, []);

  const clearAwardHover = useCallback((clearLastPointer = false) => {
    if (clearLastPointer) {
      lastPointerRef.current = null;
    }
    if (hoveredAwardIdRef.current !== null) {
      hoveredAwardIdRef.current = null;
      setHoveredAwardId(null);
    }
  }, []);

  // Re-evaluate which award row sits under the pointer on scroll/resize (never forcing reflows on pointermove)
  // so simultaneous scrolling + hovering stays seamless while pointer tracking runs at 120fps with zero re-renders.
  useEffect(() => {
    let rafId: number | null = null;

    const syncAwardUnderPointer = () => {
      rafId = null;
      const pt = lastPointerRef.current;
      const tbody = awardsTbodyRef.current;
      if (!pt || !tbody) {
        if (hoveredAwardIdRef.current !== null) {
          clearAwardHover(false);
        }
        return;
      }

      const tbodyRect = tbody.getBoundingClientRect();
      const insideTable =
        pt.x >= tbodyRect.left &&
        pt.x <= tbodyRect.right &&
        pt.y >= tbodyRect.top &&
        pt.y <= tbodyRect.bottom;

      if (!insideTable) {
        if (hoveredAwardIdRef.current !== null) {
          clearAwardHover(false);
        }
        return;
      }

      const topEl = document.elementFromPoint(pt.x, pt.y);
      if (!topEl || !tbody.contains(topEl)) {
        if (hoveredAwardIdRef.current !== null) {
          clearAwardHover(false);
        }
        return;
      }

      const rowEls = tbody.querySelectorAll<HTMLTableRowElement>('tr[data-award-row-id]');
      const rowBounds: AwardRowBounds[] = [];
      rowEls.forEach((tr) => {
        const id = tr.dataset.awardRowId;
        if (!id) return;
        const rect = tr.getBoundingClientRect();
        rowBounds.push({
          id,
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        });
      });

      const matchedId = findAwardIdAtPoint(pt.x, pt.y, rowBounds);
      if (matchedId) {
        activateAwardAtPoint(matchedId, pt.x, pt.y);
      } else if (hoveredAwardIdRef.current !== null) {
        clearAwardHover(false);
      }
    };

    const scheduleSync = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncAwardUnderPointer);
      }
    };

    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        clearAwardHover(true);
        return;
      }
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (hoveredAwardIdRef.current !== null) {
        // Zero-reflow check: if pointer moved over an element outside the awards table, clear hover cleanly
        const tbody = awardsTbodyRef.current;
        if (tbody && e.target instanceof Node && !tbody.contains(e.target)) {
          clearAwardHover(false);
        } else {
          awardPreviewRef.current?.moveTo(e.clientX, e.clientY, false);
        }
      }
    };

    const handleTouchDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        clearAwardHover(true);
      }
    };

    const handleWindowLeave = () => {
      clearAwardHover(true);
    };

    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: true });
    window.addEventListener('pointerdown', handleTouchDown, { passive: true });
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.addEventListener('blur', handleWindowLeave);
    document.addEventListener('mouseleave', handleWindowLeave);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerdown', handleTouchDown);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      window.removeEventListener('blur', handleWindowLeave);
      document.removeEventListener('mouseleave', handleWindowLeave);
    };
  }, [activateAwardAtPoint, clearAwardHover]);

  // Clear stale validation messages in previous language when switching VI <-> EN
  useEffect(() => {
    setFormErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      return validateContactForm(formValues, lang).errors;
    });
  }, [lang]);

  const visibleProjects = useMemo(
    () => filterProjectsByRole(projects, roleFilter),
    [projects, roleFilter]
  );

  useEffect(() => {
    if (!tactileImpulse || calm || !archiveImpulseScope.current || !archiveRef.current) return;
    if (tactileImpulse.kind === 'boundary-top') return;
    if (tactileImpulse.kind === 'snap' && tactileImpulse.zone === 'story') return;

    const rect = archiveRef.current.getBoundingClientRect();
    if (rect.top >= window.innerHeight && tactileImpulse.kind !== 'boundary-bottom') return;

    const kf = buildVibrationKeyframes(
      tactileImpulse.kind,
      tactileImpulse.direction,
      tactileImpulse.intensity
    );

    const yDamp = tactileImpulse.kind === 'boundary-bottom' ? 0.65 : 0.4;
    const calmY = kf.y.map((v) => Number((v * yDamp).toFixed(2)));

    animateArchiveImpulse(
      archiveImpulseScope.current,
      { y: calmY },
      { duration: kf.duration, times: kf.times, ease: 'easeOut' }
    );
  }, [tactileImpulse, calm, archiveImpulseScope, animateArchiveImpulse]);

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(owner.email);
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
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(formValues, lang);
    if (!validation.valid) {
      onPlaySound?.('form-error');
      setFormErrors(validation.errors);
      return;
    }
    onPlaySound?.('form-success');
    setFormErrors({});
    setSubmittedInquiry({ ...formValues });
    setFormValues(INITIAL_FORM);
  };

  const getTopicLabel = (topicKey: string): string => {
    return (
      copy.formTopics[topicKey as ContactTopicKey] ??
      copy.formTopics.hiring
    );
  };

  return (
    <main
      id="archive"
      ref={archiveRef}
      className="relative z-20 overflow-x-clip bg-[#E9E7E0] text-[#0B0B0C] pt-16 pb-20 sm:pt-24 sm:pb-28"
    >
      <div
        ref={archiveImpulseScope}
        data-testid="archive-tactile-layer"
        className="mx-auto grid max-w-[1080px] gap-24 px-5 sm:px-8 will-change-transform"
      >
        {/* SECTION 01: SELECTED SUBDOMAIN PROJECTS */}
        <section id="projects" className="scroll-mt-20 space-y-8 border-t border-[#0B0B0C] pt-10">
          <ScrollReveal
            data-testid="projects-header-reveal"
            y={20}
            duration={0.46}
            innerClassName="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="space-y-2 max-w-[58ch]">
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
                {copy.sec1Eyebrow}
              </p>
              <h2 className="font-serif-nor text-[clamp(32px,4.2vw,52px)] font-light text-[#0B0B0C]">
                {copy.sec1Title}
              </h2>
              <p className="text-[15px] text-[#55575A]">{copy.sec1Sub}</p>
            </div>

            {/* Interactive Role Filter Bar with gliding Noir indicator */}
            <div
              role="group"
              aria-label={copy.filterAria}
              className="flex flex-wrap items-center gap-1 border border-[#0B0B0C]/20 bg-[#F4F3EE] p-1"
            >
              {roleFilters.map((item, idx) => {
                const active = roleFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onMouseEnter={() => {
                      if (!active) {
                        onPlaySound?.('hover-button', {
                          sceneIndex: idx,
                          fromUserGesture: false,
                        });
                      }
                    }}
                    onClick={() => {
                      if (roleFilter !== item.value) {
                        const prevIdx = roleFilters.findIndex(
                          (f) => f.value === roleFilter
                        );
                        onPlaySound?.('filter-switch', {
                          direction: idx >= prevIdx ? 1 : -1,
                        });
                      }
                      setRoleFilter(item.value);
                    }}
                    aria-pressed={active}
                    className={`relative px-3.5 py-2 font-osd-nor text-[18px] leading-none tracking-[0.05em] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-[#E9E7E0]'
                        : 'text-[#55575A] hover:text-[#0B0B0C]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nor-role-filter-indicator"
                        transition={{ duration: 0.3, ease: EASE_SETTLE }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#0B0B0C]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          <p className="font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A] tabular-nums">
            {copy.showingPrefix} {visibleProjects.length} / {projects.length} {copy.showingUnit}
          </p>

          <div className="border-y border-[#0B0B0C]/20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${lang}-${roleFilter}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_SETTLE }}
                className="divide-y divide-[#0B0B0C]/20"
              >
                {visibleProjects.map((project, index) => (
                  <ScrollReveal
                    key={project.id}
                    y={18}
                    duration={0.42}
                    delay={Math.min(index, 3) * 0.045}
                  >
                    <article className="group grid grid-cols-1 lg:grid-cols-12 gap-5 py-7 items-start">
                      <div className="lg:col-span-3 space-y-1">
                        <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A] tabular-nums">
                          {project.tapeCode} · {project.year}
                        </p>
                        <p className="text-xs text-[#55575A]">
                          {project.roles.join(' / ')}
                        </p>
                      </div>

                      <div className="lg:col-span-6 space-y-2.5">
                        <h3 className="font-serif-nor text-2xl sm:text-[28px] font-light text-[#0B0B0C]">
                          <motion.button
                            type="button"
                            whileHover={{ x: 4, transition: { duration: 0.18, ease: EASE_SETTLE } }}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-card', {
                                sceneIndex: index,
                                fromUserGesture: false,
                              })
                            }
                            onClick={() => onSelectProject(project)}
                            className="text-left hover:text-[#E5372B] transition-colors cursor-pointer"
                          >
                            {project.title}
                          </motion.button>
                        </h3>
                        <p className="text-[15px] text-[#55575A] max-w-[58ch]">
                          {project.summary}
                        </p>
                        <p className="text-xs text-[#55575A]">
                          {project.stack.join(' · ')}
                        </p>
                      </div>

                      <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-3">
                        <span className="font-osd-nor text-[19px] tracking-[0.04em] text-[#0B0B0C] break-all">
                          {project.subdomain}
                        </span>
                        <motion.button
                          type="button"
                          whileHover={{ y: -1, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                          whileTap={{ scale: 0.96, transition: { duration: 0.1 } }}
                          onMouseEnter={() =>
                            onPlaySound?.('hover-button', {
                              sceneIndex: index,
                              fromUserGesture: false,
                            })
                          }
                          onClick={() => onSelectProject(project)}
                          className="group/btn inline-flex items-center gap-1.5 border border-[#0B0B0C] px-4 py-2 font-osd-nor text-[18px] tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap w-fit"
                        >
                          <span>{copy.viewTapeBtn}</span>
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </motion.button>
                      </div>
                    </article>
                  </ScrollReveal>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* SECTION 02: THREE ROLES LOOP */}
        <section id="roles" className="scroll-mt-20 space-y-8 border-t border-[#0B0B0C] pt-10">
          <ScrollReveal y={20} duration={0.46} innerClassName="space-y-2 max-w-[60ch]">
            <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
              {copy.sec2Eyebrow}
            </p>
            <h2 className="font-serif-nor text-[clamp(32px,4.2vw,52px)] font-light text-[#0B0B0C]">
              {copy.sec2Title}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roleLoop.map((role, index) => (
              <ScrollReveal
                key={role.title}
                y={22}
                scale={0.97}
                duration={0.44}
                delay={index * 0.075}
                className="flex"
                innerClassName="flex w-full"
              >
                <motion.div
                  data-testid={`role-loop-card-${index}`}
                  whileHover={{ y: -4, transition: { duration: 0.18, ease: EASE_SETTLE } }}
                  onMouseEnter={() =>
                    onPlaySound?.('hover-card', {
                      sceneIndex: index,
                      fromUserGesture: false,
                    })
                  }
                  className="flex w-full flex-col justify-between gap-6 border border-[#0B0B0C]/15 bg-[#F4F3EE] p-6 transition-colors duration-200 hover:border-[#0B0B0C]/45"
                >
                  <div className="space-y-3">
                    <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
                      {role.index} · {role.title.toUpperCase()}
                    </p>
                    <h3 className="font-serif-nor text-2xl font-light text-[#0B0B0C]">
                      {role.motto}
                    </h3>
                    <p className="text-[14.5px] leading-relaxed text-[#55575A]">
                      {role.description}
                    </p>
                  </div>
                  <ul className="m-0 list-none space-y-1.5 border-t border-[#0B0B0C]/15 pt-4 p-0 text-xs text-[#0B0B0C]">
                    {role.practices.map((practice) => (
                      <li key={practice}>{practice}</li>
                    ))}
                  </ul>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* SECTION 03: EXPERIENCE, EDUCATION & AWARDS */}
        <section id="awards" className="scroll-mt-20 space-y-10 border-t border-[#0B0B0C] pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ScrollReveal
              y={20}
              duration={0.46}
              className="lg:col-span-5"
              innerClassName="space-y-6"
            >
              <div className="space-y-3">
                <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
                  {copy.sec3Eyebrow}
                </p>
                <h2 className="font-serif-nor text-[clamp(32px,4.2vw,52px)] font-light text-[#0B0B0C]">
                  {copy.sec3Title}
                </h2>
                <p className="text-[15px] text-[#55575A]">{copy.sec3Sub}</p>
              </div>

              {/* Compact Real Experience & Education Dossier */}
              <div className="space-y-4 border-t border-[#0B0B0C]/20 pt-5">
                <p className="font-osd-nor text-[18px] tracking-[0.08em] text-[#55575A]">
                  {copy.experienceLabel}
                </p>
                <div className="space-y-4">
                  {experiences.map((exp, idx) => (
                    <div
                      key={exp.id}
                      onMouseEnter={() =>
                        onPlaySound?.('hover-card', {
                          sceneIndex: idx,
                          fromUserGesture: false,
                        })
                      }
                      className="space-y-1 border-l-2 border-[#0B0B0C]/25 pl-3.5 transition-colors hover:border-[#E5372B]"
                    >
                      <p className="font-osd-nor text-[17px] tracking-[0.05em] text-[#55575A] tabular-nums">
                        {exp.period}
                      </p>
                      <p className="text-sm font-medium text-[#0B0B0C]">
                        {exp.organization}
                      </p>
                      <p className="text-xs text-[#55575A]">{exp.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-[#0B0B0C]/20 pt-4 text-xs text-[#55575A]">
                <p className="font-osd-nor text-[18px] tracking-[0.08em] text-[#55575A]">
                  {copy.educationLabel} · {copy.languagesCertsLabel}
                </p>
                <p className="text-sm font-medium text-[#0B0B0C]">{owner.education}</p>
                <p>
                  {owner.degree} · {owner.graduation} ·{' '}
                  <strong className="font-medium text-[#0B0B0C]">{owner.gpa}</strong>
                </p>
                <p>{owner.certification}</p>
                <p>{owner.languages.slice(0, 2).join(' · ')}</p>
              </div>
            </ScrollReveal>

            <ScrollReveal
              y={18}
              duration={0.46}
              delay={0.05}
              data-testid="awards-table-container"
              className="lg:col-span-7 overflow-x-clip"
            >
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#0B0B0C] font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A]">
                    <th className="w-[82px] py-3 pr-3 sm:pr-4 font-normal">
                      {copy.tableYear}
                    </th>
                    <th className="py-3 pr-3 sm:pr-4 font-normal">
                      {copy.tableAward}
                    </th>
                    <th className="hidden sm:table-cell sm:w-[155px] py-3 font-normal">
                      {copy.tableRole}
                    </th>
                  </tr>
                </thead>
                <tbody
                  ref={awardsTbodyRef}
                  onPointerLeave={() => {
                    clearAwardHover(false);
                  }}
                  className={`divide-y divide-[#0B0B0C]/18 ${
                    hoveredAward ? 'cursor-none [&_*]:cursor-none' : ''
                  }`}
                >
                  {awards.map((award, index) => (
                    <AwardRow
                      key={award.id}
                      award={award}
                      index={index}
                      isActive={hoveredAward?.id === award.id}
                      onRowEnter={activateAwardAtPoint}
                      onRowMove={handleAwardRowMove}
                    />
                  ))}
                </tbody>
              </table>
            </ScrollReveal>
          </div>
          {/* Curated Coursera & Official Certificates Highlight Shelf */}
          <ScrollReveal
            y={18}
            duration={0.46}
            data-testid="credentials-highlight-shelf"
            innerClassName="space-y-6 border-t border-[#0B0B0C]/20 pt-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-osd-nor text-[18px] tracking-[0.08em] text-[#55575A]">
                  {lang === 'vi'
                    ? 'CHỨNG CHỈ COURSERA & CHỨNG NHẬN CHUYÊN MÔN'
                    : 'COURSERA & OFFICIAL CERTIFICATIONS'}
                </p>
                <p className="font-osd-nor text-[17px] tracking-[0.06em] text-[#0B0B0C] tabular-nums">
                  {credentialStats.courseraCount} COURSERA · {credentialStats.certificationCount}{' '}
                  {lang === 'vi' ? 'CHỨNG NHẬN' : 'OFFICIAL CERTS'} ·{' '}
                  {credentialStats.awardCount} {lang === 'vi' ? 'GIẢI THƯỞNG' : 'AWARDS'}
                </p>
              </div>

              <motion.button
                type="button"
                data-testid="open-credentials-vault-btn"
                whileHover={{ y: -1, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                whileTap={{ scale: 0.96, transition: { duration: 0.1 } }}
                onMouseEnter={() =>
                  onPlaySound?.('hover-button', { sceneIndex: 2, fromUserGesture: false })
                }
                onClick={() => onOpenCredentialsVault({ kind: 'all', itemId: null })}
                className="group/vault inline-flex items-center gap-2 bg-[#0B0B0C] px-4 py-2.5 font-osd-nor text-[18px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {lang === 'vi'
                    ? `MỞ KHO CHỨNG CHỈ (${credentialStats.total})`
                    : `OPEN CREDENTIALS VAULT (${credentialStats.total})`}
                </span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover/vault:translate-x-0.5 group-hover/vault:-translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredCertificates.map((cert, idx) => (
                <article
                  key={cert.id}
                  data-testid={`featured-cert-${cert.id}`}
                  className="group flex flex-col justify-between gap-3.5 border border-[#0B0B0C]/18 bg-[#F4F3EE] p-3.5 transition-colors duration-200 hover:border-[#0B0B0C]/50"
                >
                  <div className="space-y-3">
                    <button
                      type="button"
                      onMouseEnter={() =>
                        onPlaySound?.('hover-card', {
                          sceneIndex: idx,
                          fromUserGesture: false,
                        })
                      }
                      onClick={() =>
                        onOpenCredentialsVault({ kind: 'all', itemId: cert.id })
                      }
                      className="block w-full text-left cursor-pointer"
                    >
                      <CertificateSpecimen item={cert} lang={lang} />
                    </button>

                    <div className="space-y-1">
                      <p className="font-osd-nor text-[15px] tracking-[0.06em] text-[#55575A] tabular-nums">
                        {cert.code} · {cert.displayDate}
                      </p>
                      <h3 className="font-serif-nor text-[19px] font-light leading-snug text-[#0B0B0C]">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenCredentialsVault({ kind: 'all', itemId: cert.id })
                          }
                          className="text-left hover:text-[#E5372B] transition-colors cursor-pointer"
                        >
                          {cert.title[lang]}
                        </button>
                      </h3>
                      <p className="text-xs text-[#55575A]">{cert.issuer}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#0B0B0C]/12 pt-2.5">
                    <button
                      type="button"
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', {
                          sceneIndex: idx,
                          fromUserGesture: false,
                        })
                      }
                      onClick={() =>
                        onOpenCredentialsVault({ kind: 'all', itemId: cert.id })
                      }
                      className="font-osd-nor text-[16px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'vi' ? 'XEM CHI TIẾT' : 'INSPECT'}
                    </button>

                    {cert.verifyUrl ? (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() =>
                          onPlaySound?.('hover-button', { fromUserGesture: false })
                        }
                        className="inline-flex items-center gap-0.5 font-osd-nor text-[16px] leading-none tracking-[0.06em] text-[#55575A] hover:text-[#E5372B] transition-colors whitespace-nowrap"
                      >
                        <span>VERIFY</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-osd-nor text-[14px] leading-none tracking-[0.05em] text-[#55575A]/80">
                        {cert.domain.toUpperCase()}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </ScrollReveal>

          <AwardCursorPreview
            ref={awardPreviewRef}
            activeAward={hoveredAward}
            calm={calm}
            lang={lang}
          />
        </section>

        {/* SECTION 04: BRAND SYSTEM & PRINT/DIGITAL ARTIFACTS */}
        <BrandSystemSection lang={lang} onPlaySound={onPlaySound} />

        {/* SECTION 05: CONTACT */}
        <section id="contact" className="scroll-mt-20 space-y-10 border-t border-[#0B0B0C] pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <ScrollReveal
              y={20}
              duration={0.46}
              className="lg:col-span-5"
              innerClassName="space-y-6"
            >
              <div className="space-y-2">
                <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
                  {copy.sec5Eyebrow}
                </p>
                <h2 className="font-serif-nor text-[clamp(32px,4.2vw,52px)] font-light text-[#0B0B0C]">
                  {copy.sec5Title}
                </h2>
                <p className="text-[15px] text-[#55575A]">{copy.sec5Sub}</p>
              </div>

              <div className="divide-y divide-[#0B0B0C]/18 border-y border-[#0B0B0C]/18 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <span className="font-osd-nor text-[18px] text-[#55575A]">
                    {copy.emailLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${owner.email}`}
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', {
                          sceneIndex: 0,
                          fromUserGesture: false,
                        })
                      }
                      className="font-medium text-[#0B0B0C] hover:text-[#E5372B] transition-colors break-all"
                    >
                      {owner.email}
                    </a>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', {
                          sceneIndex: 1,
                          fromUserGesture: false,
                        })
                      }
                      onClick={handleCopyEmail}
                      aria-label={copy.copyEmailAria}
                      className="inline-flex items-center gap-1 border border-[#0B0B0C]/40 px-2.5 py-1 font-osd-nor text-base text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#E5372B]" aria-hidden="true" />
                          <span>{copy.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copy.copy}</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <span className="font-osd-nor text-[18px] text-[#55575A]">
                    {copy.phoneLabel}
                  </span>
                  <a
                    href={owner.phoneHref}
                    onMouseEnter={() =>
                      onPlaySound?.('hover-button', {
                        sceneIndex: 1,
                        fromUserGesture: false,
                      })
                    }
                    className="text-[#0B0B0C] hover:text-[#E5372B] transition-colors tabular-nums"
                  >
                    {owner.phone}
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <span className="font-osd-nor text-[18px] text-[#55575A]">
                    {copy.locationLabel}
                  </span>
                  <span className="text-[#0B0B0C]">{owner.location}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <span className="font-osd-nor text-[18px] text-[#55575A]">
                    {copy.githubLabel}
                  </span>
                  <a
                    href={owner.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() =>
                      onPlaySound?.('hover-button', {
                        sceneIndex: 2,
                        fromUserGesture: false,
                      })
                    }
                    className="text-[#0B0B0C] hover:text-[#E5372B] transition-colors"
                  >
                    {owner.githubHandle} ↗
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <span className="font-osd-nor text-[18px] text-[#55575A]">
                    {copy.cvLabel}
                  </span>
                  <motion.button
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.97 }}
                    onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                    onClick={onOpenCv}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.cvAction}</span>
                  </motion.button>
                </div>
              </div>
            </ScrollReveal>

            {/* Interactive Validated Contact Form */}
            <ScrollReveal
              y={20}
              scale={0.98}
              duration={0.48}
              delay={0.06}
              className="lg:col-span-7"
              innerClassName="border border-[#0B0B0C]/20 bg-[#F4F3EE] p-6 sm:p-8"
            >
              <AnimatePresence mode="wait">
                {submittedInquiry ? (
                  <motion.div
                    key="contact-confirmed"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.34, ease: EASE_SETTLE }}
                    className="space-y-4 py-6"
                  >
                    <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#E5372B]">
                      {copy.formConfirmedBadge}
                    </p>
                    <h3 className="font-serif-nor text-3xl font-light text-[#0B0B0C]">
                      {copy.formThanksPrefix} {submittedInquiry.name}.
                    </h3>
                    <p className="text-[15px] text-[#55575A] max-w-[52ch]">
                      {copy.formConfirmBodyBefore}
                      {getTopicLabel(submittedInquiry.topic)}
                      {copy.formConfirmBodyMiddle}
                      <span className="font-medium text-[#0B0B0C]">
                        {submittedInquiry.email}
                      </span>
                      {copy.formConfirmBodyAfter}
                    </p>
                    <div className="pt-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                        onClick={() => setSubmittedInquiry(null)}
                        className="border border-[#0B0B0C] px-5 py-2.5 font-osd-nor text-[19px] tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer"
                      >
                        {copy.formSendAnother}
                      </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: EASE_SETTLE }}
                    onSubmit={handleContactSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A]"
                        >
                          {copy.formNameLabel}
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          value={formValues.name}
                          onChange={(e) => {
                            setFormValues((prev) => ({ ...prev, name: e.target.value }));
                            if (formErrors.name) {
                              setFormErrors((prev) => ({ ...prev, name: undefined }));
                            }
                          }}
                          placeholder={copy.formNamePlaceholder}
                          aria-invalid={Boolean(formErrors.name)}
                          className="w-full border border-[#0B0B0C]/30 bg-[#E9E7E0]/60 px-3.5 py-2.5 text-sm text-[#0B0B0C] placeholder:text-[#55575A]/60 focus:border-[#0B0B0C] focus:outline-none transition-colors"
                        />
                        {formErrors.name && (
                          <p role="alert" className="text-xs text-[#E5372B]">
                            {formErrors.name}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A]"
                        >
                          {copy.formEmailLabel}
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          value={formValues.email}
                          onChange={(e) => {
                            setFormValues((prev) => ({ ...prev, email: e.target.value }));
                            if (formErrors.email) {
                              setFormErrors((prev) => ({ ...prev, email: undefined }));
                            }
                          }}
                          placeholder={copy.formEmailPlaceholder}
                          aria-invalid={Boolean(formErrors.email)}
                          className="w-full border border-[#0B0B0C]/30 bg-[#E9E7E0]/60 px-3.5 py-2.5 text-sm text-[#0B0B0C] placeholder:text-[#55575A]/60 focus:border-[#0B0B0C] focus:outline-none transition-colors"
                        />
                        {formErrors.email && (
                          <p role="alert" className="text-xs text-[#E5372B]">
                            {formErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-topic"
                        className="block font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A]"
                      >
                        {copy.formTopicLabel}
                      </label>
                      <select
                        id="contact-topic"
                        name="topic"
                        value={formValues.topic}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, topic: e.target.value }))
                        }
                        className="w-full border border-[#0B0B0C]/30 bg-[#E9E7E0]/60 px-3.5 py-2.5 text-sm text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none transition-colors"
                      >
                        {TOPIC_KEYS.map((key) => (
                          <option key={key} value={key}>
                            {copy.formTopics[key]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block font-osd-nor text-[18px] tracking-[0.06em] text-[#55575A]"
                      >
                        {copy.formMessageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        value={formValues.message}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, message: e.target.value }));
                          if (formErrors.message) {
                            setFormErrors((prev) => ({ ...prev, message: undefined }));
                          }
                        }}
                        placeholder={copy.formMessagePlaceholder}
                        aria-invalid={Boolean(formErrors.message)}
                        className="w-full border border-[#0B0B0C]/30 bg-[#E9E7E0]/60 px-3.5 py-2.5 text-sm text-[#0B0B0C] placeholder:text-[#55575A]/60 focus:border-[#0B0B0C] focus:outline-none resize-y transition-colors"
                      />
                      {formErrors.message && (
                        <p role="alert" className="text-xs text-[#E5372B]">
                          {formErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-[#55575A] break-all">
                        {copy.formOrEmailPrefix} {owner.email}
                      </p>
                      <motion.button
                        type="submit"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.16, ease: EASE_SETTLE }}
                        onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                        className="inline-flex items-center gap-2 bg-[#0B0B0C] px-6 py-3 font-osd-nor text-[20px] tracking-[0.08em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{copy.formSubmitBtn}</span>
                        <Send className="w-4 h-4" aria-hidden="true" />
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </ScrollReveal>
          </div>
        </section>

        {/* QUIET EDITORIAL FOOTER */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#0B0B0C]/25 pt-8 text-sm text-[#55575A]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <NorLogo className="text-2xl text-[#0B0B0C]" animated={false} />
            <span>{owner.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>{owner.domain}</span>
            <span aria-hidden="true">·</span>
            <span>{owner.conceptMotto}</span>
          </div>
          <button
            id="footer-back-to-top-slot"
            type="button"
            data-testid="footer-back-to-top"
            onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
            onClick={onJumpToTop}
            className="inline-flex items-center gap-1.5 bg-transparent py-2 px-0 font-osd-nor text-[19px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{copy.rewindTop}</span>
            <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </main>
  );
});
