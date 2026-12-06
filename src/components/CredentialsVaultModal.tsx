import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Languages,
  Layers,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import rawCredentials from '../data/credentials.json';
import {
  computeCredentialStats,
  filterCredentials,
  groupCredentials,
} from '../utils/credentials';
import type {
  CredentialDomainFilter,
  CredentialItem,
  CredentialKindFilter,
  CredentialViewMode,
} from '../utils/credentials';
import type { Language } from '../utils/i18n';
import type { PlayUiSound } from '../utils/uiSound';
import { CertificateSpecimen } from './CertificateSpecimen';

const ALL_CREDENTIALS = rawCredentials as CredentialItem[];

const DOMAIN_OPTIONS: CredentialDomainFilter[] = [
  'All',
  'DevOps',
  'Developer',
  'Business Analyst',
  'AI & Security',
  'Languages',
];

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;
const EASE_SHUT = [0.55, 0, 0.25, 1] as const;

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22, ease: EASE_SETTLE } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: EASE_SHUT } },
};

const sheetVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.988 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EASE_SETTLE },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.988,
    transition: { duration: 0.18, ease: EASE_SHUT },
  },
};

interface CredentialsVaultModalProps {
  open: boolean;
  lang: Language;
  initialItemId?: string | null;
  initialKind?: CredentialKindFilter;
  onToggleLang?: () => void;
  onClose: () => void;
  onPlaySound?: PlayUiSound;
}

export function CredentialsVaultModal({
  open,
  lang,
  initialItemId = null,
  initialKind = 'all',
  onToggleLang,
  onClose,
  onPlaySound,
}: CredentialsVaultModalProps) {
  const [kindFilter, setKindFilter] = useState<CredentialKindFilter>(initialKind);
  const [domainFilter, setDomainFilter] = useState<CredentialDomainFilter>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<CredentialViewMode>('grid');
  const [groupSpecs, setGroupSpecs] = useState(true);
  const [expandedSpecs, setExpandedSpecs] = useState<Record<string, boolean>>({});
  const [activeItemId, setActiveItemId] = useState<string | null>(initialItemId);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Sync initial selection / kind whenever modal opens
  useEffect(() => {
    if (!open) return;
    setKindFilter(initialKind);
    setDomainFilter('All');
    setQuery('');
    setActiveItemId(initialItemId ?? null);
  }, [open, initialItemId, initialKind]);

  const stats = useMemo(() => computeCredentialStats(ALL_CREDENTIALS), []);

  const filteredItems = useMemo(
    () =>
      filterCredentials(
        ALL_CREDENTIALS,
        { kind: kindFilter, domain: domainFilter, query },
        lang
      ),
    [kindFilter, domainFilter, query, lang]
  );

  const entries = useMemo(
    () => groupCredentials(filteredItems, groupSpecs),
    [filteredItems, groupSpecs]
  );

  const activeItem = useMemo(
    () =>
      activeItemId
        ? ALL_CREDENTIALS.find((item) => item.id === activeItemId) ?? null
        : null,
    [activeItemId]
  );

  const activeIndex = useMemo(() => {
    if (!activeItemId) return -1;
    return filteredItems.findIndex((item) => item.id === activeItemId);
  }, [filteredItems, activeItemId]);

  const handlePrevItem = useCallback(() => {
    if (filteredItems.length <= 1 || activeIndex < 0) return;
    const prevIdx = (activeIndex - 1 + filteredItems.length) % filteredItems.length;
    setActiveItemId(filteredItems[prevIdx].id);
    onPlaySound?.('filter-switch', { direction: -1 });
  }, [filteredItems, activeIndex, onPlaySound]);

  const handleNextItem = useCallback(() => {
    if (filteredItems.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % filteredItems.length;
    setActiveItemId(filteredItems[nextIdx].id);
    onPlaySound?.('filter-switch', { direction: 1 });
  }, [filteredItems, activeIndex, onPlaySound]);

  // Keyboard handling: Escape closes lightbox first, then closes vault; Left/Right navigate lightbox
  useEffect(() => {
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (activeItemId) {
          setActiveItemId(null);
          onPlaySound?.('modal-close');
        } else {
          onCloseRef.current();
        }
        return;
      }
      if (activeItemId && e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevItem();
      } else if (activeItemId && e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextItem();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, activeItemId, handlePrevItem, handleNextItem, onPlaySound]);

  const handleCopyVerifyUrl = async (item: CredentialItem) => {
    if (!item.verifyUrl) return;
    try {
      await navigator.clipboard.writeText(item.verifyUrl);
      onPlaySound?.('copy-success');
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 2000);
    } catch {
      onPlaySound?.('action-error');
    }
  };

  const toggleSpecExpanded = (specId: string) => {
    setExpandedSpecs((prev) => {
      const next = !prev[specId];
      onPlaySound?.('toggle-switch', { direction: next ? 1 : -1 });
      return { ...prev, [specId]: next };
    });
  };

  const resetFilters = () => {
    setKindFilter('all');
    setDomainFilter('All');
    setQuery('');
    onPlaySound?.('filter-switch', { direction: -1 });
  };

  const t =
    lang === 'vi'
      ? {
          dialogAria: 'Kho Chứng chỉ Coursera và Giải thưởng của Trần Nhật Phúc',
          eyebrow: 'KHO LƯU TRỮ CHỨNG CHỈ & GIẢI THƯỞNG',
          title: 'Chứng chỉ Coursera, Chứng nhận & Giải thưởng.',
          statCoursera: 'COURSERA',
          statCerts: 'CHỨNG NHẬN',
          statAwards: 'GIẢI THƯỞNG',
          statSpecs: 'LỘ TRÌNH SPECIALIZATION',
          searchPlaceholder: 'Tìm theo tên khóa học, Coursera, IBM, Google, kỹ năng...',
          searchClearAria: 'Xóa từ khóa tìm kiếm',
          kindAll: 'Tất cả',
          kindCoursera: 'Coursera',
          kindCert: 'Chứng nhận',
          kindAward: 'Giải thưởng',
          domainAll: 'Tất cả mảng',
          groupSpecsLabel: 'Gom Specialization',
          gridAria: 'Xem dạng lưới',
          listAria: 'Xem dạng danh sách',
          showingPrefix: 'HIỂN THỊ',
          showingUnit: 'MỤC',
          coursesUnit: 'KHÓA HỌC TRONG LỘ TRÌNH',
          expandTrack: 'XEM CÁC KHÓA CON',
          collapseTrack: 'THU GỌN LỘ TRÌNH',
          inspectBtn: 'XEM CHI TIẾT',
          verifyBtn: 'VERIFY',
          emptyTitle: 'Không tìm thấy chứng chỉ phù hợp.',
          emptyDesc: 'Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc danh mục.',
          resetBtn: 'ĐẶT LẠI BỘ LỌC',
          closeAria: 'Đóng kho chứng chỉ',
          lightboxCloseAria: 'Đóng khung xem chứng chỉ',
          lightboxBack: 'QUAY LẠI KHO',
          verifyOnCoursera: 'XÁC THỰC TRÊN COURSERA',
          copyLink: 'SAO CHÉP LINK',
          copiedLink: 'ĐÃ CHÉP LINK',
          credentialIdLabel: 'MÃ XÁC THỰC',
          domainLabel: 'LĨNH VỰC',
          skillsLabel: 'KỸ NĂNG LIÊN QUAN',
          prevAria: 'Chứng chỉ trước',
          nextAria: 'Chứng chỉ tiếp theo',
          footerNote: 'Liên kết Verify mở trực tiếp trang xác thực chính thức.',
          tableDate: 'THỜI GIAN',
          tableTitle: 'CHỨNG CHỈ / TỔ CHỨC CẤP',
          tableDomain: 'MẢNG',
          tableAction: 'THAO TÁC',
          kindTagCoursera: 'COURSERA VERIFIED',
          kindTagCert: 'CHỨNG NHẬN CHÍNH THỨC',
          kindTagAward: 'GIẢI THƯỞNG & GHI NHẬN',
        }
      : {
          dialogAria: 'Credentials, Coursera Certificates and Awards Vault of Tran Nhat Phuc',
          eyebrow: 'CREDENTIALS & CERTIFICATES VAULT',
          title: 'Coursera Certificates, Official Credentials & Awards.',
          statCoursera: 'COURSERA',
          statCerts: 'OFFICIAL CERTS',
          statAwards: 'AWARDS',
          statSpecs: 'SPECIALIZATIONS',
          searchPlaceholder: 'Search course title, Coursera, IBM, Google, skills...',
          searchClearAria: 'Clear search query',
          kindAll: 'All',
          kindCoursera: 'Coursera',
          kindCert: 'Certifications',
          kindAward: 'Awards',
          domainAll: 'All Domains',
          groupSpecsLabel: 'Group Specializations',
          gridAria: 'Grid view',
          listAria: 'List view',
          showingPrefix: 'SHOWING',
          showingUnit: 'CREDENTIALS',
          coursesUnit: 'COURSES IN TRACK',
          expandTrack: 'EXPAND COURSES',
          collapseTrack: 'COLLAPSE TRACK',
          inspectBtn: 'INSPECT',
          verifyBtn: 'VERIFY',
          emptyTitle: 'No matching credentials found.',
          emptyDesc: 'Try a different keyword or reset the active filters.',
          resetBtn: 'RESET FILTERS',
          closeAria: 'Close credentials vault',
          lightboxCloseAria: 'Close certificate detail view',
          lightboxBack: 'BACK TO VAULT',
          verifyOnCoursera: 'VERIFY ON COURSERA',
          copyLink: 'COPY VERIFY LINK',
          copiedLink: 'LINK COPIED',
          credentialIdLabel: 'CREDENTIAL ID',
          domainLabel: 'DOMAIN',
          skillsLabel: 'SKILLS COVERED',
          prevAria: 'Previous credential',
          nextAria: 'Next credential',
          footerNote: 'Verify links open directly on the official issuer page.',
          tableDate: 'DATE',
          tableTitle: 'CREDENTIAL / ISSUER',
          tableDomain: 'DOMAIN',
          tableAction: 'ACTION',
          kindTagCoursera: 'COURSERA VERIFIED',
          kindTagCert: 'OFFICIAL CERTIFICATION',
          kindTagAward: 'AWARD & HONOR',
        };

  const kindTabs: { value: CredentialKindFilter; label: string; count: number }[] = [
    { value: 'all', label: t.kindAll, count: stats.total },
    { value: 'coursera', label: t.kindCoursera, count: stats.courseraCount },
    { value: 'certification', label: t.kindCert, count: stats.certificationCount },
    { value: 'award', label: t.kindAward, count: stats.awardCount },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="credentials-vault-backdrop"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              if (activeItemId) {
                setActiveItemId(null);
                onPlaySound?.('modal-close');
              } else {
                onClose();
              }
            }
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0B0C]/80 p-2 sm:p-5 no-print"
        >
          <motion.div
            key="credentials-vault-sheet"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t.dialogAria}
            data-testid="credentials-vault-modal"
            tabIndex={-1}
            data-native-scroll="true"
            variants={sheetVariants}
            className="nor-no-scrollbar relative flex flex-col w-[min(1120px,100%)] h-[92svh] overflow-y-auto md:overflow-hidden border border-[#A7ABA6]/35 bg-[#E9E7E0] text-[#0B0B0C] shadow-[0_28px_72px_rgba(11,11,12,0.58)] outline-none will-change-transform"
          >
            {/* Editorial Vault Header — flows with scroll on mobile, pinned on desktop */}
            <div className="shrink-0 border-b border-[#0B0B0C]/20 bg-[#E9E7E0] px-4 pt-4 pb-3.5 sm:px-8 sm:pt-6 sm:pb-4 space-y-3 sm:space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-osd-nor text-[16px] sm:text-[18px] tracking-[0.08em] text-[#55575A] truncate">
                    {t.eyebrow}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {onToggleLang && (
                      <motion.button
                        type="button"
                        data-testid="vault-lang-toggle"
                        whileHover={{ y: -1, transition: { duration: 0.16 } }}
                        whileTap={{ scale: 0.96 }}
                        onMouseEnter={() =>
                          onPlaySound?.('hover-button', { fromUserGesture: false })
                        }
                        onClick={onToggleLang}
                        className="inline-flex items-center gap-1.5 border border-[#0B0B0C] px-2.5 sm:px-3 py-1.5 sm:py-2 font-osd-nor text-[17px] sm:text-lg leading-none tracking-[0.06em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Languages className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
                        <span>{lang === 'vi' ? 'VI / EN' : 'EN / VI'}</span>
                      </motion.button>
                    )}
                    <motion.button
                      type="button"
                      data-testid="vault-close-btn"
                      whileHover={{
                        rotate: 90,
                        scale: 1.06,
                        transition: { duration: 0.2, ease: EASE_SETTLE },
                      }}
                      whileTap={{ scale: 0.92 }}
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', { fromUserGesture: false })
                      }
                      onClick={onClose}
                      aria-label={t.closeAria}
                      className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 border border-[#0B0B0C]/40 text-[#0B0B0C] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>

                <h2 className="font-serif-nor text-2xl sm:text-3xl font-light text-[#0B0B0C] leading-tight">
                  {t.title}
                </h2>
                <p className="font-osd-nor text-[15px] sm:text-[16px] tracking-[0.06em] text-[#55575A] tabular-nums">
                  {stats.courseraCount} {t.statCoursera} · {stats.certificationCount}{' '}
                  {t.statCerts} · {stats.awardCount} {t.statAwards} ·{' '}
                  {stats.specializationCount} {t.statSpecs}
                </p>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  {/* Search input */}
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#55575A]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      data-testid="vault-search-input"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="w-full border border-[#0B0B0C]/25 bg-[#F4F3EE] pl-9 pr-9 py-2 text-sm text-[#0B0B0C] placeholder:text-[#55575A]/75 focus:border-[#0B0B0C] focus:outline-none transition-colors"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label={t.searchClearAria}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#55575A] hover:text-[#0B0B0C] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Layer 1: Kind segmented tabs */}
                  <div
                    role="group"
                    aria-label="Filter by credential source"
                    className="flex flex-wrap items-center gap-1 border border-[#0B0B0C]/20 bg-[#F4F3EE] p-1 shrink-0"
                  >
                    {kindTabs.map((tab, idx) => {
                      const active = kindFilter === tab.value;
                      return (
                        <button
                          key={tab.value}
                          type="button"
                          data-testid={`vault-kind-${tab.value}`}
                          aria-pressed={active}
                          onMouseEnter={() => {
                            if (!active) {
                              onPlaySound?.('hover-button', {
                                sceneIndex: idx,
                                fromUserGesture: false,
                              });
                            }
                          }}
                          onClick={() => {
                            if (kindFilter !== tab.value) {
                              const prevIdx = kindTabs.findIndex(
                                (item) => item.value === kindFilter
                              );
                              onPlaySound?.('filter-switch', {
                                direction: idx >= prevIdx ? 1 : -1,
                              });
                            }
                            setKindFilter(tab.value);
                          }}
                          className={`relative px-3 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                            active
                              ? 'text-[#E9E7E0]'
                              : 'text-[#55575A] hover:text-[#0B0B0C]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="nor-vault-kind-indicator"
                              transition={{ duration: 0.25, ease: EASE_SETTLE }}
                              aria-hidden="true"
                              className="absolute inset-0 bg-[#0B0B0C]"
                            />
                          )}
                          <span className="relative z-10">
                            {tab.label} ({tab.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Layer 2: Domain selector + Grouping & View toggles */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Filter by technical domain"
                    className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
                  >
                    {DOMAIN_OPTIONS.map((domain, idx) => {
                      const active = domainFilter === domain;
                      const label = domain === 'All' ? t.domainAll : domain;
                      return (
                        <button
                          key={domain}
                          type="button"
                          data-testid={`vault-domain-${domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                          aria-pressed={active}
                          onMouseEnter={() => {
                            if (!active) {
                              onPlaySound?.('hover-button', {
                                sceneIndex: idx,
                                fromUserGesture: false,
                              });
                            }
                          }}
                          onClick={() => {
                            setDomainFilter(domain);
                            onPlaySound?.('filter-switch', { direction: 1 });
                          }}
                          className={`pb-0.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b ${
                            active
                              ? 'border-[#E5372B] text-[#0B0B0C]'
                              : 'border-transparent text-[#55575A] hover:text-[#0B0B0C]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="vault-group-toggle"
                      aria-pressed={groupSpecs}
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', { fromUserGesture: false })
                      }
                      onClick={() => {
                        setGroupSpecs((prev) => {
                          const next = !prev;
                          onPlaySound?.('toggle-switch', { direction: next ? 1 : -1 });
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-osd-nor text-[16px] leading-none tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap ${
                        groupSpecs
                          ? 'border-[#0B0B0C] bg-[#0B0B0C] text-[#E9E7E0]'
                          : 'border-[#0B0B0C]/25 bg-[#F4F3EE] text-[#55575A] hover:text-[#0B0B0C]'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.groupSpecsLabel}</span>
                    </button>

                    <div className="inline-flex border border-[#0B0B0C]/25 bg-[#F4F3EE]">
                      <button
                        type="button"
                        data-testid="vault-view-grid"
                        aria-label={t.gridAria}
                        aria-pressed={viewMode === 'grid'}
                        onClick={() => {
                          setViewMode('grid');
                          onPlaySound?.('filter-switch', { direction: -1 });
                        }}
                        className={`inline-flex items-center justify-center w-8 h-8 transition-colors cursor-pointer ${
                          viewMode === 'grid'
                            ? 'bg-[#0B0B0C] text-[#E9E7E0]'
                            : 'text-[#55575A] hover:text-[#0B0B0C]'
                        }`}
                      >
                        <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        data-testid="vault-view-list"
                        aria-label={t.listAria}
                        aria-pressed={viewMode === 'list'}
                        onClick={() => {
                          setViewMode('list');
                          onPlaySound?.('filter-switch', { direction: 1 });
                        }}
                        className={`inline-flex items-center justify-center w-8 h-8 transition-colors cursor-pointer ${
                          viewMode === 'list'
                            ? 'bg-[#0B0B0C] text-[#E9E7E0]'
                            : 'text-[#55575A] hover:text-[#0B0B0C]'
                        }`}
                      >
                        <List className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable Vault Body */}
            <div
              data-native-scroll="true"
              className="nor-no-scrollbar md:flex-1 md:overflow-y-auto px-4 py-4 sm:px-8 sm:py-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  data-testid="vault-result-count"
                  className="font-osd-nor text-[17px] tracking-[0.06em] text-[#55575A] tabular-nums"
                >
                  {t.showingPrefix} {filteredItems.length} / {stats.total} {t.showingUnit}
                </p>
                {(kindFilter !== 'all' || domainFilter !== 'All' || query) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-osd-nor text-[16px] tracking-[0.06em] text-[#E5372B] hover:underline cursor-pointer"
                  >
                    {t.resetBtn}
                  </button>
                )}
              </div>

              {filteredItems.length === 0 ? (
                <div className="border border-[#0B0B0C]/18 bg-[#F4F3EE] px-6 py-14 text-center space-y-3">
                  <p className="font-serif-nor text-2xl font-light text-[#0B0B0C]">
                    {t.emptyTitle}
                  </p>
                  <p className="text-sm text-[#55575A]">{t.emptyDesc}</p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="border border-[#0B0B0C] bg-[#0B0B0C] px-4 py-2 font-osd-nor text-[18px] tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer"
                    >
                      {t.resetBtn}
                    </button>
                  </div>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="space-y-4 sm:space-y-5">
                  {/* Grouped Specialization Folders first when present */}
                  {entries
                    .filter((entry) => entry.type === 'specialization')
                    .map((entry) => {
                      if (entry.type !== 'specialization') return null;
                      const expanded = Boolean(expandedSpecs[entry.specializationId]);
                      const leadItem = entry.parentItem ?? entry.courses[0];
                      return (
                        <div
                          key={entry.specializationId}
                          data-testid={`vault-spec-${entry.specializationId}`}
                          className="border border-[#0B0B0C]/28 bg-[#F4F3EE] p-4 sm:p-5 space-y-4 transition-colors duration-200 hover:border-[#0B0B0C]/50"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                            <div className="md:col-span-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveItemId(leadItem.id);
                                  onPlaySound?.('modal-open');
                                }}
                                onMouseEnter={() =>
                                  onPlaySound?.('hover-card', { fromUserGesture: false })
                                }
                                className="group block w-full text-left cursor-pointer"
                              >
                                <CertificateSpecimen item={leadItem} lang={lang} />
                              </button>
                            </div>

                            <div className="md:col-span-8 space-y-3">
                              <p className="font-osd-nor text-[16px] tracking-[0.07em] text-[#55575A] tabular-nums">
                                {leadItem.code} · {entry.issuer} · {entry.domain} ·{' '}
                                <span className="text-[#E5372B]">
                                  {entry.courses.length} {t.coursesUnit}
                                </span>
                              </p>
                              <h3 className="font-serif-nor text-2xl font-light text-[#0B0B0C] leading-snug">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveItemId(leadItem.id);
                                    onPlaySound?.('modal-open');
                                  }}
                                  className="text-left hover:text-[#E5372B] transition-colors cursor-pointer"
                                >
                                  {entry.title[lang]}
                                </button>
                              </h3>
                              <p className="text-sm text-[#55575A] leading-relaxed">
                                {leadItem.summary[lang]}
                              </p>
                              <p className="text-xs text-[#55575A]">
                                {leadItem.skills.join(' · ')}
                              </p>

                              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <button
                                  type="button"
                                  data-testid={`vault-spec-expand-${entry.specializationId}`}
                                  aria-expanded={expanded}
                                  onMouseEnter={() =>
                                    onPlaySound?.('hover-button', { fromUserGesture: false })
                                  }
                                  onClick={() => toggleSpecExpanded(entry.specializationId)}
                                  className="inline-flex items-center gap-1.5 border border-[#0B0B0C] bg-[#0B0B0C] px-3.5 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <span>{expanded ? t.collapseTrack : t.expandTrack}</span>
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-200 ${
                                      expanded ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>

                                {entry.verifyUrl && (
                                  <a
                                    href={entry.verifyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onMouseEnter={() =>
                                      onPlaySound?.('hover-button', { fromUserGesture: false })
                                    }
                                    className="inline-flex items-center gap-1 border border-[#0B0B0C]/35 px-3 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:border-[#0B0B0C] hover:text-[#E5372B] transition-colors whitespace-nowrap"
                                  >
                                    <span>{t.verifyBtn}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>

                          <AnimatePresence initial={false}>
                            {expanded && entry.courses.length > 0 && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.24, ease: EASE_SETTLE }}
                                className="overflow-hidden"
                              >
                                <div className="space-y-3.5 border-t border-[#0B0B0C]/15 pt-4">
                                  {entry.courses.map((course, cIdx) => (
                                    <article
                                      key={course.id}
                                      data-testid={`vault-course-${course.id}`}
                                      className="border border-[#0B0B0C]/18 bg-[#E9E7E0]/60 p-3.5 sm:p-4 transition-colors hover:border-[#0B0B0C]/45"
                                    >
                                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                                        <div className="md:col-span-4">
                                          <button
                                            type="button"
                                            onMouseEnter={() =>
                                              onPlaySound?.('hover-card', {
                                                sceneIndex: cIdx,
                                                fromUserGesture: false,
                                              })
                                            }
                                            onClick={() => {
                                              setActiveItemId(course.id);
                                              onPlaySound?.('modal-open');
                                            }}
                                            className="group block w-full text-left cursor-pointer"
                                          >
                                            <CertificateSpecimen item={course} lang={lang} />
                                          </button>
                                        </div>

                                        <div className="md:col-span-8 space-y-2.5">
                                          <p className="font-osd-nor text-[16px] tracking-[0.07em] text-[#55575A] tabular-nums">
                                            {course.code} · {course.issuer} · {course.domain} ·{' '}
                                            <span className="text-[#E5372B]">
                                              {course.displayDate}
                                            </span>
                                          </p>
                                          <h4 className="font-serif-nor text-xl sm:text-2xl font-light text-[#0B0B0C] leading-snug">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setActiveItemId(course.id);
                                                onPlaySound?.('modal-open');
                                              }}
                                              className="text-left hover:text-[#E5372B] transition-colors cursor-pointer"
                                            >
                                              {course.title[lang]}
                                            </button>
                                          </h4>
                                          <p className="text-sm text-[#55575A] leading-relaxed">
                                            {course.summary[lang]}
                                          </p>
                                          {course.skills.length > 0 && (
                                            <p className="text-xs text-[#55575A]">
                                              {course.skills.join(' · ')}
                                            </p>
                                          )}

                                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                            <button
                                              type="button"
                                              onMouseEnter={() =>
                                                onPlaySound?.('hover-button', {
                                                  fromUserGesture: false,
                                                })
                                              }
                                              onClick={() => {
                                                setActiveItemId(course.id);
                                                onPlaySound?.('modal-open');
                                              }}
                                              className="inline-flex items-center gap-1.5 border border-[#0B0B0C] bg-[#0B0B0C] px-3.5 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                                            >
                                              <span>{t.inspectBtn}</span>
                                            </button>
                                            {course.verifyUrl && (
                                              <a
                                                href={course.verifyUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onMouseEnter={() =>
                                                  onPlaySound?.('hover-button', {
                                                    fromUserGesture: false,
                                                  })
                                                }
                                                className="inline-flex items-center gap-1 border border-[#0B0B0C]/35 px-3 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:border-[#0B0B0C] hover:text-[#E5372B] transition-colors whitespace-nowrap"
                                              >
                                                <span>{t.verifyBtn}</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </article>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}

                  {/* Unified Horizontal Showcase Cards for all standalone Coursera courses, Certifications & Awards */}
                  {entries
                    .filter((entry) => entry.type === 'single')
                    .map((entry, idx) => {
                      if (entry.type !== 'single') return null;
                      const item = entry.item;
                      const kindAccent =
                        item.kind === 'coursera'
                          ? t.kindTagCoursera
                          : item.kind === 'certification'
                            ? t.kindTagCert
                            : t.kindTagAward;
                      return (
                        <article
                          key={item.id}
                          data-testid={`vault-card-${item.id}`}
                          className="border border-[#0B0B0C]/28 bg-[#F4F3EE] p-4 sm:p-5 transition-colors duration-200 hover:border-[#0B0B0C]/50"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                            <div className="md:col-span-4">
                              <button
                                type="button"
                                onMouseEnter={() =>
                                  onPlaySound?.('hover-card', {
                                    sceneIndex: idx % 5,
                                    fromUserGesture: false,
                                  })
                                }
                                onClick={() => {
                                  setActiveItemId(item.id);
                                  onPlaySound?.('modal-open');
                                }}
                                className="group block w-full text-left cursor-pointer"
                              >
                                <CertificateSpecimen item={item} lang={lang} />
                              </button>
                            </div>

                            <div className="md:col-span-8 space-y-3">
                              <p className="font-osd-nor text-[16px] tracking-[0.07em] text-[#55575A] tabular-nums">
                                {item.code} · {item.issuer} · {item.domain} ·{' '}
                                <span className="text-[#E5372B]">
                                  {kindAccent} · {item.displayDate}
                                </span>
                              </p>
                              <h3 className="font-serif-nor text-2xl font-light text-[#0B0B0C] leading-snug">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    onPlaySound?.('modal-open');
                                  }}
                                  className="text-left hover:text-[#E5372B] transition-colors cursor-pointer"
                                >
                                  {item.title[lang]}
                                </button>
                              </h3>
                              <p className="text-sm text-[#55575A] leading-relaxed">
                                {item.summary[lang]}
                              </p>
                              {item.skills.length > 0 && (
                                <p className="text-xs text-[#55575A]">
                                  {item.skills.join(' · ')}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <button
                                  type="button"
                                  onMouseEnter={() =>
                                    onPlaySound?.('hover-button', { fromUserGesture: false })
                                  }
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    onPlaySound?.('modal-open');
                                  }}
                                  className="inline-flex items-center gap-1.5 border border-[#0B0B0C] bg-[#0B0B0C] px-3.5 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <span>{t.inspectBtn}</span>
                                </button>

                                {item.verifyUrl && (
                                  <a
                                    href={item.verifyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onMouseEnter={() =>
                                      onPlaySound?.('hover-button', { fromUserGesture: false })
                                    }
                                    className="inline-flex items-center gap-1 border border-[#0B0B0C]/35 px-3 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:border-[#0B0B0C] hover:text-[#E5372B] transition-colors whitespace-nowrap"
                                  >
                                    <span>{t.verifyBtn}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                </div>
              ) : (
                /* Compact Scannable List Mode for 20-50+ items */
                <div className="border-y border-[#0B0B0C]/20 bg-[#F4F3EE] overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#0B0B0C] font-osd-nor text-[16px] sm:text-[17px] tracking-[0.06em] text-[#55575A]">
                        <th className="py-3 pl-3 sm:pl-4 pr-2 sm:pr-3 font-normal w-[76px] sm:w-[96px]">
                          {t.tableDate}
                        </th>
                        <th className="py-3 pr-2 sm:pr-3 font-normal">{t.tableTitle}</th>
                        <th className="hidden md:table-cell py-3 pr-3 font-normal w-[140px]">
                          {t.tableDomain}
                        </th>
                        <th className="py-3 pr-3 sm:pr-4 font-normal text-right whitespace-nowrap">
                          {t.tableAction}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B0B0C]/15">
                      {filteredItems.map((item, idx) => (
                        <tr
                          key={item.id}
                          data-testid={`vault-row-${item.id}`}
                          onMouseEnter={() =>
                            onPlaySound?.('hover-card', {
                              sceneIndex: idx % 5,
                              fromUserGesture: false,
                            })
                          }
                          className="hover:bg-[#0B0B0C]/[0.03] transition-colors"
                        >
                          <td className="py-3.5 pl-3 sm:pl-4 pr-2 sm:pr-3 align-top font-osd-nor text-[17px] sm:text-[18px] text-[#0B0B0C] tabular-nums whitespace-nowrap">
                            {item.displayDate}
                          </td>
                          <td className="py-3.5 pr-2 sm:pr-3 align-top">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveItemId(item.id);
                                onPlaySound?.('modal-open');
                              }}
                              className="text-left font-medium text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer"
                            >
                              {item.title[lang]}
                            </button>
                            <p className="text-xs text-[#55575A] mt-0.5">
                              {item.code} · {item.issuer}
                              {item.credentialId ? ` · ${item.credentialId}` : ''}
                            </p>
                          </td>
                          <td className="hidden md:table-cell py-3.5 pr-3 align-top text-xs text-[#55575A]">
                            {item.domain}
                          </td>
                          <td className="py-3.5 pr-3 sm:pr-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2 sm:gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveItemId(item.id);
                                  onPlaySound?.('modal-open');
                                }}
                                className="font-osd-nor text-[16px] tracking-[0.06em] text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer"
                              >
                                {t.inspectBtn}
                              </button>
                              {item.verifyUrl && (
                                <a
                                  href={item.verifyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hidden sm:inline-flex items-center gap-0.5 font-osd-nor text-[16px] tracking-[0.06em] text-[#55575A] hover:text-[#E5372B] transition-colors"
                                >
                                  <span>{t.verifyBtn}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quiet Vault Footer */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B0B0C]/15 bg-[#E9E7E0] px-5 py-3 sm:px-8 text-xs text-[#55575A]">
              <span>{t.footerNote}</span>
              <span className="font-osd-nor text-[16px] tracking-[0.06em] tabular-nums">
                {stats.total} {t.showingUnit} · HOSTBYNOR.ID.VN
              </span>
            </div>

            {/* Focused Certificate Detail Lightbox */}
            <AnimatePresence>
              {activeItem && (
                <motion.div
                  key="vault-lightbox"
                  data-testid="vault-lightbox"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_SETTLE }}
                  className="absolute inset-0 z-20 flex flex-col bg-[#E9E7E0] overflow-y-auto"
                >
                  <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#0B0B0C]/20 px-5 py-4 sm:px-8">
                    <button
                      type="button"
                      data-testid="vault-lightbox-back"
                      onMouseEnter={() =>
                        onPlaySound?.('hover-button', { fromUserGesture: false })
                      }
                      onClick={() => {
                        setActiveItemId(null);
                        onPlaySound?.('modal-close');
                      }}
                      className="inline-flex items-center gap-1.5 font-osd-nor text-[18px] tracking-[0.06em] text-[#0B0B0C] hover:text-[#E5372B] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>{t.lightboxBack}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {filteredItems.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrevItem}
                            aria-label={t.prevAria}
                            className="inline-flex items-center justify-center w-8 h-8 border border-[#0B0B0C]/30 text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <span className="font-osd-nor text-[17px] text-[#55575A] tabular-nums px-1">
                            {activeIndex >= 0 ? `${activeIndex + 1} / ${filteredItems.length}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={handleNextItem}
                            aria-label={t.nextAria}
                            className="inline-flex items-center justify-center w-8 h-8 border border-[#0B0B0C]/30 text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer"
                          >
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveItemId(null);
                          onPlaySound?.('modal-close');
                        }}
                        aria-label={t.lightboxCloseAria}
                        className="inline-flex items-center justify-center w-8 h-8 border border-[#0B0B0C]/35 text-[#0B0B0C] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
                    <div className="mx-auto max-w-[920px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      <div className="lg:col-span-7">
                        <CertificateSpecimen item={activeItem} lang={lang} variant="full" />
                      </div>

                      <div className="lg:col-span-5 space-y-5">
                        <div className="space-y-2">
                          <p className="font-osd-nor text-[17px] tracking-[0.08em] text-[#55575A] tabular-nums">
                            {activeItem.code} · {activeItem.displayDate} · {activeItem.issuer}
                          </p>
                          <h3 className="font-serif-nor text-2xl sm:text-3xl font-light text-[#0B0B0C] leading-snug">
                            {activeItem.title[lang]}
                          </h3>
                          {activeItem.specializationTitle &&
                            activeItem.format !== 'specialization' && (
                              <p className="text-xs text-[#E5372B]">
                                {activeItem.specializationTitle[lang]}
                              </p>
                            )}
                        </div>

                        <p className="text-sm leading-relaxed text-[#55575A]">
                          {activeItem.summary[lang]}
                        </p>

                        <div className="divide-y divide-[#0B0B0C]/15 border-y border-[#0B0B0C]/15 text-xs">
                          <div className="flex items-center justify-between gap-3 py-2.5">
                            <span className="font-osd-nor text-[16px] text-[#55575A]">
                              {t.domainLabel}
                            </span>
                            <span className="font-medium text-[#0B0B0C]">{activeItem.domain}</span>
                          </div>
                          {activeItem.credentialId && (
                            <div className="flex items-center justify-between gap-3 py-2.5">
                              <span className="font-osd-nor text-[16px] text-[#55575A]">
                                {t.credentialIdLabel}
                              </span>
                              <span className="font-osd-nor text-[16px] text-[#0B0B0C] tabular-nums">
                                {activeItem.credentialId}
                              </span>
                            </div>
                          )}
                          <div className="py-2.5 space-y-1">
                            <p className="font-osd-nor text-[16px] text-[#55575A]">
                              {t.skillsLabel}
                            </p>
                            <p className="text-xs text-[#0B0B0C]">
                              {activeItem.skills.join(' · ')}
                            </p>
                          </div>
                        </div>

                        {activeItem.verifyUrl && (
                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <a
                              href={activeItem.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-testid="vault-lightbox-verify-link"
                              onMouseEnter={() =>
                                onPlaySound?.('hover-button', { fromUserGesture: false })
                              }
                              className="inline-flex items-center gap-2 bg-[#0B0B0C] px-4 py-2.5 font-osd-nor text-[18px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors whitespace-nowrap"
                            >
                              <span>{t.verifyOnCoursera}</span>
                              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              onMouseEnter={() =>
                                onPlaySound?.('hover-button', { fromUserGesture: false })
                              }
                              onClick={() => handleCopyVerifyUrl(activeItem)}
                              className="inline-flex items-center gap-1.5 border border-[#0B0B0C]/40 px-3.5 py-2.5 font-osd-nor text-[18px] leading-none tracking-[0.06em] text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {copiedId === activeItem.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#E5372B]" aria-hidden="true" />
                                  <span>{t.copiedLink}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.copyLink}</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
