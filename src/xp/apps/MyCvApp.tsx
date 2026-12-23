import type { Lang } from '../../data/portfolioData';
import { XP_CV, XP_I18N } from '../xpData';

interface MyCvAppProps {
  lang: Lang;
}

export function MyCvApp({ lang }: MyCvAppProps) {
  const t = XP_I18N[lang];
  const cv = XP_CV[lang];

  return (
    <div className="xp-font-tahoma relative flex-1 min-h-0 flex flex-col bg-white text-black">
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-14 space-y-5 select-text">
        {/* Header Profile matching MyCV.vue & ProfileHeader.vue */}
        <div className="flex items-center gap-4">
          <img
            src="/img/icons/cv/paul-jaguin-photo-cv.webp"
            alt="Paul Jaguin"
            className="w-20 h-20 object-cover shrink-0 border border-gray-300"
          />
          <div className="flex-1 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="xp-font-tahoma text-[17px] font-bold text-black leading-tight">
                Paul Jaguin
              </h2>
              <p className="xp-font-tahoma text-[13px] font-semibold text-black mt-0.5">
                {t.yearsOld}
              </p>
            </div>
            <p className="xp-font-tahoma text-[13.5px] font-bold text-black">{t.webDev}</p>
          </div>
        </div>

        {/* Education matching EducationItem.vue */}
        <section>
          <h3 className="xp-font-tahoma text-[14px] font-bold underline text-black mb-2.5">
            {t.education}
          </h3>
          <div className="space-y-3">
            {cv.education.map((edu, idx) => (
              <div key={idx}>
                <div className="text-[12px] font-bold text-black leading-snug">
                  {edu.degree}
                </div>
                <div className="text-[11.5px] text-black/85">
                  {edu.institution} | {edu.year}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Professional Experience matching WorkExperienceItem.vue */}
        <section>
          <h3 className="xp-font-tahoma text-[14px] font-bold underline text-black mb-2.5">
            {t.proExperience}
          </h3>
          <div className="space-y-3.5">
            {cv.workExperience.map((job, idx) => (
              <div key={idx}>
                <div className="text-[12px] font-bold text-black leading-snug">
                  {job.jobTitle}
                </div>
                <div className="text-[11.5px] text-black/85 mb-1">
                  {job.company} | {job.year}
                </div>
                <ul className="list-disc pl-5 space-y-0.5 text-[11.5px] text-black leading-snug">
                  {job.responsibilities.map((r, rIdx) => (
                    <li key={rIdx}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Floating Download Button matching reference MyCV.vue */}
      <a
        href="/pdf/CV_paul_jaguin_en.pdf"
        download="CV_Paul_Jaguin.pdf"
        className="absolute bottom-3 right-4 xp-classic-btn px-3 py-1 text-[11px] text-black no-underline shadow-sm"
      >
        {t.downloadCv}
      </a>
    </div>
  );
}
