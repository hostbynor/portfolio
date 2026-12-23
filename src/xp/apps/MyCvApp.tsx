import { PORTFOLIO_PROFILE, type Lang } from '../../data/portfolioData';
import { XP_CV, XP_I18N } from '../xpData';

interface MyCvAppProps {
  lang: Lang;
}

export function MyCvApp({ lang }: MyCvAppProps) {
  const t = XP_I18N[lang];
  const cv = XP_CV[lang];

  const pdfHref =
    lang === 'vi'
      ? '/pdf/CV_DevOps_Tran_Nhat_Phuc_VI.pdf'
      : '/pdf/CV_DevOps_Tran_Nhat_Phuc_EN.pdf';
  const pdfFileName =
    lang === 'vi'
      ? 'CV_DevOps_Tran_Nhat_Phuc_VI.pdf'
      : 'CV_DevOps_Tran_Nhat_Phuc_EN.pdf';

  return (
    <div className="xp-font-tahoma relative flex-1 min-h-0 flex flex-col bg-white text-black">
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-14 space-y-4 select-text">
        {/* Header Profile */}
        <div className="flex items-start gap-3.5 pb-2.5 border-b border-gray-200">
          <img
            src="/img/icons/cv/tran-nhat-phuc-cv.webp"
            alt="Trần Nhật Phúc (Nor)"
            className="w-20 h-20 object-cover shrink-0 border border-gray-300"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="xp-font-tahoma text-[17px] font-bold text-black leading-tight">
                {PORTFOLIO_PROFILE.name}
              </h2>
              <p className="xp-font-tahoma text-[12.5px] font-bold text-[#003399]">
                {t.webDev}
              </p>
            </div>
            <p className="xp-font-tahoma text-[12px] font-semibold text-black/85 mt-0.5">
              {t.yearsOld} · {PORTFOLIO_PROFILE.phone}
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1 text-[11px] text-[#0b57d0]">
              <a
                href={`mailto:${PORTFOLIO_PROFILE.email}`}
                className="hover:underline"
              >
                {PORTFOLIO_PROFILE.email}
              </a>
              <span className="text-gray-400">•</span>
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                github.com/Nor262
              </a>
              <span className="text-gray-400">•</span>
              <a
                href={PORTFOLIO_PROFILE.githubOrgUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                github.com/hostbynor
              </a>
              <span className="text-gray-400">•</span>
              <a
                href={PORTFOLIO_PROFILE.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                hostbynor.id.vn
              </a>
            </div>
          </div>
        </div>

        {/* Summary */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-1.5">
            {t.cvSummary}
          </h3>
          <p className="text-[11.5px] text-black leading-relaxed">{cv.summary}</p>
        </section>

        {/* Education */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-2">
            {t.education}
          </h3>
          <div className="space-y-2.5">
            {cv.education.map((edu, idx) => (
              <div key={idx}>
                <div className="text-[12px] font-bold text-black leading-snug">
                  {edu.degree}
                </div>
                <div className="text-[11.5px] text-black/85">
                  {edu.institution} | {edu.year}
                </div>
                {edu.details && (
                  <div className="text-[11px] text-black/80 mt-0.5">{edu.details}</div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Experience & Technical Communities */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-2">
            {t.proExperience}
          </h3>
          <div className="space-y-3">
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

        {/* Technical Skills */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-2">
            {t.cvSkills}
          </h3>
          <div className="space-y-1.5 text-[11.5px] leading-snug">
            {cv.skills.map((skill, idx) => (
              <div key={idx}>
                <span className="font-bold text-black">{skill.group}: </span>
                <span className="text-black/90">{skill.items}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications & Languages */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-1.5">
            {t.cvCertifications}
          </h3>
          <ul className="list-disc pl-5 space-y-0.5 text-[11.5px] text-black leading-snug">
            {cv.certifications.map((cert, idx) => (
              <li key={idx}>{cert}</li>
            ))}
          </ul>
        </section>

        {/* Honors & Awards */}
        <section>
          <h3 className="xp-font-tahoma text-[13.5px] font-bold underline text-black mb-1.5">
            {t.cvAwards}
          </h3>
          <ul className="list-disc pl-5 space-y-0.5 text-[11.5px] text-black leading-snug">
            {cv.awards.map((award, idx) => (
              <li key={idx}>{award}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Floating Download Button dynamically matched to active EN / VI language */}
      <a
        href={pdfHref}
        download={pdfFileName}
        className="absolute bottom-3 right-4 xp-classic-btn px-3 py-1 text-[11px] text-black no-underline shadow-sm"
      >
        {t.downloadCv}
      </a>
    </div>
  );
}
