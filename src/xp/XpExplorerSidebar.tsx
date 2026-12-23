import { PORTFOLIO_PROFILE, type Lang } from '../data/portfolioData';
import type { XpLeftMenuType, XpWindowId } from './xpData';

interface XpExplorerSidebarProps {
  lang: Lang;
  leftMenuType?: XpLeftMenuType;
  onOpenWindow?: (id: XpWindowId) => void;
}

interface SidebarSubtask {
  label: Record<Lang, string>;
  icon: string;
  url?: string;
  openWindowId?: XpWindowId;
}

interface SidebarCard {
  title: Record<Lang, string>;
  headerActive?: boolean;
  iconHeader?: string;
  bgImage?: string;
  subtasks: SidebarSubtask[];
}

const SIDEBAR_MENUS: Record<Exclude<XpLeftMenuType, ''>, SidebarCard[]> = {
  default: [
    {
      title: { en: 'System Tasks', vi: 'Tác vụ hệ thống' },
      subtasks: [
        {
          label: { en: 'View system information', vi: 'Xem thông tin hệ thống' },
          icon: '/img/icons/side-menu/info-system-icon.webp',
        },
        {
          label: { en: 'Add or remove programs', vi: 'Thêm hoặc gỡ chương trình' },
          icon: '/img/icons/side-menu/programs-icon.webp',
        },
        {
          label: { en: 'Change a settings', vi: 'Thay đổi cài đặt' },
          icon: '/img/icons/side-menu/settings-icon.webp',
        },
      ],
    },
    {
      title: { en: 'Other', vi: 'Khác' },
      subtasks: [
        {
          label: { en: 'My network places', vi: 'Kết nối mạng' },
          icon: '/img/icons/side-menu/networking-icon.webp',
        },
        {
          label: { en: 'My documents', vi: 'Tài liệu của tôi' },
          icon: '/img/icons/side-menu/documents-icon.webp',
          openWindowId: 'documents',
        },
        {
          label: { en: 'Shared documents', vi: 'Tài liệu chia sẻ' },
          icon: '/img/icons/side-menu/shared-documents-icon.webp',
        },
        {
          label: { en: 'Control panel', vi: 'Bảng điều khiển' },
          icon: '/img/icons/side-menu/settings-icon.webp',
        },
      ],
    },
    {
      title: { en: 'Details', vi: 'Chi tiết' },
      subtasks: [
        {
          label: { en: 'GitHub (@Nor262)', vi: 'GitHub (@Nor262)' },
          icon: '/img/icons/side-menu/github-icon.webp',
          url: PORTFOLIO_PROFILE.githubUrl,
        },
        {
          label: { en: 'hostbynor.id.vn', vi: 'hostbynor.id.vn' },
          icon: '/img/icons/side-menu/publish-web-icon.webp',
          url: PORTFOLIO_PROFILE.websiteUrl,
        },
        {
          label: { en: 'Email me', vi: 'Gửi Email' },
          icon: '/img/icons/contact/email-icon-xs.webp',
          url: `mailto:${PORTFOLIO_PROFILE.email}`,
        },
      ],
    },
  ],
  pictures: [
    {
      title: { en: 'Pictures Tasks', vi: 'Tác vụ hình ảnh' },
      headerActive: true,
      iconHeader: '/img/icons/side-menu/image.webp',
      bgImage: '/img/icons/pictures/bg-picture-menu.webp',
      subtasks: [
        {
          label: { en: 'View as a slide show', vi: 'Xem trình chiếu' },
          icon: '/img/icons/side-menu/screen-icon.webp',
        },
        {
          label: { en: 'Order prints online', vi: 'Đặt in ảnh trực tuyến' },
          icon: '/img/icons/side-menu/picture-online-icon.webp',
        },
        {
          label: { en: 'Print pictures', vi: 'In hình ảnh' },
          icon: '/img/icons/side-menu/print-picture-icon.webp',
        },
      ],
    },
    {
      title: { en: 'File and Folder Tasks', vi: 'Tác vụ tệp và thư mục' },
      subtasks: [
        {
          label: { en: 'Make a new folder', vi: 'Tạo thư mục mới' },
          icon: '/img/icons/side-menu/new-folder-icon.webp',
        },
        {
          label: { en: 'Publish this folder to the web', vi: 'Xuất bản lên web' },
          icon: '/img/icons/side-menu/publish-web-icon.webp',
        },
        {
          label: { en: 'Share this folder', vi: 'Chia sẻ thư mục này' },
          icon: '/img/icons/side-menu/share-folder-icon.webp',
        },
      ],
    },
    {
      title: { en: 'Other places', vi: 'Vị trí khác' },
      subtasks: [
        {
          label: { en: 'Desktop', vi: 'Màn hình nền' },
          icon: '/img/icons/side-menu/board-icon.webp',
        },
        {
          label: { en: 'Shared documents', vi: 'Tài liệu chia sẻ' },
          icon: '/img/icons/side-menu/shared-documents-icon.webp',
        },
        {
          label: { en: 'My computer', vi: 'Máy tính của tôi' },
          icon: '/img/icons/side-menu/computer-icon.webp',
        },
        {
          label: { en: 'My network places', vi: 'Kết nối mạng' },
          icon: '/img/icons/side-menu/networking-icon.webp',
        },
      ],
    },
  ],
  documents: [
    {
      title: { en: 'File and Folder Tasks', vi: 'Tác vụ tệp và thư mục' },
      subtasks: [
        {
          label: { en: 'Make a new folder', vi: 'Tạo thư mục mới' },
          icon: '/img/icons/side-menu/new-folder-icon.webp',
        },
        {
          label: { en: 'Publish this folder to the web', vi: 'Xuất bản lên web' },
          icon: '/img/icons/side-menu/publish-web-icon.webp',
        },
        {
          label: { en: 'Share this folder', vi: 'Chia sẻ thư mục này' },
          icon: '/img/icons/side-menu/share-folder-icon.webp',
        },
      ],
    },
    {
      title: { en: 'Other places', vi: 'Vị trí khác' },
      subtasks: [
        {
          label: { en: 'Desktop', vi: 'Màn hình nền' },
          icon: '/img/icons/side-menu/board-icon.webp',
        },
        {
          label: { en: 'Shared documents', vi: 'Tài liệu chia sẻ' },
          icon: '/img/icons/side-menu/shared-documents-icon.webp',
        },
        {
          label: { en: 'My computer', vi: 'Máy tính của tôi' },
          icon: '/img/icons/side-menu/computer-icon.webp',
        },
        {
          label: { en: 'My network places', vi: 'Kết nối mạng' },
          icon: '/img/icons/side-menu/networking-icon.webp',
        },
      ],
    },
    {
      title: { en: 'Details', vi: 'Chi tiết' },
      subtasks: [],
    },
  ],
};

export function XpExplorerSidebar({
  lang,
  leftMenuType = 'default',
  onOpenWindow,
}: XpExplorerSidebarProps) {
  if (!leftMenuType) return null;
  const cards = SIDEBAR_MENUS[leftMenuType];

  return (
    <aside className="hidden sm:flex flex-col gap-3 w-[160px] md:w-[194px] shrink-0 xp-side-menu p-2.5 overflow-y-auto select-none">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className={`relative rounded-t-[3px] overflow-hidden text-[#0C327D] ${
            card.headerActive ? 'bg-[#eff3ff]' : 'xp-side-card-body'
          }`}
          style={
            card.bgImage
              ? {
                  backgroundImage: `url(${card.bgImage})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right bottom',
                  backgroundSize: '64px',
                }
              : undefined
          }
        >
          <div
            className={`flex items-center justify-between px-2.5 py-1 text-[11px] font-bold leading-tight ${
              card.headerActive
                ? 'xp-side-card-header-active text-white'
                : 'xp-side-card-header text-[#0C327D]'
            }`}
          >
            <span className="truncate">{card.title[lang]}</span>
            <img
              src={
                card.headerActive
                  ? '/img/icons/side-menu/top-icon-card-window-active.webp'
                  : '/img/icons/side-menu/top-icon-card-window.webp'
              }
              alt=""
              className="w-3.5 h-3.5 shrink-0"
            />
          </div>

          {card.subtasks.length > 0 && (
            <div className="px-2.5 py-2 flex flex-col gap-1.5 text-[11px]">
              {card.subtasks.map((sub, sIdx) =>
                sub.url ? (
                  <a
                    key={sIdx}
                    href={sub.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#0C327D] hover:underline hover:text-[#1d4ed8] no-underline leading-tight"
                  >
                    <img src={sub.icon} alt="" className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sub.label[lang]}</span>
                  </a>
                ) : sub.openWindowId && onOpenWindow ? (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => onOpenWindow(sub.openWindowId!)}
                    className="flex items-center gap-1.5 text-left text-[#0C327D] hover:underline hover:text-[#1d4ed8] leading-tight"
                  >
                    <img src={sub.icon} alt="" className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sub.label[lang]}</span>
                  </button>
                ) : (
                  <div
                    key={sIdx}
                    className="flex items-center gap-1.5 text-[#0C327D] hover:underline hover:text-[#1d4ed8] leading-tight"
                  >
                    <img src={sub.icon} alt="" className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sub.label[lang]}</span>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </aside>
  );
}
