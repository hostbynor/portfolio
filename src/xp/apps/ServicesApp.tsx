import { useState } from 'react';
import { PORTFOLIO_PROFILE, type Lang } from '../../data/portfolioData';
import { XP_I18N, XP_SERVICES, type XpServiceItem, type XpWindowId } from '../xpData';
import { XpExplorerSidebar } from '../XpExplorerSidebar';

interface ServicesAppProps {
  lang: Lang;
  selectedService: XpServiceItem | null;
  onSelectService: (s: XpServiceItem | null) => void;
  onOpenWindow: (id: XpWindowId) => void;
}

export function ServicesApp({
  lang,
  selectedService,
  onSelectService,
  onOpenWindow,
}: ServicesAppProps) {
  const t = XP_I18N[lang];
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <div className="flex flex-1 min-h-0 w-full">
      <XpExplorerSidebar
        lang={lang}
        leftMenuType="default"
        onOpenWindow={onOpenWindow}
      />

      <div
        className="flex-1 min-w-0 h-full bg-white overflow-y-auto pt-2 px-3 pb-6 text-black"
        onClick={(e) => {
          if (e.target === e.currentTarget) setFocusedId(null);
        }}
      >
        {!selectedService ? (
          <div>
            {XP_SERVICES.map((cat) => (
              <div key={cat.id} className="mb-3.5">
                <h4 className="xp-font-tahoma text-[11px] font-bold text-black px-2">
                  {cat.name[lang]}
                </h4>
                <div
                  className="h-px w-72 mt-1 mb-2"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(147,197,253,1) 0%, rgba(255,255,255,0) 100%)',
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-2 px-2 pb-1">
                  {cat.services.map((svc) => {
                    const isFocused = focusedId === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (focusedId === svc.id) {
                            onSelectService(svc);
                          } else {
                            setFocusedId(svc.id);
                          }
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          onSelectService(svc);
                        }}
                        className={`flex items-center gap-2.5 p-1 text-left focus:outline-none ${
                          isFocused ? 'xp-icon-active' : ''
                        }`}
                      >
                        <img
                          src={svc.icon}
                          alt=""
                          draggable={false}
                          className={`w-10 h-10 object-contain shrink-0 select-none ${
                            isFocused ? 'xp-desktop-icon-selected' : ''
                          }`}
                        />
                        <span
                          className="inline-block text-[11px] font-normal leading-tight px-1 py-0.5"
                          style={{
                            backgroundColor: isFocused ? '#0B61FF' : 'transparent',
                            color: isFocused ? '#ffffff' : '#000000',
                          }}
                        >
                          {svc.name[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <article className="max-w-[680px] p-2 select-text">
            {/* Header matching Services.vue */}
            <div className="flex items-center gap-3 mb-4">
              <img
                src={selectedService.icon}
                alt=""
                className="w-11 h-11 object-contain shrink-0"
              />
              <h2 className="xp-font-franklin text-[22px] font-normal text-black leading-tight">
                {selectedService.name[lang]}
              </h2>
            </div>

            {/* Description Callout Box */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
              <p className="text-[12px] leading-relaxed text-[#1e293b]">
                {selectedService.description[lang]}
              </p>
            </div>

            {/* 2-Column Price & Duration Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-gray-100 border border-gray-300 rounded-[3px] p-3">
                <div className="text-[11px] font-bold text-gray-600 uppercase tracking-wide">
                  {t.servicePrice}
                </div>
                <div className="text-[16px] font-bold text-[#003399] tabular-nums mt-1">
                  {selectedService.price}
                </div>
              </div>
              <div className="bg-gray-100 border border-gray-300 rounded-[3px] p-3">
                <div className="text-[11px] font-bold text-gray-600 uppercase tracking-wide">
                  {t.serviceDuration}
                </div>
                <div className="text-[16px] font-bold text-[#003399] mt-1">
                  {selectedService.duration[lang]}
                </div>
              </div>
            </div>

            {/* Features */}
            <h3 className="xp-font-verdana text-[13px] font-bold text-black mb-2">
              {t.serviceFeatures}
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-[12px] leading-[1.5] text-black mb-5">
              {selectedService.features[lang].map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>

            {/* Blue Gradient Interested CTA Card matching Services.vue */}
            <div
              className="rounded-[4px] border border-[#245edb] p-3.5 text-white"
              style={{
                background: 'linear-gradient(135deg, #2b6ee8 0%, #1a4bb8 100%)',
              }}
            >
              <h4 className="xp-font-trebuchet text-[13.5px] font-bold text-white mb-1">
                {t.serviceInterested}
              </h4>
              <p className="text-[11.5px] text-white/95 mb-3 leading-snug">
                {t.serviceContactMsg}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  className="xp-classic-btn inline-flex items-center gap-1.5 px-3 py-1 text-[11px] text-black no-underline"
                >
                  <span>{PORTFOLIO_PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenWindow('contact')}
                  className="xp-classic-btn inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-black"
                >
                  <img
                    src="/img/icons/contact/email-icon-sm.webp"
                    alt=""
                    className="w-3.5 h-3.5"
                  />
                  <span>{t.serviceContactBtn}</span>
                </button>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
