import { memo, useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import type { CredentialItem } from '../utils/credentials';
import type { Language } from '../utils/i18n';
import { AWARD_EVENT_IMAGES } from './AwardCursorPreview';

interface CertificateSpecimenProps {
  item: CredentialItem;
  lang: Language;
  variant?: 'compact' | 'full';
  className?: string;
}

/**
 * Renders either a real certificate/award image (with graceful onError fallback)
 * or an archival editorial Certificate Specimen plate on ivory stock so every
 * credential looks crisp and intentional even before custom screenshots are added.
 */
export const CertificateSpecimen = memo(function CertificateSpecimen({
  item,
  lang,
  variant = 'compact',
  className = '',
}: CertificateSpecimenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const awardAsset = item.awardImageKey ? AWARD_EVENT_IMAGES[item.awardImageKey] : undefined;
  const resolvedSrc = !imgFailed ? item.image || awardAsset?.src : undefined;
  const isFull = variant === 'full';

  if (resolvedSrc) {
    return (
      <div
        className={`relative overflow-hidden border border-[#0B0B0C]/18 bg-[#0B0B0C] ${
          isFull ? 'aspect-[16/10]' : 'aspect-[4/3]'
        } ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={item.title[lang]}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 border border-[#E9E7E0]/15" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0B0C]/85 via-[#0B0B0C]/35 to-transparent px-3 pt-6 pb-2 flex items-center justify-between gap-2 font-osd-nor text-[15px] leading-none tracking-[0.06em] text-[#E9E7E0]">
          <span className="truncate">{item.code}</span>
          <span className="tabular-nums shrink-0">{item.displayDate}</span>
        </div>
      </div>
    );
  }

  const isSpec = item.format === 'specialization';
  const isCoursera = item.kind === 'coursera';
  const recipientLine =
    lang === 'vi'
      ? 'CẤP CHO · TRẦN NHẬT PHÚC (PTIT)'
      : 'AWARDED TO · TRAN NHAT PHUC (PTIT)';

  const formatLabel = isSpec
    ? lang === 'vi'
      ? 'CHỨNG CHỈ CHUYÊN SÂU'
      : 'SPECIALIZATION'
    : isCoursera
      ? 'COURSERA VERIFIED'
      : item.kind === 'award'
        ? lang === 'vi'
          ? 'GIẢI THƯỞNG'
          : 'HONOR'
        : lang === 'vi'
          ? 'CHỨNG NHẬN CHÍNH THỨC'
          : 'OFFICIAL CREDENTIAL';

  return (
    <div
      className={`relative overflow-hidden border border-[#0B0B0C]/20 bg-[#FAF9F5] text-[#0B0B0C] select-none ${
        isFull
          ? 'min-h-[280px] sm:min-h-[340px] p-5 sm:p-8 flex'
          : 'aspect-[4/3] p-3 flex'
      } ${className}`}
    >
      {/* Archival double-line inner frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute border border-[#0B0B0C]/12 ${
          isFull ? 'inset-2.5 sm:inset-3.5' : 'inset-1.5'
        }`}
      />

      {/* Precision corner ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1.5 top-1.5 h-2.5 w-2.5 border-l border-t border-[#0B0B0C]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 top-1.5 h-2.5 w-2.5 border-r border-t border-[#0B0B0C]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l border-[#0B0B0C]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-[#0B0B0C]/40"
      />

      <div
        className={`relative z-10 flex w-full flex-col justify-between gap-2 ${
          isFull ? 'px-2 py-1' : 'px-1 py-0.5'
        }`}
      >
        {/* Masthead */}
        <div
          className={`flex items-center justify-between gap-2 border-b border-[#0B0B0C]/15 ${
            isFull ? 'pb-2.5' : 'pb-1.5'
          }`}
        >
          <span
            className={`font-osd-nor tracking-[0.07em] text-[#55575A] truncate ${
              isFull ? 'text-[18px]' : 'text-[13px]'
            }`}
          >
            {item.issuer.toUpperCase()}
          </span>
          <span
            className={`font-osd-nor tracking-[0.06em] text-[#0B0B0C] tabular-nums shrink-0 ${
              isFull ? 'text-[18px]' : 'text-[13px]'
            }`}
          >
            {item.code}
          </span>
        </div>

        {/* Center Certificate Title */}
        <div className={`my-auto min-h-0 ${isFull ? 'space-y-2.5 py-3' : 'space-y-1 py-1'}`}>
          <p
            className={`font-osd-nor tracking-[0.08em] leading-none ${
              isSpec ? 'text-[#E5372B]' : 'text-[#55575A]'
            } ${isFull ? 'text-[16px]' : 'text-[12px]'}`}
          >
            {formatLabel}
          </p>
          <p
            className={`font-serif-nor font-light text-[#0B0B0C] ${
              isFull
                ? 'text-xl sm:text-[26px] leading-[1.24] max-w-[34ch]'
                : 'text-[15px] leading-[1.24] line-clamp-2'
            }`}
          >
            {item.title[lang]}
          </p>
          {isFull && (
            <p className="font-osd-nor text-[15px] tracking-[0.06em] text-[#55575A] pt-1">
              {recipientLine}
            </p>
          )}
        </div>

        {/* Footer line */}
        <div
          className={`flex items-center justify-between gap-2 border-t border-[#0B0B0C]/15 ${
            isFull ? 'pt-2.5' : 'pt-1.5'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1 font-osd-nor tracking-[0.05em] text-[#0B0B0C] truncate ${
              isFull ? 'text-[16px]' : 'text-[13px]'
            }`}
          >
            {item.kind === 'award' ? (
              <Award className="h-3.5 w-3.5 shrink-0 text-[#E5372B]" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B0B0C]" aria-hidden="true" />
            )}
            <span className="truncate">
              {item.credentialId ? `ID · ${item.credentialId}` : item.domain.toUpperCase()}
            </span>
          </span>
          <span
            className={`font-osd-nor tracking-[0.06em] text-[#55575A] tabular-nums shrink-0 ${
              isFull ? 'text-[16px]' : 'text-[13px]'
            }`}
          >
            {item.displayDate}
          </span>
        </div>
      </div>
    </div>
  );
});
