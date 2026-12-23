import type { Lang } from '../../data/portfolioData';
import { XP_I18N, type XpWindowId } from '../xpData';
import { XpExplorerSidebar } from '../XpExplorerSidebar';

export type DocId = 'about' | 'legal' | null;

interface DocumentsAppProps {
  lang: Lang;
  activeDoc: DocId;
  onSelectDoc: (doc: DocId) => void;
  onOpenWindow: (id: XpWindowId) => void;
}

export function DocumentsApp({
  lang,
  activeDoc,
  onSelectDoc,
  onOpenWindow,
}: DocumentsAppProps) {
  const t = XP_I18N[lang];

  return (
    <div className="flex flex-1 min-h-0 w-full">
      <XpExplorerSidebar
        lang={lang}
        leftMenuType="documents"
        onOpenWindow={onOpenWindow}
      />

      <div className="flex-1 min-w-0 h-full bg-white overflow-y-auto p-4 text-black">
        {!activeDoc ? (
          <div className="flex flex-wrap gap-4">
            {[
              { id: 'about' as const, title: t.docAboutTitle, size: '5 KB' },
              { id: 'legal' as const, title: t.docLegalTitle, size: '11 KB' },
            ].map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectDoc(doc.id)}
                className="flex items-center gap-2.5 p-2 rounded hover:bg-[#eef4ff] text-left"
              >
                <img
                  src="/img/icons/documents/txt-icon.webp"
                  alt=""
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div>
                  <div className="text-[12px] font-bold text-black">{doc.title}</div>
                  <div className="text-[10.5px] text-gray-500">{t.docTextType}</div>
                  <div className="text-[10.5px] text-gray-500">{doc.size}</div>
                </div>
              </button>
            ))}
          </div>
        ) : activeDoc === 'about' ? (
          <article className="max-w-[580px] space-y-3 text-[12.5px] leading-relaxed">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <h2 className="text-[16px] font-bold text-[#0831D9]">{t.docAboutTitle}</h2>
              <button
                type="button"
                onClick={() => onSelectDoc(null)}
                className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
              >
                ← {t.back}
              </button>
            </div>
            {t.docAboutParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <h3 className="text-[13.5px] font-bold text-[#0C327D] pt-2">
              {t.docThanksTitle}
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              {t.docThanksItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </article>
        ) : (
          <article className="max-w-[580px] space-y-3 text-[12.5px] leading-relaxed">
            <div className="flex items-center justify-between pb-2 border-b border-gray-200">
              <h2 className="text-[16px] font-bold text-[#0831D9]">{t.docLegalTitle}</h2>
              <button
                type="button"
                onClick={() => onSelectDoc(null)}
                className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
              >
                ← {t.back}
              </button>
            </div>
            {t.docLegalSections.map((sec, idx) => (
              <div key={idx}>
                <h3 className="text-[13px] font-bold text-[#0C327D] mb-1">
                  {sec.heading}
                </h3>
                <p>{sec.body}</p>
              </div>
            ))}
          </article>
        )}
      </div>
    </div>
  );
}
