import { useState } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N, XP_PROJECTS, type XpProjectItem, type XpWindowId } from '../xpData';
import { XpExplorerSidebar } from '../XpExplorerSidebar';

interface MyProjectsAppProps {
  lang: Lang;
  selectedProject: XpProjectItem | null;
  onSelectProject: (p: XpProjectItem | null) => void;
  onOpenWindow: (id: XpWindowId) => void;
}

export function MyProjectsApp({
  lang,
  selectedProject,
  onSelectProject,
  onOpenWindow,
}: MyProjectsAppProps) {
  const t = XP_I18N[lang];
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const websites = XP_PROJECTS.filter((p) => p.category === 'websites');
  const servers = XP_PROJECTS.filter((p) => p.category === 'servers');

  const renderFolderGroup = (label: string, items: XpProjectItem[]) => (
    <div className="mb-4">
      <div className="mb-2">
        <h4 className="xp-font-tahoma text-[11px] font-bold text-black pl-2">{label}</h4>
        <div
          className="h-px w-64 mt-1"
          style={{
            background:
              'linear-gradient(90deg, rgba(147,197,253,1) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-3 gap-y-2.5 px-2">
        {items.map((proj) => {
          const isFocused = focusedId === proj.id;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (focusedId === proj.id) {
                  onSelectProject(proj);
                } else {
                  setFocusedId(proj.id);
                }
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onSelectProject(proj);
              }}
              className={`flex items-center gap-2.5 p-1 min-w-0 text-left focus:outline-none ${
                isFocused ? 'xp-icon-active' : ''
              }`}
            >
              <img
                src={proj.icon}
                alt=""
                draggable={false}
                className={`w-11 h-11 object-contain shrink-0 select-none ${
                  isFocused ? 'xp-desktop-icon-selected' : ''
                }`}
              />
              <div className="min-w-0 flex-1">
                <span
                  className="inline-block max-w-full align-top text-[11px] font-normal leading-tight truncate px-1 py-0.5"
                  style={{
                    backgroundColor: isFocused ? '#0B61FF' : 'transparent',
                    color: isFocused ? '#ffffff' : '#000000',
                  }}
                >
                  {proj.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-1 min-h-0 w-full">
      <XpExplorerSidebar
        lang={lang}
        leftMenuType="default"
        onOpenWindow={onOpenWindow}
      />

      <div className="relative flex-1 min-w-0 h-full bg-white text-black flex flex-col">
        <div
          className="flex-1 min-h-0 overflow-y-auto px-4 pt-2.5 pb-14"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFocusedId(null);
          }}
        >
          {!selectedProject ? (
            <div className="pt-1">
              {renderFolderGroup(t.servers, servers)}
              {renderFolderGroup(t.websites, websites)}
            </div>
          ) : (
            <article className="w-full max-w-[920px] pb-4 select-text">
              {/* Project Title & Date */}
              <div className="mb-3">
                <h2 className="xp-font-franklin text-[22px] sm:text-[24px] font-normal text-black leading-tight">
                  {selectedProject.title[lang]}
                </h2>
                <div className="flex items-center gap-1.5 mt-1 text-[11.5px] text-black/80">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>{selectedProject.date[lang]}</span>
                </div>
              </div>

              {/* Tech Stack Icon Strip */}
              <div className="flex flex-wrap items-end gap-x-5 gap-y-3 my-4">
                {selectedProject.tools.map((tool) => (
                  <div key={tool.name} className="flex flex-col items-center gap-1">
                    <img
                      src={tool.icon}
                      alt={tool.name}
                      className={`${tool.iconClass || 'w-8 h-8'} object-contain`}
                    />
                    <span className="text-[11px] font-bold text-black leading-none">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>

              {/* Overview / Context */}
              <h3 className="xp-font-verdana text-[13px] font-bold text-black mt-4 mb-1.5">
                {t.context}
              </h3>
              <div className="space-y-1 text-[12px] leading-[1.45] text-black">
                {selectedProject.context[lang].map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Objectives */}
              {selectedProject.goals && selectedProject.goals[lang].length > 0 && (
                <div className="mt-4">
                  <h3 className="xp-font-verdana text-[13px] font-bold text-black mb-1.5">
                    {t.objectives}
                  </h3>
                  <ul className="list-disc pl-4 space-y-0.5 text-[12px] leading-[1.45] text-black">
                    {selectedProject.goals[lang].map((goal, idx) => (
                      <li key={idx}>{goal}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technical Highlights */}
              {selectedProject.tasksSimple && selectedProject.tasksSimple[lang].length > 0 && (
                <div className="mt-4">
                  <h3 className="xp-font-verdana text-[13px] font-bold text-black mb-1.5">
                    {t.tasksDone}
                  </h3>
                  <ul className="list-disc pl-4 space-y-1 text-[12px] leading-[1.45] text-black">
                    {selectedProject.tasksSimple[lang].map((task, idx) => (
                      <li key={idx}>{task}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Detailed Technical Sections */}
              {selectedProject.tasksDetailed && selectedProject.tasksDetailed[lang].length > 0 && (
                <div className="mt-4">
                  <h3 className="xp-font-verdana text-[13px] font-bold text-black mb-2">
                    {t.tasksDone}
                  </h3>
                  <div className="space-y-4">
                    {selectedProject.tasksDetailed[lang].map((sec, sIdx) => (
                      <div key={sIdx}>
                        <h4 className="xp-font-trebuchet text-[12.5px] font-bold text-black mb-1">
                          {sec.title}
                        </h4>
                        {sec.details && sec.details.length > 0 && (
                          <ul className="list-disc pl-4 space-y-0.5 text-[12px] leading-[1.45] text-black mb-2">
                            {sec.details.map((detail, dIdx) => (
                              <li key={dIdx}>{detail}</li>
                            ))}
                          </ul>
                        )}
                        {sec.images && sec.images.length > 0 && (
                          <div className="space-y-3 mt-2">
                            {sec.images.map((img, iIdx) => (
                              <figure key={iIdx} className="space-y-1">
                                {img.heading && (
                                  <figcaption className="text-[11.5px] font-semibold text-black">
                                    {img.heading}
                                  </figcaption>
                                )}
                                <img
                                  src={img.src}
                                  alt={img.alt}
                                  loading="lazy"
                                  className="w-full max-w-[580px] h-auto border border-gray-300"
                                />
                              </figure>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Related Links (for multi-repo & multi-service projects) */}
              {selectedProject.extraLinks && selectedProject.extraLinks.length > 0 && (
                <div className="mt-4">
                  <h3 className="xp-font-verdana text-[13px] font-bold text-black mb-1.5">
                    {t.extraLinksTitle}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.extraLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="xp-classic-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#0831D9] hover:underline no-underline"
                      >
                        <span>{link.label[lang]}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>

        {/* Floating Bottom-Right Action Buttons */}
        {selectedProject && (selectedProject.websiteUrl || selectedProject.repoUrl) && (
          <div className="absolute bottom-3 right-5 flex items-center gap-2 z-10">
            {selectedProject.repoUrl && (
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="xp-classic-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-black no-underline shadow-sm"
              >
                <img
                  src="/img/icons/side-menu/github-icon.webp"
                  alt=""
                  className="w-3.5 h-3.5 object-contain"
                />
                <span>{t.visitRepo}</span>
              </a>
            )}
            {selectedProject.websiteUrl && (
              <a
                href={selectedProject.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="xp-classic-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-black no-underline shadow-sm"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>{t.visitWebsite}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
