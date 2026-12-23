import type { Lang } from '../data/portfolioData';

export type XpWindowId =
  | 'myProjects'
  | 'contact'
  | 'myCV'
  | 'music'
  | 'documents'
  | 'pictures'
  | 'calendar'
  | 'minesweeper'
  | 'notepad'
  | 'doom'
  | 'terminal'
  | 'services';

export type XpMenuHeaderId =
  | 'default'
  | 'minesweeper'
  | 'notepad'
  | 'images'
  | 'documents'
  | 'contact'
  | 'none';

export type XpHeaderToolsId = '' | 'default' | 'pictures' | 'contact';
export type XpLeftMenuType = '' | 'default' | 'pictures' | 'documents';

export interface XpWindowConfig {
  id: XpWindowId;
  title: Record<Lang, string>;
  subtitle?: Record<Lang, string>;
  imgSrc: string;
  iconSrc: string;
  onDesktop: boolean;
  resizable: boolean;
  windowsHeaderLogo: boolean;
  isSearchVisible: boolean;
  headerPosition: 'left' | 'right';
  headerToolsId: XpHeaderToolsId;
  menuHeaderItemsId: XpMenuHeaderId;
  leftMenuType: XpLeftMenuType;
  initPositionX: number;
  initPositionY: number;
  initWidth: number;
  initHeight: number;
  minWidth: number;
  minHeight: number;
}

export const XP_WINDOWS: XpWindowConfig[] = [
  {
    id: 'myProjects',
    title: { en: 'My Projects', vi: 'Dự án của tôi' },
    subtitle: { en: 'View all my projects', vi: 'Xem tất cả dự án' },
    imgSrc: '/img/icons/projects/projects-icon-lg.webp',
    iconSrc: '/img/icons/projects/projects-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: true,
    headerPosition: 'left',
    headerToolsId: 'default',
    menuHeaderItemsId: 'default',
    leftMenuType: 'default',
    initPositionX: 340,
    initPositionY: 220,
    initWidth: 640,
    initHeight: 460,
    minWidth: 320,
    minHeight: 260,
  },
  {
    id: 'contact',
    title: { en: 'Contact me', vi: 'Liên hệ' },
    subtitle: { en: 'Leave me a message', vi: 'Gửi tin nhắn cho tôi' },
    imgSrc: '/img/icons/contact/email-icon-lg.webp',
    iconSrc: '/img/icons/contact/email-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: false,
    headerPosition: 'left',
    headerToolsId: '',
    menuHeaderItemsId: 'contact',
    leftMenuType: '',
    initPositionX: 190,
    initPositionY: 74,
    initWidth: 610,
    initHeight: 460,
    minWidth: 300,
    minHeight: 260,
  },
  {
    id: 'myCV',
    title: { en: 'My CV', vi: 'Hồ sơ CV' },
    subtitle: { en: 'See the curriculum vitae', vi: 'Xem sơ yếu lý lịch' },
    imgSrc: '/img/icons/cv/cv-icon-lg.webp',
    iconSrc: '/img/icons/cv/cv-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: true,
    headerPosition: 'left',
    headerToolsId: 'default',
    menuHeaderItemsId: 'default',
    leftMenuType: '',
    initPositionX: 820,
    initPositionY: 56,
    initWidth: 480,
    initHeight: 520,
    minWidth: 300,
    minHeight: 260,
  },
  {
    id: 'music',
    title: { en: 'My Musics', vi: 'Nhạc của tôi' },
    imgSrc: '/img/icons/music/playmusic-icon-lg.webp',
    iconSrc: '/img/icons/music/playmusic-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: true,
    headerPosition: 'right',
    headerToolsId: 'default',
    menuHeaderItemsId: 'default',
    leftMenuType: '',
    initPositionX: 150,
    initPositionY: 82,
    initWidth: 680,
    initHeight: 490,
    minWidth: 420,
    minHeight: 240,
  },
  {
    id: 'documents',
    title: { en: 'My Documents', vi: 'Tài liệu của tôi' },
    imgSrc: '/img/icons/documents/folder-docs-icon-sm.webp',
    iconSrc: '/img/icons/documents/folder-docs-icon-xs.webp',
    onDesktop: false,
    resizable: true,
    windowsHeaderLogo: false,
    isSearchVisible: true,
    headerPosition: 'right',
    headerToolsId: 'pictures',
    menuHeaderItemsId: 'documents',
    leftMenuType: 'documents',
    initPositionX: 170,
    initPositionY: 90,
    initWidth: 660,
    initHeight: 480,
    minWidth: 300,
    minHeight: 240,
  },
  {
    id: 'pictures',
    title: { en: 'My Pictures', vi: 'Hình ảnh của tôi' },
    imgSrc: '/img/icons/pictures/folder-images-icon-sm.webp',
    iconSrc: '/img/icons/pictures/folder-images-icon-sm.webp',
    onDesktop: false,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: true,
    headerPosition: 'right',
    headerToolsId: 'pictures',
    menuHeaderItemsId: 'images',
    leftMenuType: 'pictures',
    initPositionX: 96,
    initPositionY: 56,
    initWidth: 690,
    initHeight: 530,
    minWidth: 320,
    minHeight: 280,
  },
  {
    id: 'calendar',
    title: { en: 'Calendar', vi: 'Lịch' },
    imgSrc: '/img/icons/calendar/calendar-icon-lg.webp',
    iconSrc: '/img/icons/calendar/calendar-icon-sm.webp',
    onDesktop: false,
    resizable: true,
    windowsHeaderLogo: true,
    isSearchVisible: true,
    headerPosition: 'right',
    headerToolsId: '',
    menuHeaderItemsId: 'default',
    leftMenuType: '',
    initPositionX: 130,
    initPositionY: 70,
    initWidth: 680,
    initHeight: 500,
    minWidth: 340,
    minHeight: 280,
  },
  {
    id: 'minesweeper',
    title: { en: 'Minesweeper', vi: 'Dò mìn' },
    imgSrc: '/img/icons/minesweeper/minesweeper-icon-lg.webp',
    iconSrc: '/img/icons/minesweeper/minesweeper-icon-sm.webp',
    onDesktop: true,
    resizable: false,
    windowsHeaderLogo: false,
    isSearchVisible: false,
    headerPosition: 'right',
    headerToolsId: '',
    menuHeaderItemsId: 'minesweeper',
    leftMenuType: '',
    initPositionX: 280,
    initPositionY: 96,
    initWidth: 230,
    initHeight: 332,
    minWidth: 230,
    minHeight: 332,
  },
  {
    id: 'notepad',
    title: { en: 'Notepad', vi: 'Sổ tay Notepad' },
    imgSrc: '/img/icons/notepad/notepad-icon-lg.webp',
    iconSrc: '/img/icons/notepad/notepad-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: false,
    isSearchVisible: false,
    headerPosition: 'right',
    headerToolsId: '',
    menuHeaderItemsId: 'notepad',
    leftMenuType: '',
    initPositionX: 240,
    initPositionY: 160,
    initWidth: 340,
    initHeight: 280,
    minWidth: 240,
    minHeight: 200,
  },
  {
    id: 'doom',
    title: { en: 'Doom', vi: 'Doom' },
    subtitle: { en: 'Play Doom (DOS / E1M1)', vi: 'Chơi game Doom cổ điển' },
    imgSrc: '/img/icons/doom/doom-icon-lg.webp',
    iconSrc: '/img/icons/doom/doom-icon-sm.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: false,
    isSearchVisible: false,
    headerPosition: 'left',
    headerToolsId: '',
    menuHeaderItemsId: 'none',
    leftMenuType: '',
    initPositionX: 430,
    initPositionY: 64,
    initWidth: 620,
    initHeight: 450,
    minWidth: 360,
    minHeight: 300,
  },
  {
    id: 'terminal',
    title: { en: 'Terminal', vi: 'Cửa sổ lệnh' },
    subtitle: { en: 'Run commands using the terminal', vi: 'Chạy các câu lệnh terminal' },
    imgSrc: '/img/icons/cmd-icon-lg.webp',
    iconSrc: '/img/icons/cmd-icon-sm.webp',
    onDesktop: false,
    resizable: true,
    windowsHeaderLogo: false,
    isSearchVisible: false,
    headerPosition: 'left',
    headerToolsId: '',
    menuHeaderItemsId: 'none',
    leftMenuType: '',
    initPositionX: 200,
    initPositionY: 110,
    initWidth: 560,
    initHeight: 380,
    minWidth: 300,
    minHeight: 220,
  },
  {
    id: 'services',
    title: { en: 'Services', vi: 'Dịch vụ' },
    subtitle: { en: 'Check out my services', vi: 'Xem các gói dịch vụ' },
    imgSrc: '/img/icons/services-icon-lg.webp',
    iconSrc: '/img/icons/services-icon-lg.webp',
    onDesktop: true,
    resizable: true,
    windowsHeaderLogo: false,
    isSearchVisible: true,
    headerPosition: 'left',
    headerToolsId: 'default',
    menuHeaderItemsId: 'default',
    leftMenuType: 'default',
    initPositionX: 220,
    initPositionY: 310,
    initWidth: 640,
    initHeight: 440,
    minWidth: 340,
    minHeight: 260,
  },
];

export const XP_MENU_HEADERS: Record<XpMenuHeaderId, Record<Lang, string[]>> = {
  default: {
    en: ['File', 'Edit', 'View', 'Tools'],
    vi: ['Tệp', 'Chỉnh sửa', 'Hiển thị', 'Công cụ'],
  },
  minesweeper: {
    en: ['Game', 'Help'],
    vi: ['Trò chơi', 'Trợ giúp'],
  },
  notepad: {
    en: ['File', 'Edit', 'View', 'Help'],
    vi: ['Tệp', 'Chỉnh sửa', 'Hiển thị', 'Trợ giúp'],
  },
  images: {
    en: ['File', 'Edit', 'Favorites', 'Tools', 'Help'],
    vi: ['Tệp', 'Chỉnh sửa', 'Yêu thích', 'Công cụ', 'Trợ giúp'],
  },
  documents: {
    en: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
    vi: ['Tệp', 'Chỉnh sửa', 'Hiển thị', 'Yêu thích', 'Công cụ', 'Trợ giúp'],
  },
  contact: {
    en: ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Message', 'Help'],
    vi: ['Tệp', 'Chỉnh sửa', 'Hiển thị', 'Chèn', 'Định dạng', 'Công cụ', 'Thư', 'Trợ giúp'],
  },
  none: {
    en: [],
    vi: [],
  },
};

export interface XpProjectTaskSection {
  title: string;
  details?: string[];
  images?: { src: string; heading?: string; alt: string }[];
  video?: { webm: string; mp4: string };
}

export interface XpHardwareRow {
  label: Record<Lang, string>;
  model: string;
  quantity?: string;
  link: string;
}

export interface XpProjectItem {
  id: string;
  category: 'websites' | 'servers';
  name: string;
  slug: string;
  icon: string;
  title: Record<Lang, string>;
  date: Record<Lang, string>;
  tools: { name: string; icon: string; iconClass?: string }[];
  heroVideo?: string;
  context: Record<Lang, string[]>;
  goals?: Record<Lang, string[]>;
  tasksSimple?: Record<Lang, string[]>;
  tasksDetailed?: Record<Lang, XpProjectTaskSection[]>;
  gemmyoVideos?: {
    beforeIndex: number;
    webm: string;
    mp4: string;
  }[];
  componentsTable?: XpHardwareRow[];
  hddTable?: XpHardwareRow[];
  figmaEmbedUrl?: string;
  cdm?: { caption: Record<Lang, string>; src: string };
  pdm?: { caption: Record<Lang, string>; src: string };
  repoUrl?: string;
  repoType?: 'github' | 'framagit';
  websiteUrl?: string;
}

export const XP_PROJECTS: XpProjectItem[] = [
  {
    id: 'pangaia',
    category: 'websites',
    name: 'Pangaia',
    slug: 'pangaia',
    icon: '/img/icons/projects/folder-pangaia-icon.webp',
    title: {
      en: 'Pangaia - Web Application',
      vi: 'Pangaia - Ứng dụng Web',
    },
    date: { en: '2023 - Current', vi: '2023 - Hiện tại' },
    tools: [
      { name: 'Vue.js', icon: '/img/icons/projects/tools/vuejs.svg' },
      { name: 'Laravel', icon: '/img/icons/projects/tools/laravel.svg' },
      { name: 'Tailwind', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'Makefile', icon: '/img/icons/projects/tools/gnu.svg' },
      { name: 'Maria DB', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Swagger', icon: '/img/icons/projects/tools/swagger.svg' },
      { name: 'Postman', icon: '/img/icons/projects/tools/postman.svg' },
      { name: 'Workbench', icon: '/img/icons/projects/tools/workbench.svg' },
      { name: 'Looping', icon: '/img/icons/projects/tools/looping.svg', iconClass: 'w-10 h-10' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
    ],
    context: {
      en: [
        'Pangaia is an open-source application designed to raise awareness of plants.',
        'The aim was to create a fun and practical interface for managing your garden.',
        'But also to discover new plants using gamification.',
        "Provide information on the flora around us, depending on the user's location.",
      ],
      vi: [
        'Pangaia là một ứng dụng mã nguồn mở nhằm nâng cao nhận thức về thế giới thực vật.',
        'Mục tiêu là tạo ra một giao diện thú vị và thực tế giúp người dùng quản lý khu vườn của mình.',
        'Đồng thời giúp khám phá thêm nhiều loài cây mới thông qua cơ chế trò chơi hóa (gamification).',
        'Cung cấp thông tin về hệ thực vật xung quanh dựa theo vị trí địa lý của người dùng.',
      ],
    },
    goals: {
      en: [
        'Try out the application in demo mode',
        'Go to plant data sheet',
        'Model your garden',
        'Add a plant to your garden',
        'Connect to the weather in real time',
        'Reminders for tasks to be carried out on your plant or in your garden',
      ],
      vi: [
        'Trải nghiệm ứng dụng ở chế độ dùng thử (demo)',
        'Xem hồ sơ thông tin chi tiết từng loài cây',
        'Mô phỏng sơ đồ khu vườn cá nhân',
        'Thêm cây trồng mới vào khu vườn',
        'Kết nối dữ liệu thời tiết theo thời gian thực',
        'Nhắc nhở các công việc cần chăm sóc cho cây và khu vườn',
      ],
    },
    tasksSimple: {
      en: [
        'Help with database design and modeling',
        'Application design',
        'Work on UX with usability tests',
        'Creating a dashboard',
        'Creation of a page listing plants and categories',
        'Setting up an API and documentation with Swagger',
      ],
      vi: [
        'Tham gia thiết kế và mô hình hóa cơ sở dữ liệu',
        'Thiết kế giao diện ứng dụng',
        'Cải thiện trải nghiệm người dùng (UX) thông qua kiểm thử khả năng sử dụng',
        'Xây dựng trang bảng điều khiển (dashboard)',
        'Tạo trang danh sách cây trồng và phân loại danh mục',
        'Thiết lập API và tài liệu hướng dẫn với Swagger',
      ],
    },
    repoUrl: 'https://framagit.org/gardeners/pangaia-server',
    repoType: 'framagit',
    figmaEmbedUrl:
      'https://www.figma.com/embed?embed_host=portfolio&url=https://www.figma.com/design/33VqWpR9IdeCFCb0WRM7XM/Pangaia-V2?node-id=0-1&t=hOyOj8Jinrqt1ZkM-1',
    cdm: {
      caption: {
        en: 'Partial conceptual modeling of the database, concerning changes to be made to the project.',
        vi: 'Mô hình hóa khái niệm một phần của cơ sở dữ liệu, liên quan đến các thay đổi cần thực hiện cho dự án.',
      },
      src: '/img/projects/pangaia/pangaia-database-MCD.webp',
    },
    pdm: {
      caption: {
        en: 'Complete relational database modeling.',
        vi: 'Mô hình hóa cơ sở dữ liệu quan hệ hoàn chỉnh.',
      },
      src: '/img/projects/pangaia/MPD-Pangaia.svg',
    },
  },
  {
    id: 'clench',
    category: 'websites',
    name: 'Clench',
    slug: 'clench',
    icon: '/img/icons/projects/folder-clench-icon.webp',
    title: { en: 'Clench - Web Application', vi: 'Clench - Ứng dụng Web' },
    date: { en: '2024 - 1 weeks', vi: '2024 - 1 tuần' },
    tools: [
      { name: 'Vue.js', icon: '/img/icons/projects/tools/vuejs.svg' },
      { name: 'Tailwind', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'shadcn/ui', icon: '/img/icons/projects/tools/shadcn.svg', iconClass: 'w-6 h-9' },
    ],
    context: {
      en: [
        'An exercise as part of a CSS Framework & Layout course at MyDigitalSchool Rennes.',
        'The aim was to create the graphic interface of a web application in a week. No backend, but all graphic design.',
        'A campus-themed website, to create a fictitious medium on which the student union could communicate.',
        'With the help of Baptiste Marie, also a student, we created the graphic identity and build the website.',
      ],
      vi: [
        'Bài tập thực hành thuộc học phần CSS Framework & Bố cục tại MyDigitalSchool Rennes.',
        'Mục tiêu là xây dựng giao diện đồ họa cho một ứng dụng web trong vòng 1 tuần, tập trung hoàn toàn vào thiết kế giao diện không cần backend.',
        'Trang web mang chủ đề đời sống sinh viên, tạo ra một kênh truyền thông giả lập cho hội sinh viên.',
        'Cùng với Baptiste Marie (một sinh viên khác), chúng tôi đã thiết kế bộ nhận diện đồ họa và lập trình hoàn chỉnh trang web.',
      ],
    },
    goals: {
      en: [
        "Design a website and a wireframe based on customer's specifications",
        'Developing a simple graphic identity',
        'Develop the front end of the application using a CSS Framework',
        'Put the website into production',
        'Working as a team',
        'Meet the one-week deadline',
      ],
      vi: [
        'Thiết kế website và wireframe dựa theo yêu cầu của khách hàng',
        'Xây dựng bộ nhận diện đồ họa gọn gàng, rõ nét',
        'Phát triển front-end ứng dụng bằng CSS Framework',
        'Triển khai website lên môi trường thực tế',
        'Phối hợp làm việc nhóm hiệu quả',
        'Hoàn thành đúng tiến độ một tuần',
      ],
    },
    repoUrl: 'https://github.com/UnMugViolet/clench-fakeapp',
    repoType: 'github',
    figmaEmbedUrl:
      'https://www.figma.com/embed?embed_host=portfolio&url=https://www.figma.com/file/JtNcrLNPgleQ1bsaPgb9nb/Clench',
    websiteUrl: 'https://clench-fakeapp.vercel.app',
  },
  {
    id: 'emc2',
    category: 'websites',
    name: 'EMC2 (ScreenUp)',
    slug: 'emc2-screenup',
    icon: '/img/icons/projects/folder-emc2-icon.webp',
    title: {
      en: "L'EMC2 - Wordpress website (ScreenUp)",
      vi: "L'EMC2 - Website WordPress (ScreenUp)",
    },
    date: { en: '2024 - 1 month', vi: '2024 - 1 tháng' },
    tools: [
      { name: 'Wordpress', icon: '/img/icons/projects/tools/wordpress.svg' },
      { name: 'ACF', icon: '/img/icons/projects/tools/acf.svg' },
      { name: 'VsCode', icon: '/img/icons/projects/tools/vscode.svg' },
      { name: 'SSH', icon: '/img/icons/projects/tools/ssh.svg' },
    ],
    context: {
      en: [
        'As part of my work-study program at Screenup, I developed the agenda page and the event page template for the EMC2 performance hall in St Grégoire.',
        'I used the ACF plugin in WordPress to add custom fields, allowing the venue team to easily add content for the creation of events.',
        'The project was based on a mockup created by Screenup’s web designer, aligning with the client’s visual identity and needs.',
        'Production updates were tested in staging and deployed via SSH using Visual Studio Code.',
      ],
      vi: [
        'Trong chương trình vừa học vừa làm tại ScreenUp, tôi đã phát triển trang lịch biểu diễn và mẫu trang sự kiện cho nhà hát EMC2 tại Saint-Grégoire.',
        'Tôi sử dụng plugin ACF trong WordPress để bổ sung các trường dữ liệu tùy chỉnh, giúp đội ngũ nhà hát dễ dàng tạo và cập nhật nội dung sự kiện.',
        'Dự án được triển khai bám sát bản thiết kế của web designer tại ScreenUp, đồng bộ hoàn toàn với bộ nhận diện và nhu cầu của khách hàng.',
        'Mọi bản cập nhật đều được kiểm thử trên môi trường staging và triển khai lên production qua SSH bằng Visual Studio Code.',
      ],
    },
    goals: {
      en: [
        'Create an intuitive interface to view upcoming events.',
        'Enable easy event management through the WordPress back office.',
        'Apply a design consistent with the EMC2 visual identity.',
        'Test in staging to ensure site stability.',
        'Deploy updates to production via SSH.',
        'Optimize navigation for a better user experience.',
      ],
      vi: [
        'Tạo giao diện trực quan để người xem theo dõi các sự kiện sắp diễn ra.',
        'Cho phép quản lý sự kiện thuận tiện ngay trong trang quản trị WordPress.',
        'Áp dụng thiết kế đồng nhất với bộ nhận diện thương hiệu EMC2.',
        'Kiểm thử kỹ trên staging để đảm bảo độ ổn định của hệ thống.',
        'Triển khai các bản cập nhật lên production qua SSH.',
        'Tối ưu điều hướng mang lại trải nghiệm người dùng mượt mà hơn.',
      ],
    },
    websiteUrl: 'https://www.lemc2.com/agenda',
  },
  {
    id: 'aidella',
    category: 'websites',
    name: 'Aidella',
    slug: 'aidella',
    icon: '/img/icons/projects/folder-aidella-icon.webp',
    title: {
      en: "Les Terres d'Aidella - Blog website",
      vi: "Les Terres d'Aidella - Website / Blog",
    },
    date: { en: '2025 - 3 weeks', vi: '2025 - 3 tuần' },
    tools: [
      { name: 'Laravel', icon: '/img/icons/projects/tools/laravel.svg' },
      { name: 'Vue.js', icon: '/img/icons/projects/tools/vuejs.svg' },
      { name: 'Orchid', icon: '/img/icons/projects/tools/orchid.svg' },
      { name: 'Tailwind', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'Makefile', icon: '/img/icons/projects/tools/gnu.svg' },
      { name: 'Workbench', icon: '/img/icons/projects/tools/workbench.svg' },
      { name: 'VsCode', icon: '/img/icons/projects/tools/vscode.svg' },
      { name: 'CD', icon: '/img/icons/projects/tools/jenkins.svg' },
      { name: 'Sonarqube', icon: '/img/icons/projects/tools/sonarqube.svg', iconClass: 'w-7 h-7' },
    ],
    context: {
      en: [
        "Les Terres d'Aidella is a dog breeding kennel located in the Vosges region. Passionate animal lovers with the goal of sharing their passion and expertise with as many people as possible.",
        'The problem was that their web presence was very limited, and they had no platform to showcase their activities online apart from their Facebook page.',
        'So we addressed this with Nathan Fournil in charge of content creation and writing, and myself responsible for the design, website development, and deployment.',
      ],
      vi: [
        "Les Terres d'Aidella là một trại nhân giống chó tại vùng Vosges, tập hợp những người yêu động vật với mong muốn chia sẻ niềm đam mê và chuyên môn tới đông đảo mọi người.",
        'Vấn đề là sự hiện diện trực tuyến của trại rất hạn chế, họ chưa có nền tảng riêng để giới thiệu hoạt động ngoài một trang Facebook.',
        'Chúng tôi đã giải quyết bài toán này với Nathan Fournil phụ trách sáng tạo nội dung & biên tập, còn tôi đảm nhiệm thiết kế, phát triển website và triển khai vận hành.',
      ],
    },
    goals: {
      en: [
        'Establish an online presence',
        'Increase visibility by working on SEO',
        'Develop a back office for content management',
        'Create an intuitive and visually appealing interface for visitors',
        'Allow visitors to discover the different dog breeds',
        'Present the kennel and its activities',
      ],
      vi: [
        'Xây dựng hiện diện trực tuyến chuyên nghiệp',
        'Gia tăng độ nhận diện thông qua tối ưu hóa SEO',
        'Phát triển trang quản trị (back office) để chủ động quản lý nội dung',
        'Tạo giao diện trực quan, thu hút khách truy cập',
        'Cho phép người xem khám phá các giống chó khác nhau tại trại',
        'Giới thiệu trại nhân giống và các hoạt động thường ngày',
      ],
    },
    tasksDetailed: {
      en: [
        {
          title: 'Design and modeling of the relational database',
          details: [
            'We had to consider the client’s needs and present a robust and scalable model.',
          ],
          images: [
            {
              src: '/img/projects/aidella/database-modelisation-aidella.webp',
              alt: "PDM - Les terres d'Aidella",
            },
          ],
        },
        {
          title: 'Backend development with Laravel',
          details: [
            'Laravel was chosen for its MVC pattern and MySQL database, providing a solid stack for building and improving the project in the future. Additionally, using Orchid for the back office made content management easier.',
          ],
        },
        {
          title: 'The front-end was developed with Vue.js',
          details: [
            'Each page is a Blade template, based on a page model that contains all metadata tags, avoiding the need to use Vue for SEO management.',
          ],
        },
        {
          title: 'Back office development',
          details: [
            'Orchid allows for easy content management. It is possible to create pages, articles, categories, images, users, etc., all through an intuitive and user-friendly interface.',
          ],
          images: [
            {
              heading: 'Dashboard',
              src: '/img/projects/aidella/dashboard-aidella.webp',
              alt: "Back-office Dashboard - Les terres d'Aidella",
            },
            {
              heading: 'List',
              src: '/img/projects/aidella/list-race-dog-aidella.webp',
              alt: "Back-office List - Les terres d'Aidella",
            },
            {
              heading: 'Modifications',
              src: '/img/projects/aidella/main-content-dog-aidella.webp',
              alt: "Back-office Main Content - Les terres d'Aidella",
            },
            {
              src: '/img/projects/aidella/modify-content-dog-aidella.webp',
              alt: "Back-office Modify Content - Les terres d'Aidella",
            },
            {
              src: '/img/projects/aidella/seo-dog-post-aidella.webp',
              alt: "Back-office SEO - Les terres d'Aidella",
            },
          ],
        },
        {
          title: 'Deployment pipeline to a third-party web server',
          details: [
            'Thanks to the Homeserver project, the project can be precompiled with Jenkins and the artifact sent to the production server. A change to the `main` branch of the Git repository is enough for the site to be automatically updated. The database is also updated with migrations using the `make deploy` command from the Makefile.',
            'This method saves significant time and avoids needing npm or any JS package manager on the production server.',
          ],
          images: [
            {
              src: '/img/projects/aidella/jenkins-pipeline-aidella.webp',
              alt: "Jenkins Pipeline - Les terres d'Aidella",
            },
          ],
        },
      ],
      vi: [
        {
          title: 'Thiết kế và mô hình hóa cơ sở dữ liệu quan hệ',
          details: [
            'Chúng tôi phân tích kỹ nhu cầu của khách hàng để đưa ra một mô hình dữ liệu chặt chẽ và dễ mở rộng.',
          ],
          images: [
            {
              src: '/img/projects/aidella/database-modelisation-aidella.webp',
              alt: "Mô hình dữ liệu - Les terres d'Aidella",
            },
          ],
        },
        {
          title: 'Phát triển Backend với Laravel',
          details: [
            'Laravel được lựa chọn nhờ kiến trúc MVC kết hợp MySQL vững chắc, giúp dễ dàng nâng cấp về lâu dài. Kết hợp thêm Orchid giúp việc quản trị nội dung trở nên trực quan hơn rất nhiều.',
          ],
        },
        {
          title: 'Phát triển Front-end với Vue.js',
          details: [
            'Mỗi trang là một mẫu Blade gắn với model trang chứa đầy đủ thẻ metadata, nhờ đó tối ưu SEO triệt để mà không cần xử lý SEO phức tạp phía Vue.',
          ],
        },
        {
          title: 'Xây dựng trang quản trị (Back office)',
          details: [
            'Orchid giúp quản lý nội dung vô cùng thuận tiện: tạo trang, viết bài, quản lý danh mục, hình ảnh, người dùng... thông qua giao diện thân thiện.',
          ],
          images: [
            {
              heading: 'Bảng điều khiển',
              src: '/img/projects/aidella/dashboard-aidella.webp',
              alt: "Bảng điều khiển - Les terres d'Aidella",
            },
            {
              heading: 'Danh sách',
              src: '/img/projects/aidella/list-race-dog-aidella.webp',
              alt: "Danh sách giống chó - Les terres d'Aidella",
            },
            {
              heading: 'Chỉnh sửa nội dung',
              src: '/img/projects/aidella/main-content-dog-aidella.webp',
              alt: "Nội dung chính - Les terres d'Aidella",
            },
            {
              src: '/img/projects/aidella/modify-content-dog-aidella.webp',
              alt: "Chỉnh sửa bài viết - Les terres d'Aidella",
            },
            {
              src: '/img/projects/aidella/seo-dog-post-aidella.webp',
              alt: "Cấu hình SEO - Les terres d'Aidella",
            },
          ],
        },
        {
          title: 'Pipeline triển khai tự động lên máy chủ web bên thứ ba',
          details: [
            'Nhờ dự án Homeserver, mã nguồn được biên dịch sẵn bằng Jenkins rồi đẩy gói thành phẩm lên máy chủ production. Chỉ cần cập nhật nhánh `main` trên Git là website tự động cập nhật, đồng thời chạy migration cơ sở dữ liệu bằng lệnh `make deploy` trong Makefile.',
            'Cách làm này tiết kiệm đáng kể thời gian và không cần cài đặt npm hay trình quản lý gói JS trên máy chủ production.',
          ],
          images: [
            {
              src: '/img/projects/aidella/jenkins-pipeline-aidella.webp',
              alt: "Pipeline Jenkins - Les terres d'Aidella",
            },
          ],
        },
      ],
    },
  },
  {
    id: 'fanny',
    category: 'websites',
    name: 'Portfolio Fanny',
    slug: 'portfolio-fanny',
    icon: '/img/icons/projects/folder-fanny-icon.webp',
    title: {
      en: 'Fanny Séraudie - Portfolio website',
      vi: 'Fanny Séraudie - Website Portfolio',
    },
    date: { en: '2025 - 2 weeks', vi: '2025 - 2 tuần' },
    tools: [
      { name: 'Laravel', icon: '/img/icons/projects/tools/laravel.svg' },
      { name: 'Vue.js', icon: '/img/icons/projects/tools/vuejs.svg' },
      { name: 'Orchid', icon: '/img/icons/projects/tools/orchid.svg' },
      { name: 'Tailwind', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'Makefile', icon: '/img/icons/projects/tools/gnu.svg' },
      { name: 'VsCode', icon: '/img/icons/projects/tools/vscode.svg' },
    ],
    context: {
      en: [
        'Fanny Séraudie is a freelance illustrator based in Limoges. She wanted an online portfolio to showcase her work through a minimalist and aesthetic interface.',
        'The site was designed with Laravel Orchid for the back office and Vue.js for the front end, allowing Fanny to easily manage her projects and illustrations.',
        "The solution offers autonomous content management, SEO optimization, and a modern user experience that reflects Fanny's visual identity.",
      ],
      vi: [
        'Fanny Séraudie là một họa sĩ minh họa tự do tại Limoges. Cô mong muốn có một portfolio trực tuyến để giới thiệu tác phẩm qua giao diện tối giản và tinh tế.',
        'Trang web được xây dựng với Laravel Orchid cho phần quản trị và Vue.js cho front-end, giúp Fanny dễ dàng tự quản lý các dự án và tranh minh họa.',
        'Giải pháp mang lại khả năng quản trị nội dung hoàn toàn chủ động, tối ưu SEO và trải nghiệm hiện đại phản ánh đúng bản sắc nghệ thuật của Fanny.',
      ],
    },
    goals: {
      en: [
        'Create an adaptive image display system for different formats',
        'Develop a responsive mosaic with varying image sizes',
        'Optimize display in portrait and landscape modes',
        'Implement a zoom feature on illustrations for better visualization',
        'Ensure smooth navigation between different projects',
        'Maintain visual quality across all devices and resolutions',
      ],
      vi: [
        'Tạo hệ thống hiển thị hình ảnh thích ứng với nhiều định dạng khác nhau',
        'Phát triển bố cục lưới mosaic responsive với nhiều kích thước ảnh đa dạng',
        'Tối ưu hóa hiển thị cho cả khung dọc và khung ngang',
        'Tích hợp tính năng phóng to tranh minh họa để xem rõ chi tiết',
        'Đảm bảo chuyển trang mượt mà giữa các dự án',
        'Giữ trọn chất lượng hình ảnh trên mọi thiết bị và độ phân giải',
      ],
    },
    repoUrl: 'https://github.com/UnMugViolet/Fanny_portfolio',
    repoType: 'github',
    websiteUrl: 'https://fanny-seraudie.fr',
  },
  {
    id: 'gemmyo',
    category: 'websites',
    name: 'Gemmyo',
    slug: 'gemmyo',
    icon: '/img/icons/projects/folder-gemmyo-icon.webp',
    title: {
      en: 'Gemmyo - E-commerce website / ERP',
      vi: 'Gemmyo - Website thương mại điện tử / ERP',
    },
    date: { en: '2026 - 6 months', vi: '2026 - 6 tháng' },
    tools: [
      { name: 'Symfony', icon: '/img/icons/projects/tools/symfony.svg' },
      { name: 'Twig', icon: '/img/icons/projects/tools/twig.svg' },
      { name: 'Javascript', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'Scss', icon: '/img/icons/projects/tools/scss.svg' },
      { name: 'Maria DB', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'VsCode', icon: '/img/icons/projects/tools/vscode.svg' },
    ],
    context: {
      en: [
        'Gemmyo is a French jewelry brand that sells nearly half of its jewelry online.',
        'It wants to improve the user experience of its e-commerce website and redesign its email sending system for all stages of the order process in the 4 languages used.',
      ],
      vi: [
        'Gemmyo là thương hiệu trang sức cao cấp của Pháp với gần một nửa doanh số đến từ kênh bán hàng trực tuyến.',
        'Doanh nghiệp mong muốn nâng cao trải nghiệm mua sắm trên website thương mại điện tử và thiết kế lại toàn bộ hệ thống email gửi khách hàng qua các bước đặt hàng bằng cả 4 ngôn ngữ.',
      ],
    },
    tasksSimple: {
      en: [
        'Refactor the static pages of the e-commerce website, like the gemstone presentation page',
        'Add a dynamic product option feature with metals and stones on the product page and in the cart',
        'Redesign all transactional emails of the e-commerce website',
        'Develop commands for mass data processing',
        "Optimize the website's SEO and loading speed, especially with product and shop structured data",
        'Implement and design end-to-end tests on the order process',
      ],
      vi: [
        'Tái cấu trúc các trang tĩnh trên website thương mại điện tử, tiêu biểu như trang giới thiệu đá quý',
        'Bổ sung tính năng tùy chọn sản phẩm động với kim loại và đá quý ngay tại trang sản phẩm và trong giỏ hàng',
        'Thiết kế lại toàn bộ email giao dịch của website thương mại điện tử',
        'Phát triển các câu lệnh (command) xử lý dữ liệu hàng loạt',
        'Tối ưu SEO và tốc độ tải trang, đặc biệt với dữ liệu có cấu trúc cho sản phẩm và cửa hàng',
        'Thiết kế và triển khai bộ kiểm thử đầu-cuối (E2E) cho toàn bộ quy trình đặt hàng',
      ],
    },
    gemmyoVideos: [
      {
        beforeIndex: 0,
        webm: '/img/projects/gemmyo/gemmyo-stones-video.webm',
        mp4: '/img/projects/gemmyo/gemmyo-stones-video.mp4',
      },
      {
        beforeIndex: 1,
        webm: '/img/projects/gemmyo/gemmyo-chains-video.webm',
        mp4: '/img/projects/gemmyo/gemmyo-chains-video.mp4',
      },
    ],
    websiteUrl: 'https://gemmyo.com',
  },
  {
    id: 'homeserver',
    category: 'servers',
    name: 'Homeserver',
    slug: 'homeserver',
    icon: '/img/icons/projects/homeserver-icon.webp',
    title: {
      en: 'Application server & NAS',
      vi: 'Máy chủ ứng dụng & lưu trữ NAS',
    },
    date: { en: '2023 - Current', vi: '2023 - Hiện tại' },
    tools: [
      { name: 'TrueNas Scale', icon: '/img/icons/projects/tools/truenas.svg' },
      { name: 'Kubernetes', icon: '/img/icons/projects/tools/kubernetes.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg', iconClass: 'w-10 h-10' },
      { name: 'Bash', icon: '/img/icons/projects/tools/bash.svg' },
      { name: 'Hardware', icon: '/img/icons/projects/tools/cpu.svg' },
      { name: 'CI / CD', icon: '/img/icons/projects/tools/jenkins.svg' },
    ],
    heroVideo: '/videos/montage-serveur.mp4',
    context: {
      en: [
        'This project was carried out by Pierre, who owns a video production company, and me, a web developer.',
        "A team you wouldn't necessarily count on to set up a server, I agree. But we share a common passion. Digging into subjects we know nothing about and trying to understand how a server works and how to set it up.",
      ],
      vi: [
        'Dự án này được thực hiện bởi Pierre (chủ một công ty sản xuất video) và tôi (lập trình viên web).',
        'Nghe có vẻ không phải bộ đôi chuyên dựng máy chủ, đúng vậy. Nhưng chúng tôi có chung niềm đam mê: đào sâu vào những chủ đề mới mẻ để tự tay tìm hiểu cách máy chủ hoạt động và lắp đặt hoàn chỉnh.',
      ],
    },
    goals: {
      en: [
        'Make a storage server that can also deploy applications',
        'Being able to access the server from anywhere',
        'It is possible to edit a video project on remote',
        'Install automation services such as Jenkins, Sonarqube, etc.',
        'Have online website monitoring and alerts in case of loss of services',
        'Host pre-production sites before putting them online',
        'Redundancy in data and remote access to it',
        'Maintain this system easily',
        'Be less expensive than a pre-assembled equivalent with the same performance',
      ],
      vi: [
        'Xây dựng máy chủ lưu trữ đồng thời có thể triển khai ứng dụng',
        'Truy cập máy chủ từ bất kỳ đâu',
        'Hỗ trợ dựng dự án video từ xa trực tiếp trên máy chủ',
        'Cài đặt các dịch vụ tự động hóa như Jenkins, SonarQube, v.v.',
        'Giám sát website trực tuyến và gửi cảnh báo khi dịch vụ gặp sự cố',
        'Lưu trữ các bản dựng tiền sản xuất (pre-production) trước khi ra mắt chính thức',
        'Đảm bảo dự phòng dữ liệu an toàn và truy cập từ xa ổn định',
        'Dễ dàng bảo trì và nâng cấp hệ thống',
        'Chi phí thấp hơn đáng kể so với máy chủ lắp sẵn cùng hiệu năng',
      ],
    },
    componentsTable: [
      {
        label: { en: '🧠 Motherboard + processor', vi: '🧠 Bo mạch chủ + vi xử lý' },
        model: 'N5105 NAS motherboard',
        link: 'https://a.aliexpress.com/_m0yUkVg',
      },
      {
        label: { en: '⚡ RAM', vi: '⚡ RAM' },
        model: 'Crucial 2x16GO 3200',
        link: 'https://www.crucial.fr/memory/ddr4/ct2k8g4sfra32a',
      },
      {
        label: { en: '🗄️ Case', vi: '🗄️ Vỏ máy (Case)' },
        model: 'Node 804 fractal',
        link: 'https://www.amazon.fr/Fractal-Design-Node-804-Black/dp/B00JBBH93K/',
      },
      {
        label: { en: '🔌 Power supply', vi: '🔌 Nguồn máy tính' },
        model: 'Be quiet 12 M 550w 80+ gold',
        link: 'https://www.ldlc.com/fiche/PB00540382.html',
      },
      {
        label: { en: '💾 SSD boot', vi: '💾 SSD khởi động' },
        model: 'Silicon Power PCIe M.2',
        link: 'https://www.amazon.fr/Silicon-Power-256GB-Gen3x4-Internal/dp/B07ZH6QR8Q/',
      },
      {
        label: { en: '💽 SSD Nas', vi: '💽 SSD bộ nhớ đệm NAS' },
        model: 'Nvme Red - 2to',
        link: 'https://www.westerndigital.com/fr-fr/products/internal-drives/wd-red-sn700-nvme-ssd?sku=WDS200T1R0C',
      },
      {
        label: { en: '➿ Répartiteur SATA', vi: '➿ Bộ chia cáp SATA' },
        model: 'Cable SATA répartiteur x6',
        link: 'https://a.aliexpress.com/_mr1DWz0',
      },
    ],
    hddTable: [
      {
        label: { en: '🗃️ HDD Western Digital', vi: '🗃️ Ổ cứng HDD Western Digital' },
        model: 'WD Red Plus - 6 To',
        quantity: '4',
        link: 'https://www.westerndigital.com/fr-fr/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD60EFPX',
      },
    ],
    websiteUrl: 'https://homepage.rocketegg.systems',
  },
];

export interface XpCvData {
  education: { degree: string; institution: string; year: string }[];
  workExperience: {
    jobTitle: string;
    company: string;
    year: string;
    responsibilities: string[];
  }[];
}

export const XP_CV: Record<Lang, XpCvData> = {
  en: {
    education: [
      { degree: 'COMMON CORE', institution: '42 Paris', year: '2024 - 2025' },
      { degree: 'BACHELOR WEB DEVELOPMENT', institution: 'MyDigitalSchool Rennes', year: '2022 - 2024' },
      {
        degree: 'BACHELOR ECONOMICS, MANAGEMENT AND MARKETING',
        institution: 'University of Warsaw, Faculty of Management',
        year: '2020 - 2021',
      },
      { degree: 'DUT SALES TECHNIQUES', institution: 'IUT of le Havre', year: '2018 - 2020' },
    ],
    workExperience: [
      {
        jobTitle: 'WEB DEVELOPER MISSION',
        company: 'Freelance, Paris (75)',
        year: 'April 2025',
        responsibilities: [
          'Creation of the website fanny-seraudie.fr',
          'Database and backoffice design',
          'Production deployment with Jenkins / Docker pipeline on VPS',
        ],
      },
      {
        jobTitle: 'WEB DEVELOPER WORK-STUDY',
        company: 'Screenup, Rennes (35)',
        year: 'October - June 2024',
        responsibilities: [
          'Website design and creation',
          'Production deployment',
          'Operational server development',
        ],
      },
      {
        jobTitle: 'WEB DEVELOPER INTERN',
        company: 'Pangaia, Rennes (35)',
        year: 'April - June 2023',
        responsibilities: [
          'Created an application using Vue.js / Docker / Laravel',
          'Designed the mockup',
          'Teamwork using Git',
        ],
      },
      {
        jobTitle: 'DATA ENTRY OPERATOR',
        company: 'Tessi, Rennes (35)',
        year: 'December - June 2021 - 2022',
        responsibilities: [
          'Bank data entry for public finance purposes',
          'Bank account opening',
          'Participation in the quality process',
        ],
      },
      {
        jobTitle: 'SALES INTERN',
        company: 'ACLP, Le Havre (76)',
        year: 'April - June 2020',
        responsibilities: [
          'Business development',
          'Email campaign',
          'Website creation on Prestashop',
        ],
      },
      {
        jobTitle: 'TUTORED PROJECT - SKI',
        company: 'IUT Caucriauville campus, Le Havre (76)',
        year: '2019 - 2020',
        responsibilities: [
          'Sales actions to fund the project',
          'Organization of a ski trip for 130 participants',
          'Negotiation of the contract for the following year',
        ],
      },
    ],
  },
  vi: {
    education: [
      { degree: 'CHƯƠNG TRÌNH CỐT LÕI (COMMON CORE)', institution: '42 Paris', year: '2024 - 2025' },
      { degree: 'CỬ NHÂN PHÁT TRIỂN WEB', institution: 'MyDigitalSchool Rennes', year: '2022 - 2024' },
      {
        degree: 'CỬ NHÂN KINH TẾ, QUẢN TRỊ VÀ MARKETING',
        institution: 'Đại học Warsaw, Khoa Quản trị',
        year: '2020 - 2021',
      },
      { degree: 'CAO ĐẲNG KỸ THUẬT THƯƠNG MẠI (DUT)', institution: 'IUT Le Havre', year: '2018 - 2020' },
    ],
    workExperience: [
      {
        jobTitle: 'DỰ ÁN LẬP TRÌNH VIÊN WEB',
        company: 'Làm việc tự do (Freelance), Paris (75)',
        year: 'Tháng 4/2025',
        responsibilities: [
          'Xây dựng website fanny-seraudie.fr',
          'Thiết kế cơ sở dữ liệu và trang quản trị (backoffice)',
          'Triển khai lên production bằng pipeline Jenkins / Docker trên VPS',
        ],
      },
      {
        jobTitle: 'LẬP TRÌNH VIÊN WEB (VỪA HỌC VỪA LÀM)',
        company: 'Screenup, Rennes (35)',
        year: 'Tháng 10 - Tháng 6/2024',
        responsibilities: [
          'Thiết kế và phát triển website',
          'Triển khai lên môi trường thực tế (Production)',
          'Phát triển và vận hành tác vụ trên máy chủ',
        ],
      },
      {
        jobTitle: 'THỰC TẬP SINH LẬP TRÌNH WEB',
        company: 'Pangaia, Rennes (35)',
        year: 'Tháng 4 - Tháng 6/2023',
        responsibilities: [
          'Phát triển ứng dụng bằng Vue.js / Docker / Laravel',
          'Thiết kế giao diện mẫu (mockup)',
          'Làm việc nhóm sử dụng Git',
        ],
      },
      {
        jobTitle: 'NHÂN VIÊN NHẬP LIỆU',
        company: 'Tessi, Rennes (35)',
        year: 'Tháng 12 - Tháng 6 (2021 - 2022)',
        responsibilities: [
          'Nhập dữ liệu ngân hàng phục vụ tài chính công',
          'Xử lý mở tài khoản ngân hàng',
          'Tham gia quy trình kiểm soát chất lượng',
        ],
      },
      {
        jobTitle: 'THỰC TẬP SINH KINH DOANH',
        company: 'ACLP, Le Havre (76)',
        year: 'Tháng 4 - Tháng 6/2020',
        responsibilities: [
          'Phát triển khách hàng và kinh doanh',
          'Triển khai chiến dịch email marketing',
          'Xây dựng website bán hàng trên Prestashop',
        ],
      },
      {
        jobTitle: 'DỰ ÁN HƯỚNG DẪN - CHUYẾN TRƯỢT TUYẾT',
        company: 'Cơ sở IUT Caucriauville, Le Havre (76)',
        year: '2019 - 2020',
        responsibilities: [
          'Triển khai hoạt động gây quỹ tài trợ dự án',
          'Tổ chức chuyến đi trượt tuyết cho 130 sinh viên tham gia',
          'Đàm phán hợp đồng đối tác cho năm tiếp theo',
        ],
      },
    ],
  },
};

export interface XpServiceItem {
  id: string;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  icon: string;
  price: string;
  duration: Record<Lang, string>;
  features: Record<Lang, string[]>;
}

export interface XpServiceCategory {
  id: string;
  name: Record<Lang, string>;
  services: XpServiceItem[];
}

export const XP_SERVICES: XpServiceCategory[] = [
  {
    id: 'web',
    name: { en: 'Web Development', vi: 'Phát triển Web' },
    services: [
      {
        id: 'portfolio',
        name: { en: 'Portfolio Website', vi: 'Website Portfolio' },
        description: {
          en: 'Custom portfolio website to showcase your projects',
          vi: 'Website portfolio thiết kế riêng để giới thiệu các dự án của bạn',
        },
        icon: '/img/icons/services/portfolio-icon-lg.webp',
        price: '3500-7000',
        duration: { en: '2-4 weeks', vi: '2-4 tuần' },
        features: {
          en: [
            'Custom portfolio website designed around your profile and goals',
            'Clear presentation of your work, projects, or achievements',
            'Professional design adapted to mobile, tablet, and desktop',
            'Fast-loading pages for a smooth browsing experience',
            'Simple contact section or contact form',
            'Basic SEO setup so your portfolio can be found online',
            'Professional email address setup (e.g. hello@yourname.com)',
            'Guidance on updating your content after delivery',
            'Documentation and handover',
          ],
          vi: [
            'Thiết kế website portfolio riêng theo hồ sơ và mục tiêu cá nhân',
            'Trình bày rõ ràng các dự án, tác phẩm và thành tựu nổi bật',
            'Giao diện chuyên nghiệp tương thích điện thoại, máy tính bảng và máy tính',
            'Tốc độ tải trang nhanh mang lại trải nghiệm duyệt web mượt mà',
            'Khu vực liên hệ hoặc biểu mẫu gửi tin nhắn tiện lợi',
            'Thiết lập SEO cơ bản giúp portfolio dễ dàng được tìm thấy trên mạng',
            'Cài đặt địa chỉ email chuyên nghiệp theo tên miền (ví dụ: hello@tenban.com)',
            'Hướng dẫn tự cập nhật nội dung sau khi bàn giao',
            'Tài liệu hướng dẫn và bàn giao đầy đủ',
          ],
        },
      },
      {
        id: 'business',
        name: { en: 'Business Website', vi: 'Website Doanh nghiệp' },
        description: {
          en: 'Professional website for your business',
          vi: 'Website giới thiệu chuyên nghiệp dành cho doanh nghiệp',
        },
        icon: '/img/icons/services/business-website-icon-lg.webp',
        price: '3500-10500',
        duration: { en: '2-6 weeks', vi: '2-6 tuần' },
        features: {
          en: [
            'Custom professional website adapted to your business',
            'Clear presentation of your services, company, and contact information',
            'Modern and mobile-friendly design',
            'Fast-loading pages for a smooth visitor experience',
            'Basic SEO setup to help your website appear on Google',
            'Secure website setup and best practices',
            'Contact form or inquiry form for customers',
            'Professional email address setup (e.g. contact@yourbusiness.com)',
            'Easy content updates with guidance provided',
            'Documentation and handover',
          ],
          vi: [
            'Website doanh nghiệp thiết kế riêng phù hợp lĩnh vực kinh doanh',
            'Giới thiệu rõ ràng dịch vụ, công ty và thông tin liên hệ',
            'Thiết kế hiện đại, tối ưu hiển thị trên di động',
            'Tốc độ tải trang nhanh cho trải nghiệm khách truy cập mượt mà',
            'Thiết lập SEO cơ bản giúp website hiển thị trên Google',
            'Cấu hình bảo mật chuẩn theo các tiêu chuẩn tốt nhất',
            'Biểu mẫu liên hệ hoặc yêu cầu tư vấn dành cho khách hàng',
            'Thiết lập email doanh nghiệp theo tên miền riêng',
            'Dễ dàng cập nhật nội dung kèm hướng dẫn chi tiết',
            'Tài liệu kỹ thuật và bàn giao hoàn chỉnh',
          ],
        },
      },
      {
        id: 'ecommerce',
        name: { en: 'E-commerce Website', vi: 'Website Thương mại điện tử' },
        description: {
          en: 'Full-featured online store',
          vi: 'Cửa hàng trực tuyến đầy đủ tính năng bán hàng',
        },
        icon: '/img/icons/services/ecommerce-icon-lg.webp',
        price: '9900-20000',
        duration: { en: '6-12 weeks', vi: '6-12 tuần' },
        features: {
          en: [
            'Custom online store designed for your business',
            'Easy-to-manage product catalog (add, edit, remove products)',
            'Secure online payments (credit card and common payment methods)',
            'Order management and customer notifications',
            'Mobile-friendly design that works on all devices',
            'Fast-loading pages for a smooth shopping experience',
            'SEO optimization to improve search engine visibility',
            'Secure website setup and best practices',
            'Professional email address setup (e.g. contact@yourbusiness.com)',
            'Analytics setup to track user behavior and sales using Matomo (GDPR compliant)',
            'Training and documentation to manage your store independently',
          ],
          vi: [
            'Cửa hàng trực tuyến thiết kế riêng theo mô hình kinh doanh',
            'Quản lý danh mục sản phẩm dễ dàng (thêm, sửa, xóa sản phẩm)',
            'Thanh toán trực tuyến an toàn (thẻ ngân hàng và các phương thức phổ biến)',
            'Quản lý đơn hàng và thông báo tự động tới khách mua',
            'Giao diện thân thiện di động hoạt động tốt trên mọi thiết bị',
            'Trang tải nhanh mang lại trải nghiệm mua sắm mượt mà',
            'Tối ưu SEO nâng cao khả năng hiển thị trên công cụ tìm kiếm',
            'Thiết lập bảo mật website theo tiêu chuẩn cao',
            'Cài đặt email chuyên nghiệp theo tên miền riêng',
            'Tích hợp phân tích hành vi & doanh số với Matomo (tuân thủ GDPR)',
            'Đào tạo và cung cấp tài liệu giúp bạn vận hành cửa hàng độc lập',
          ],
        },
      },
    ],
  },
  {
    id: 'mobile',
    name: { en: 'Mobile Development', vi: 'Phát triển Di động' },
    services: [
      {
        id: 'pwa',
        name: { en: 'Progressive Web App (PWA)', vi: 'Ứng dụng Web Tiến bộ (PWA)' },
        description: {
          en: 'Cross-platform app that works on all devices',
          vi: 'Ứng dụng đa nền tảng hoạt động mượt trên mọi thiết bị',
        },
        icon: '/img/icons/services/pwa-icon-lg.webp',
        price: '5600-9800',
        duration: { en: '4-8 weeks', vi: '4-8 tuần' },
        features: {
          en: [
            'Progressive Web App compliant with modern PWA standards',
            'Installable on desktop and mobile devices',
            'Offline support using service workers',
            'Fast loading and optimized performance',
            'Responsive design for all screen sizes',
            'Cross-platform compatibility (mobile, tablet, desktop)',
            'API integration and backend communication',
            'Secure configuration and best practices',
            'SEO-friendly and indexable',
            'Documentation and handover',
          ],
          vi: [
            'Ứng dụng Progressive Web App tuân thủ đầy đủ tiêu chuẩn PWA hiện đại',
            'Cho phép cài đặt trực tiếp lên máy tính và điện thoại',
            'Hỗ trợ hoạt động ngoại tuyến nhờ Service Worker',
            'Tải nhanh và tối ưu hóa hiệu năng',
            'Thiết kế responsive thích ứng mọi kích thước màn hình',
            'Tương thích đa nền tảng (điện thoại, máy tính bảng, máy tính)',
            'Tích hợp API và giao tiếp backend ổn định',
            'Cấu hình bảo mật chuẩn mực',
            'Thân thiện SEO và dễ lập chỉ mục',
            'Tài liệu kỹ thuật và bàn giao đầy đủ',
          ],
        },
      },
      {
        id: 'mobile-app',
        name: { en: 'Mobile Application', vi: 'Ứng dụng Di động' },
        description: {
          en: 'Native or hybrid mobile application',
          vi: 'Ứng dụng di động native hoặc đa nền tảng',
        },
        icon: '/img/icons/services/mobile-icon-lg.webp',
        price: '11200-22400',
        duration: { en: '8-16 weeks', vi: '8-16 tuần' },
        features: {
          en: [
            'Custom mobile application tailored to business requirements',
            'Native (iOS / Android) or cross-platform development',
            'Clean and scalable application architecture',
            'Responsive and user-friendly UI implementation',
            'API integration and backend communication',
            'Authentication and user management',
            'Local data storage and offline support',
            'Performance optimization and testing',
            'App store preparation and deployment support',
            'Technical documentation and handover',
          ],
          vi: [
            'Ứng dụng di động thiết kế riêng theo yêu cầu nghiệp vụ',
            'Phát triển native (iOS / Android) hoặc đa nền tảng',
            'Kiến trúc ứng dụng sạch sẽ và dễ dàng mở rộng',
            'Giao diện trực quan, thân thiện người dùng',
            'Tích hợp API và kết nối hệ thống backend',
            'Xác thực và quản lý tài khoản người dùng',
            'Lưu trữ cục bộ và hỗ trợ chế độ ngoại tuyến',
            'Tối ưu hiệu năng và kiểm thử kỹ lưỡng',
            'Hỗ trợ chuẩn bị và phát hành lên kho ứng dụng',
            'Tài liệu kỹ thuật và chuyển giao dự án',
          ],
        },
      },
    ],
  },
  {
    id: 'devops',
    name: { en: 'DevOps & Infrastructure', vi: 'DevOps & Hạ tầng' },
    services: [
      {
        id: 'cicd',
        name: { en: 'CI/CD Pipeline Setup', vi: 'Thiết lập Pipeline CI/CD' },
        description: {
          en: 'Automated deployment and testing pipeline',
          vi: 'Quy trình kiểm thử và triển khai phần mềm tự động',
        },
        icon: '/img/icons/services/pipeline-icon-lg.webp',
        price: '1750-3500',
        duration: { en: '1-2 weeks', vi: '1-2 tuần' },
        features: {
          en: [
            'Custom CI/CD pipeline tailored to project requirements',
            'Automated build, test, and deployment workflows',
            'Integration with GitHub Actions, GitLab CI, or similar platforms',
            'Environment-based deployments (staging, production)',
            'Pipeline failure alerts and notifications',
            'Optimized build performance using caching and parallel jobs',
            'Secure management of secrets and environment variables',
            'Rollback strategy for failed deployments',
            'Clear documentation and handover',
          ],
          vi: [
            'Thiết kế pipeline CI/CD phù hợp với đặc thù dự án',
            'Tự động hóa toàn bộ quy trình build, kiểm thử và triển khai',
            'Tích hợp GitHub Actions, GitLab CI hoặc các nền tảng tương đương',
            'Triển khai tách biệt theo từng môi trường (staging, production)',
            'Cảnh báo và thông báo ngay khi pipeline xảy ra lỗi',
            'Tối ưu tốc độ build bằng bộ nhớ đệm và chạy tác vụ song song',
            'Quản lý an toàn biến môi trường và khóa bí mật',
            'Chiến lược khôi phục phiên bản (rollback) khi triển khai lỗi',
            'Tài liệu hướng dẫn rõ ràng và bàn giao',
          ],
        },
      },
      {
        id: 'server-config',
        name: { en: 'Server Configuration', vi: 'Cấu hình Máy chủ' },
        description: {
          en: 'Server setup and optimization',
          vi: 'Cài đặt, bảo mật và tối ưu hóa máy chủ Linux',
        },
        icon: '/img/icons/cmd-icon-lg.webp',
        price: '1050-2450',
        duration: { en: '3-7 days', vi: '3-7 ngày' },
        features: {
          en: [
            'Linux server installation and initial setup (Ubuntu, Debian, Fedora)',
            'Secure server hardening (firewall, SSH, fail2ban)',
            'Web server configuration (Nginx or Apache)',
            'SSL/TLS certificate setup (HTTPS)',
            'Performance and resource optimization',
            'Docker and Docker Compose integration',
            'Database configuration (PostgreSQL, MySQL, Redis)',
            'Automated backups setup',
            'Basic monitoring and logging configuration',
            'Deployment-ready setup for applications',
            'Documentation and handover instructions',
          ],
          vi: [
            'Cài đặt và cấu hình ban đầu máy chủ Linux (Ubuntu, Debian, Fedora)',
            'Gia cố bảo mật máy chủ (tường lửa, SSH, fail2ban)',
            'Cấu hình máy chủ web (Nginx hoặc Apache)',
            'Cài đặt chứng chỉ SSL/TLS (HTTPS)',
            'Tối ưu hiệu năng và tài nguyên hệ thống',
            'Tích hợp Docker và Docker Compose',
            'Cấu hình cơ sở dữ liệu (PostgreSQL, MySQL, Redis)',
            'Thiết lập sao lưu dữ liệu tự động',
            'Cấu hình giám sát và lưu nhật ký cơ bản',
            'Sẵn sàng triển khai ứng dụng ngay lập tức',
            'Tài liệu và hướng dẫn vận hành chi tiết',
          ],
        },
      },
      {
        id: 'docker',
        name: { en: 'Docker & Containerization', vi: 'Docker & Container hóa' },
        description: {
          en: 'Containerize your applications',
          vi: 'Đóng gói container cho các ứng dụng của bạn',
        },
        icon: '/img/icons/services/docker-icon-lg.webp',
        price: '1750-3500',
        duration: { en: '1-2 weeks', vi: '1-2 tuần' },
        features: {
          en: [
            'Application containerization using Docker',
            'Custom Dockerfile creation adapted to the application stack',
            'Multi-stage builds for smaller and more secure images',
            'Docker Compose setup for local and production environments',
            'Environment variable and secrets management',
            'Optimized image size and startup performance',
            'Container networking and volume configuration',
            'Best practices for security and maintainability',
            'Documentation and usage instructions',
          ],
          vi: [
            'Đóng gói ứng dụng bằng Docker',
            'Viết Dockerfile tùy chỉnh theo đúng ngăn xếp công nghệ',
            'Build đa tầng giúp image gọn nhẹ và bảo mật hơn',
            'Thiết lập Docker Compose cho môi trường local và production',
            'Quản lý biến môi trường và bí mật hệ thống',
            'Tối ưu dung lượng image và tốc độ khởi động',
            'Cấu hình mạng container và lưu trữ volume',
            'Áp dụng tiêu chuẩn tốt nhất về bảo mật và bảo trì',
            'Tài liệu và hướng dẫn sử dụng chi tiết',
          ],
        },
      },
    ],
  },
  {
    id: 'hosting',
    name: { en: 'Hosting & Maintenance', vi: 'Lưu trữ & Bảo trì' },
    services: [
      {
        id: 'hosting',
        name: { en: 'Web Hosting', vi: 'Lưu trữ Web (Hosting)' },
        description: {
          en: 'Reliable hosting for your website',
          vi: 'Dịch vụ lưu trữ ổn định và tin cậy cho website của bạn',
        },
        icon: '/img/icons/services/antenna-icon-lg.webp',
        price: '30-120',
        duration: { en: 'per month', vi: 'mỗi tháng' },
        features: {
          en: [
            'Reliable hosting for your website with fast loading times',
            'Professional email address included (e.g. contact@yourdomain.com)',
            'Secure server environment',
            'Automatic daily backups to protect your data',
            'Optimized for mobile and desktop visitors',
            'Basic monitoring and support',
          ],
          vi: [
            'Lưu trữ ổn định với tốc độ phản hồi trang nhanh',
            'Bao gồm địa chỉ email chuyên nghiệp theo tên miền riêng',
            'Môi trường máy chủ bảo mật cao',
            'Sao lưu tự động hàng ngày bảo vệ dữ liệu an toàn',
            'Tối ưu cho khách truy cập trên cả di động và máy tính',
            'Giám sát cơ bản và hỗ trợ kỹ thuật',
          ],
        },
      },
      {
        id: 'maintenance',
        name: { en: 'Website Maintenance', vi: 'Bảo trì Website' },
        description: {
          en: 'Keep your website up-to-date and secure',
          vi: 'Duy trì website luôn cập nhật và an toàn',
        },
        icon: '/img/icons/services/website-maintenance-icon-lg.webp',
        price: '80-300',
        duration: { en: 'per month', vi: 'mỗi tháng' },
        features: {
          en: [
            'Regular content and software updates',
            'Security patches to keep your site safe',
            'Performance optimization for faster pages',
            'Monthly performance and security report',
            'Priority support for any issues',
            'Peace of mind knowing your website is maintained',
          ],
          vi: [
            'Cập nhật định kỳ phần mềm và nội dung',
            'Vá lỗi bảo mật kịp thời giúp website luôn an toàn',
            'Tối ưu hiệu năng giúp trang tải nhanh hơn',
            'Báo cáo hiệu năng và bảo mật định kỳ hàng tháng',
            'Hỗ trợ ưu tiên nhanh chóng khi có sự cố',
            'An tâm vận hành khi website luôn được chăm sóc định kỳ',
          ],
        },
      },
    ],
  },
  {
    id: 'automation',
    name: { en: 'Automation & Scripts', vi: 'Tự động hóa & Script' },
    services: [
      {
        id: 'process',
        name: { en: 'Process Automation', vi: 'Tự động hóa Quy trình' },
        description: {
          en: 'Automate repetitive tasks and workflows',
          vi: 'Tự động hóa các tác vụ lặp lại và luồng công việc',
        },
        icon: '/img/icons/services/automation-icon-lg.webp',
        price: '2100-6300',
        duration: { en: '1-3 weeks', vi: '1-3 tuần' },
        features: {
          en: [
            'Custom automation tailored to your business processes',
            'Streamline repetitive tasks to save time and reduce errors',
            'Scripts designed for reliability and maintainability',
            'Integrates with existing tools and workflows',
            'Clear documentation and handover included',
          ],
          vi: [
            'Tự động hóa thiết kế riêng theo quy trình doanh nghiệp',
            'Tinh gọn tác vụ lặp lại giúp tiết kiệm thời gian và giảm sai sót',
            'Kịch bản ổn định, dễ bảo trì lâu dài',
            'Tích hợp mượt với các công cụ và quy trình sẵn có',
            'Bao gồm tài liệu hướng dẫn và bàn giao đầy đủ',
          ],
        },
      },
      {
        id: 'scripts',
        name: { en: 'Custom Scripts', vi: 'Script Tùy chỉnh' },
        description: {
          en: 'Custom scripts for specific needs',
          vi: 'Viết script riêng phục vụ các nhu cầu chuyên biệt',
        },
        icon: '/img/icons/services/script-icon-lg.webp',
        price: '1050-3500',
        duration: { en: '3-10 days', vi: '3-10 ngày' },
        features: {
          en: [
            'Tailored scripts to meet your unique requirements',
            'Optimized for speed and efficiency',
            'Clean, well-documented code',
            'Easy to maintain and update',
            'Delivered with instructions for use',
          ],
          vi: [
            'Script viết riêng đáp ứng chính xác bài toán cụ thể của bạn',
            'Tối ưu tốc độ xử lý và hiệu quả vận hành',
            'Mã nguồn sạch sẽ, chú thích rõ ràng',
            'Dễ dàng bảo trì và cập nhật mở rộng',
            'Bàn giao kèm hướng dẫn sử dụng chi tiết',
          ],
        },
      },
    ],
  },
];

export interface XpPictureItem {
  id: number;
  title: string;
  url: string;
}

export const XP_PICTURES: XpPictureItem[] = [
  { id: 1, title: 'colette.jpeg', url: '/img/icons/pictures/carroussel/colette.webp' },
  { id: 2, title: 'paris.png', url: '/img/icons/pictures/carroussel/paris.webp' },
  { id: 3, title: 'rennes.jpg', url: '/img/icons/pictures/carroussel/rennes.webp' },
  { id: 4, title: 'lorient.jpg', url: '/img/icons/pictures/carroussel/lorient.webp' },
  { id: 5, title: 'berlin.png', url: '/img/icons/pictures/carroussel/berlin.webp' },
  { id: 6, title: 'gdansk.jpg', url: '/img/icons/pictures/carroussel/gdansk.webp' },
  { id: 7, title: 'poznan.jpeg', url: '/img/icons/pictures/carroussel/poznan.webp' },
  { id: 8, title: 'warszawa.gif', url: '/img/icons/pictures/carroussel/warszawa.webp' },
];

export interface XpTrackItem {
  id: string;
  name: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  durationMs: number;
  addedAt: string;
  spotifyUrl: string;
  deezerUrl: string;
}

export const XP_PLAYLIST: XpTrackItem[] = [
  {
    id: '1QFh8OH1e78dGd3VyJZCAC',
    name: "Boys Don't Cry",
    artist: 'The Cure',
    album: 'Three Imaginary Boys',
    coverUrl: '/img/album-covers/1QFh8OH1e78dGd3VyJZCAC.webp',
    audioUrl: '/musics/1QFh8OH1e78dGd3VyJZCAC.mp3',
    durationMs: 154887,
    addedAt: '2024-08-15',
    spotifyUrl: 'https://open.spotify.com/track/1QFh8OH1e78dGd3VyJZCAC',
    deezerUrl: 'https://www.deezer.com/us/track/1143625',
  },
  {
    id: '3jjsRKEsF42ccXf8kWR3nu',
    name: 'Washing Machine Heart',
    artist: 'Mitski',
    album: 'Be the Cowboy',
    coverUrl: '/img/album-covers/3jjsRKEsF42ccXf8kWR3nu.webp',
    audioUrl: '/musics/3jjsRKEsF42ccXf8kWR3nu.mp3',
    durationMs: 127640,
    addedAt: '2024-10-05',
    spotifyUrl: 'https://open.spotify.com/track/3jjsRKEsF42ccXf8kWR3nu',
    deezerUrl: 'https://www.deezer.com/us/track/526540852',
  },
  {
    id: '6YNfrgCOy1dCXZKKRUuZVq',
    name: 'Everything Means Nothing To Me',
    artist: 'Elliott Smith',
    album: 'Figure 8',
    coverUrl: '/img/album-covers/6YNfrgCOy1dCXZKKRUuZVq.webp',
    audioUrl: '/musics/6YNfrgCOy1dCXZKKRUuZVq.mp3',
    durationMs: 142942,
    addedAt: '2024-10-09',
    spotifyUrl: 'https://open.spotify.com/track/6YNfrgCOy1dCXZKKRUuZVq',
    deezerUrl: 'https://www.deezer.com/us/track/2285241',
  },
  {
    id: '1gl0S9pS0Zw0qfa14rDD3D',
    name: 'Freaks',
    artist: 'Surf Curse',
    album: 'Buds',
    coverUrl: '/img/album-covers/1gl0S9pS0Zw0qfa14rDD3D.webp',
    audioUrl: '/musics/1gl0S9pS0Zw0qfa14rDD3D.mp3',
    durationMs: 147098,
    addedAt: '2024-08-12',
    spotifyUrl: 'https://open.spotify.com/track/7EkWXAI1wn8Ii883ecd9xr',
    deezerUrl: 'https://www.deezer.com/us/track/1373268472',
  },
  {
    id: '1Clu0gbMFEvJ3bdpgmlMvh',
    name: 'Mr. Fox in the Fields',
    artist: 'Alexandre Desplat',
    album: 'Fantastic Mr. Fox (OST)',
    coverUrl: '/img/album-covers/1Clu0gbMFEvJ3bdpgmlMvh.webp',
    audioUrl: '/musics/1Clu0gbMFEvJ3bdpgmlMvh.mp3',
    durationMs: 62589,
    addedAt: '2024-08-13',
    spotifyUrl: 'https://open.spotify.com/track/1Clu0gbMFEvJ3bdpgmlMvh',
    deezerUrl: 'https://www.deezer.com/us/track/10102011',
  },
  {
    id: '1lHiKWnlJtjzA4vHnjAr39',
    name: 'Windy - Remastered Version',
    artist: 'The Association',
    album: 'Insight Out',
    coverUrl: '/img/album-covers/1lHiKWnlJtjzA4vHnjAr39.webp',
    audioUrl: '/musics/1lHiKWnlJtjzA4vHnjAr39.mp3',
    durationMs: 176600,
    addedAt: '2025-05-28',
    spotifyUrl: 'https://open.spotify.com/track/1lHiKWnlJtjzA4vHnjAr39',
    deezerUrl: 'https://www.deezer.com/us/track/733073',
  },
  {
    id: '5BH4zfMUbea376GQp5okHw',
    name: 'Enough',
    artist: 'Tanukichan',
    album: 'Radiolove',
    coverUrl: '/img/album-covers/5BH4zfMUbea376GQp5okHw.webp',
    audioUrl: '/musics/5BH4zfMUbea376GQp5okHw.mp3',
    durationMs: 176196,
    addedAt: '2024-12-20',
    spotifyUrl: 'https://open.spotify.com/track/5BH4zfMUbea376GQp5okHw',
    deezerUrl: 'https://www.deezer.com/us/track/1655565142',
  },
  {
    id: '3uaKz4HTXFCGzIHmqRMLcO',
    name: 'La nuit américaine',
    artist: 'Georges Delerue',
    album: 'American Classics',
    coverUrl: '/img/album-covers/3uaKz4HTXFCGzIHmqRMLcO.webp',
    audioUrl: '/musics/3uaKz4HTXFCGzIHmqRMLcO.mp3',
    durationMs: 138507,
    addedAt: '2024-08-13',
    spotifyUrl: 'https://open.spotify.com/track/3uaKz4HTXFCGzIHmqRMLcO',
    deezerUrl: 'https://www.deezer.com/us/track/2165509787',
  },
];

export const XP_I18N: Record<
  Lang,
  {
    localeName: string;
    otherLocaleName: string;
    loginToBegin: string;
    loginExplainer: string;
    loginSubtitle: string;
    turnOffComputer: string;
    shuttingDown: string;
    logOff: string;
    startBtn: string;
    back: string;
    forward: string;
    search: string;
    files: string;
    folders: string;
    address: string;
    go: string;
    language: string;
    volumeControl: string;
    volume: string;
    fullscreen: string;
    exitFullscreen: string;
    fullscreenTitle: string;
    fullscreenLine1: string;
    fullscreenLine2: string;
    websites: string;
    servers: string;
    context: string;
    objectives: string;
    tasksDone: string;
    techInfo: string;
    componentsDot: string;
    components: string;
    models: string;
    model: string;
    links: string;
    link: string;
    hddDots: string;
    disks: string;
    quantity: string;
    viewModel: string;
    design: string;
    cdmTitle: string;
    pdmTitle: string;
    visitWebsite: string;
    visitRepo: string;
    videoNotSupported: string;
    education: string;
    proExperience: string;
    downloadCv: string;
    yearsOld: string;
    webDev: string;
    contactSend: string;
    contactCut: string;
    contactCopy: string;
    contactPaste: string;
    contactUndo: string;
    contactCheck: string;
    contactSpelling: string;
    contactAttach: string;
    contactPriority: string;
    contactSign: string;
    contactTo: string;
    contactFrom: string;
    contactSubject: string;
    contactPlaceholder: string;
    contactDesc: string;
    contactSuccess: string;
    contactErrEmpty: string;
    contactErrEmail: string;
    musicTitle: string;
    musicArtist: string;
    musicAlbum: string;
    musicDuration: string;
    musicDesc: string;
    musicNowPlaying: string;
    musicPaused: string;
    docAboutTitle: string;
    docLegalTitle: string;
    docTextType: string;
    docAboutParagraphs: string[];
    docThanksTitle: string;
    docThanksItems: string[];
    docLegalSections: { heading: string; body: string }[];
    picPrev: string;
    picNext: string;
    picRotLeft: string;
    picRotRight: string;
    picSlideshow: string;
    picStopSlideshow: string;
    calToday: string;
    calPrev: string;
    calNext: string;
    calWeekdays: string[];
    calWorkEvent: string;
    calWorkLocation: string;
    calSprintEvent: string;
    calSprintLocation: string;
    servicePrice: string;
    serviceDuration: string;
    serviceFeatures: string;
    serviceInterested: string;
    serviceContactMsg: string;
    serviceContactBtn: string;
    notepadPlaceholder: string;
    notepadSaved: string;
    notepadClear: string;
    notepadDownload: string;
    notepadStats: string;
    minesLeft: string;
    minesTime: string;
    minesWon: string;
    minesLost: string;
    minesHint: string;
    termWelcome: string;
    termHint: string;
    doomModeDos: string;
    doomModeQuick: string;
    doomControls: string;
    doomLaunchDos: string;
    doomScore: string;
    doomHealth: string;
    doomAmmo: string;
    doomRestart: string;
    clippyGreeting: string;
    clippyMessage: string;
    clippyStar: string;
    clippyCoffee: string;
    clippyDontShow: string;
    clippyClose: string;
    sidebarSocials: string;
    sidebarSystem: string;
    sidebarDetails: string;
    sidebarGithub: string;
    sidebarLinkedin: string;
    sidebarCoffee: string;
    sidebarOpenProjects: string;
    sidebarOpenCv: string;
    sidebarOpenContact: string;
    sidebarBackDesk: string;
  }
> = {
  en: {
    localeName: 'English',
    otherLocaleName: 'Tiếng Việt',
    loginToBegin: 'To begin the journey, click on my username.',
    loginExplainer:
      'After logging in, you can browse through the folders on my computer. Go to the desktop and click on the projects folder to see all my projects.',
    loginSubtitle: 'Web Developer · Click to log in',
    turnOffComputer: 'Turn Off Computer',
    shuttingDown: 'Windows is shutting down...',
    logOff: 'Log Off',
    startBtn: 'start',
    back: 'Back',
    forward: 'Forward',
    search: 'Search',
    files: 'Files',
    folders: 'Folders',
    address: 'Address',
    go: 'Go',
    language: 'Language',
    volumeControl: 'Control',
    volume: 'Volume',
    fullscreen: 'Fullscreen mode',
    exitFullscreen: 'Exit fullscreen',
    fullscreenTitle: 'Fullscreen mode is now available!',
    fullscreenLine1: 'For a more immersive experience,',
    fullscreenLine2: 'Click on the screen icon below',
    websites: 'Websites',
    servers: 'Servers',
    context: 'Context',
    objectives: 'Objectives',
    tasksDone: 'Tasks done on the project',
    techInfo: 'Technical informations',
    componentsDot: 'Components :',
    components: 'Components',
    models: 'Models',
    model: 'Model',
    links: 'Links',
    link: 'Link',
    hddDots: 'HDD :',
    disks: 'Disks',
    quantity: 'Quantity',
    viewModel: 'Go to model',
    design: 'Design',
    cdmTitle: 'CDM',
    pdmTitle: 'PDM',
    visitWebsite: 'Visit the website',
    visitRepo: 'Visit the repository',
    videoNotSupported: 'Your browser does not support videos.',
    education: 'Education',
    proExperience: 'Professional experiences',
    downloadCv: 'Download the CV',
    yearsOld: '27 years old',
    webDev: 'Web developer',
    contactSend: 'Send',
    contactCut: 'Cut',
    contactCopy: 'Copy',
    contactPaste: 'Paste',
    contactUndo: 'Undo',
    contactCheck: 'Check',
    contactSpelling: 'Spelling',
    contactAttach: 'Attach',
    contactPriority: 'Priority',
    contactSign: 'Sign',
    contactTo: 'To :',
    contactFrom: 'From :',
    contactSubject: 'Subject :',
    contactPlaceholder: 'Message here...',
    contactDesc:
      "If you'd like to talk about a project, or just have a chat, leave me a message and I'll get back to you as soon as possible!",
    contactSuccess: 'Message sent successfully',
    contactErrEmpty: 'Please fill in all fields before sending your message',
    contactErrEmail: 'Please enter a valid e-mail address',
    musicTitle: 'Title',
    musicArtist: 'Artist',
    musicAlbum: 'Album',
    musicDuration: 'Duration',
    musicDesc: 'A playlist created especially for my portfolio, it contains my favorite tracks.',
    musicNowPlaying: 'Now Playing',
    musicPaused: 'Paused',
    docAboutTitle: 'About',
    docLegalTitle: 'Legal notices',
    docTextType: 'Text Document',
    docAboutParagraphs: [
      'This project was born out of a desire to create a portfolio that would be both fun and original.',
      "The idea was to create the Windows XP computer interface, which would allow visitors to browse the folders and files in my computer's session.",
      'I wanted to present my projects from a different angle, where users could wander around. Something more than just a business card on the web. Something interactive.',
      'The project was designed to be as close as possible to a real Windows XP computer interface, with a desktop, folders, and files.',
      "Windows XP is the first operating system I used, and it's design is a madeleine de proust for me. I wanted to pay tribute to it.",
      'This project has been made with a lot of passion and patience, and I hope you enjoy browsing through my computer!',
    ],
    docThanksTitle: 'Thanks',
    docThanksItems: [
      'This project was carried out with the help of Dockurr windows xp, which enabled me to run a Windows XP environment on my computer very easily.',
      "Spotify's API enabled me to retrieve my playlist information, display it on my site and add an integrated player.",
      'I was able to recover the Windows XP images and integrate them into my project thanks to the internet archive website. Many thanks to them.',
      'My cat partly helped by stepping on my keyboard, but mostly she was a moral support.',
    ],
    docLegalSections: [
      {
        heading: 'Site editing',
        body: 'This site, accessible at the URL https://pauljaguin.com (the « Site »), is edited by Paul Jaguin, residing at 202 Boulevard de Charonne, 75020 PARIS, of French nationality (France), born on 09/23/1999.',
      },
      {
        heading: 'Hosting',
        body: 'The Site is hosted by Infomaniak Network SA, which can be contacted at https://www.infomaniak.com/en/help.',
      },
      {
        heading: 'Contact',
        body: 'For any questions regarding the Site, you can leave a message at jaguinpaul@gmail.com.',
      },
    ],
    picPrev: 'Previous picture',
    picNext: 'Next picture',
    picRotLeft: 'Rotate left',
    picRotRight: 'Rotate right',
    picSlideshow: 'Slideshow',
    picStopSlideshow: 'Stop',
    calToday: 'Today',
    calPrev: 'Prev',
    calNext: 'Next',
    calWeekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    calWorkEvent: '42 Paris / Dev Work',
    calWorkLocation: '96 Bd Bessières, 75017 Paris',
    calSprintEvent: 'Portfolio XP Sprint',
    calSprintLocation: 'Paris, Remote',
    servicePrice: 'Price',
    serviceDuration: 'Duration',
    serviceFeatures: 'Features',
    serviceInterested: 'Interested in this service?',
    serviceContactMsg: 'Feel free to contact me to discuss your project and get a personalized quote.',
    serviceContactBtn: 'Contact Form',
    notepadPlaceholder: '',
    notepadSaved: 'Saved locally',
    notepadClear: 'Clear',
    notepadDownload: 'Save .txt',
    notepadStats: 'chars',
    minesLeft: 'Mines',
    minesTime: 'Time',
    minesWon: 'You cleared the field!',
    minesLost: 'Boom! Click the face to retry.',
    minesHint: 'Left-click to reveal · Right-click to flag',
    termWelcome:
      'Microsoft Windows XP [Version 5.1.2600]\n(C) Copyright 1985-2001 Microsoft Corp.\nType "help" to see available commands.',
    termHint: 'Try: help, dir, systeminfo, ipconfig, Get-Disk, clear, sudo rm -rf /',
    doomModeDos: 'DOSBox (DOOM.EXE)',
    doomModeQuick: 'Instant 3D E1M1',
    doomControls: 'WASD / Arrows: Move · Space / Click: Fire · R: Reset',
    doomLaunchDos: 'Launch DOSBox DOOM',
    doomScore: 'KILLS',
    doomHealth: 'HEALTH',
    doomAmmo: 'AMMO',
    doomRestart: 'Restart E1M1',
    clippyGreeting: 'Hi there!',
    clippyMessage:
      "It looks like you're enjoying this portfolio! Would you like to support the project?",
    clippyStar: 'Star on GitHub',
    clippyCoffee: 'Buy me a coffee',
    clippyDontShow: "Don't show this again",
    clippyClose: 'Close',
    sidebarSocials: 'Social Links',
    sidebarSystem: 'System Tasks',
    sidebarDetails: 'Details',
    sidebarGithub: 'My Github',
    sidebarLinkedin: 'My LinkedIn',
    sidebarCoffee: 'Buy me a coffee',
    sidebarOpenProjects: 'My Projects',
    sidebarOpenCv: 'My CV',
    sidebarOpenContact: 'Contact me',
    sidebarBackDesk: 'Exit to 3D Desk',
  },
  vi: {
    localeName: 'Tiếng Việt',
    otherLocaleName: 'English',
    loginToBegin: 'Để bắt đầu hành trình, hãy nhấn vào tên người dùng của tôi.',
    loginExplainer:
      'Sau khi đăng nhập, bạn có thể duyệt qua các thư mục trên máy tính của tôi. Hãy vào màn hình nền và nhấn vào thư mục Dự án để xem toàn bộ sản phẩm.',
    loginSubtitle: 'Lập trình viên Web · Nhấn để đăng nhập',
    turnOffComputer: 'Tắt máy tính',
    shuttingDown: 'Windows đang tắt máy...',
    logOff: 'Đăng xuất',
    startBtn: 'Bắt đầu',
    back: 'Quay lại',
    forward: 'Tiến tới',
    search: 'Tìm kiếm',
    files: 'Tệp',
    folders: 'Thư mục',
    address: 'Địa chỉ',
    go: 'Đi',
    language: 'Ngôn ngữ',
    volumeControl: 'Điều chỉnh',
    volume: 'Âm lượng',
    fullscreen: 'Toàn màn hình',
    exitFullscreen: 'Thoát toàn màn hình',
    fullscreenTitle: 'Chế độ toàn màn hình đã sẵn sàng!',
    fullscreenLine1: 'Để có trải nghiệm chân thực hơn,',
    fullscreenLine2: 'Hãy nhấn vào biểu tượng màn hình bên dưới',
    websites: 'Trang web',
    servers: 'Máy chủ',
    context: 'Bối cảnh',
    objectives: 'Mục tiêu',
    tasksDone: 'Các hạng mục đã thực hiện',
    techInfo: 'Thông tin kỹ thuật',
    componentsDot: 'Linh kiện :',
    components: 'Linh kiện',
    models: 'Mẫu sản phẩm',
    model: 'Mẫu',
    links: 'Liên kết',
    link: 'Liên kết',
    hddDots: 'Ổ cứng HDD :',
    disks: 'Ổ đĩa',
    quantity: 'Số lượng',
    viewModel: 'Xem sản phẩm',
    design: 'Thiết kế',
    cdmTitle: 'Mô hình khái niệm (CDM)',
    pdmTitle: 'Mô hình vật lý (PDM)',
    visitWebsite: 'Truy cập website',
    visitRepo: 'Xem kho mã nguồn',
    videoNotSupported: 'Trình duyệt của bạn không hỗ trợ phát video.',
    education: 'Học vấn',
    proExperience: 'Kinh nghiệm làm việc',
    downloadCv: 'Tải xuống CV',
    yearsOld: '27 tuổi',
    webDev: 'Lập trình viên Web',
    contactSend: 'Gửi',
    contactCut: 'Cắt',
    contactCopy: 'Chép',
    contactPaste: 'Dán',
    contactUndo: 'Hoàn tác',
    contactCheck: 'Kiểm tra',
    contactSpelling: 'Chính tả',
    contactAttach: 'Đính kèm',
    contactPriority: 'Ưu tiên',
    contactSign: 'Ký tên',
    contactTo: 'Đến :',
    contactFrom: 'Từ :',
    contactSubject: 'Tiêu đề :',
    contactPlaceholder: 'Nhập nội dung tại đây...',
    contactDesc:
      'Nếu bạn muốn trao đổi về một dự án hoặc chỉ đơn giản là trò chuyện, hãy để lại lời nhắn và tôi sẽ phản hồi sớm nhất có thể!',
    contactSuccess: 'Gửi tin nhắn thành công',
    contactErrEmpty: 'Vui lòng điền đầy đủ thông tin trước khi gửi tin nhắn',
    contactErrEmail: 'Vui lòng nhập một địa chỉ email hợp lệ',
    musicTitle: 'Bài hát',
    musicArtist: 'Nghệ sĩ',
    musicAlbum: 'Album',
    musicDuration: 'Thời lượng',
    musicDesc: 'Danh sách phát được tạo riêng cho portfolio của tôi, gồm các ca khúc yêu thích.',
    musicNowPlaying: 'Đang phát',
    musicPaused: 'Tạm dừng',
    docAboutTitle: 'Giới thiệu',
    docLegalTitle: 'Thông tin pháp lý',
    docTextType: 'Tài liệu văn bản',
    docAboutParagraphs: [
      'Dự án này ra đời từ mong muốn tạo ra một trang portfolio vừa thú vị vừa độc đáo.',
      'Ý tưởng là tái hiện giao diện máy tính Windows XP để khách truy cập có thể tự do duyệt các thư mục và tệp tin ngay trong phiên làm việc.',
      'Tôi muốn giới thiệu các dự án theo một góc nhìn khác biệt, nơi người dùng có thể tự do khám phá thay vì chỉ xem một tấm danh thiếp tĩnh trên web.',
      'Giao diện được thiết kế sát nhất có thể với máy tính Windows XP thực thụ gồm màn hình nền, thư mục và tệp tin.',
      'Windows XP là hệ điều hành đầu tiên tôi từng sử dụng và thiết kế của nó mang lại rất nhiều kỷ niệm đáng nhớ.',
      'Dự án được thực hiện với rất nhiều tâm huyết và kiên nhẫn, chúc bạn có những phút giây khám phá thú vị!',
    ],
    docThanksTitle: 'Lời cảm ơn',
    docThanksItems: [
      'Dự án được hỗ trợ bởi Dockurr Windows XP giúp tôi dễ dàng chạy môi trường Windows XP ngay trên máy để tham chiếu.',
      'Spotify API giúp lấy thông tin danh sách phát và hiển thị trình phát nhạc tích hợp trên trang.',
      'Kho lưu trữ Internet Archive giúp tôi khôi phục các hình ảnh biểu tượng Windows XP nguyên bản.',
      'Bé mèo của tôi đã góp phần bằng cách bước lên bàn phím, nhưng quan trọng nhất vẫn là nguồn động viên tinh thần.',
    ],
    docLegalSections: [
      {
        heading: 'Biên tập trang web',
        body: 'Trang web tại địa chỉ https://pauljaguin.com được biên tập bởi Paul Jaguin, cư trú tại 202 Boulevard de Charonne, 75020 PARIS, Pháp.',
      },
      {
        heading: 'Lưu trữ',
        body: 'Trang web được lưu trữ trên hạ tầng của Infomaniak Network SA (https://www.infomaniak.com/en/help).',
      },
      {
        heading: 'Liên hệ',
        body: 'Mọi câu hỏi về trang web xin vui lòng gửi về địa chỉ email jaguinpaul@gmail.com.',
      },
    ],
    picPrev: 'Ảnh trước',
    picNext: 'Ảnh tiếp',
    picRotLeft: 'Xoay trái',
    picRotRight: 'Xoay phải',
    picSlideshow: 'Trình chiếu',
    picStopSlideshow: 'Dừng',
    calToday: 'Hôm nay',
    calPrev: 'Tháng trước',
    calNext: 'Tháng sau',
    calWeekdays: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    calWorkEvent: '42 Paris / Lập trình',
    calWorkLocation: '96 Bd Bessières, 75017 Paris',
    calSprintEvent: 'Cập nhật Portfolio XP',
    calSprintLocation: 'Paris, Làm việc từ xa',
    servicePrice: 'Chi phí dự kiến',
    serviceDuration: 'Thời gian thực hiện',
    serviceFeatures: 'Tính năng & hạng mục',
    serviceInterested: 'Bạn quan tâm đến dịch vụ này?',
    serviceContactMsg: 'Hãy liên hệ với tôi để trao đổi chi tiết về dự án và nhận báo giá riêng.',
    serviceContactBtn: 'Biểu mẫu liên hệ',
    notepadPlaceholder: '',
    notepadSaved: 'Đã lưu cục bộ',
    notepadClear: 'Xóa sạch',
    notepadDownload: 'Lưu .txt',
    notepadStats: 'ký tự',
    minesLeft: 'Mìn',
    minesTime: 'Thời gian',
    minesWon: 'Xuất sắc! Bạn đã phá đảo bàn mìn!',
    minesLost: 'Bùm! Nhấn mặt cười để chơi lại.',
    minesHint: 'Chuột trái: mở ô · Chuột phải: cắm cờ',
    termWelcome:
      'Microsoft Windows XP [Phiên bản 5.1.2600]\n(C) Bản quyền 1985-2001 Microsoft Corp.\nGõ "help" để xem danh sách lệnh hỗ trợ.',
    termHint: 'Thử các lệnh: help, dir, systeminfo, ipconfig, Get-Disk, clear, sudo rm -rf /',
    doomModeDos: 'DOSBox (DOOM.EXE)',
    doomModeQuick: 'Chơi nhanh 3D E1M1',
    doomControls: 'WASD / Mũi tên: Di chuyển · Space / Click: Bắn · R: Chơi lại',
    doomLaunchDos: 'Khởi chạy DOSBox DOOM',
    doomScore: 'TIÊU DIỆT',
    doomHealth: 'MÁU',
    doomAmmo: 'ĐẠN',
    doomRestart: 'Chơi lại E1M1',
    clippyGreeting: 'Xin chào!',
    clippyMessage:
      'Có vẻ bạn đang thích khám phá portfolio này! Bạn có muốn ủng hộ dự án không?',
    clippyStar: 'Gắn sao trên GitHub',
    clippyCoffee: 'Mời một ly cà phê',
    clippyDontShow: 'Không hiện lại nữa',
    clippyClose: 'Đóng',
    sidebarSocials: 'Liên kết xã hội',
    sidebarSystem: 'Tác vụ hệ thống',
    sidebarDetails: 'Chi tiết',
    sidebarGithub: 'GitHub của tôi',
    sidebarLinkedin: 'LinkedIn của tôi',
    sidebarCoffee: 'Mời ly cà phê',
    sidebarOpenProjects: 'Dự án của tôi',
    sidebarOpenCv: 'Hồ sơ CV',
    sidebarOpenContact: 'Liên hệ',
    sidebarBackDesk: 'Về bàn làm việc 3D',
  },
};
