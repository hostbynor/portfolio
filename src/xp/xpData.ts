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
    initWidth: 520,
    initHeight: 540,
    minWidth: 320,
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
    subtitle: { en: 'HostByNor Technical Services', vi: 'Dịch vụ kỹ thuật HostByNor' },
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
}

export interface XpProjectExtraLink {
  label: Record<Lang, string>;
  url: string;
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
  context: Record<Lang, string[]>;
  goals?: Record<Lang, string[]>;
  tasksSimple?: Record<Lang, string[]>;
  tasksDetailed?: Record<Lang, XpProjectTaskSection[]>;
  extraLinks?: XpProjectExtraLink[];
  repoUrl?: string;
  websiteUrl?: string;
}

export const XP_PROJECTS: XpProjectItem[] = [
  {
    id: 'hostbynor-platform',
    category: 'servers',
    name: 'HostByNor K3s',
    slug: 'hostbynor-platform',
    icon: '/img/icons/projects/homeserver-icon.webp',
    title: {
      en: 'HostByNor — Self-Hosted K3s, GitOps & Zero-Trust Identity Platform',
      vi: 'HostByNor — Nền tảng K3s, GitOps & Định danh Zero-Trust Tự vận hành',
    },
    date: { en: '2026 - Present', vi: '2026 - Hiện tại' },
    tools: [
      { name: 'K3s / ArgoCD', icon: '/img/icons/projects/tools/kubernetes.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'Cloudflare', icon: '/img/icons/projects/tools/ssh.svg' },
      { name: 'Authentik SSO', icon: '/img/icons/projects/tools/swagger.svg' },
      { name: 'PostgreSQL', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'GitHub Actions', icon: '/img/icons/projects/tools/vscode.svg' },
      { name: 'Bash / Linux', icon: '/img/icons/projects/tools/bash.svg' },
    ],
    context: {
      en: [
        'Self-hosted Kubernetes (K3s) production platform powering hostbynor.id.vn and auth.hostbynor.id.vn via ArgoCD App-of-Apps, Kustomize, and Bitnami SealedSecrets.',
        'Operates 5 live services (portfolio, KaiwaTube, boardgames, nor-auth-ui, demo) through a private GitOps monorepo (hostbynor/nor_server) and public custom SSO UI (hostbynor/nor-auth-ui).',
      ],
      vi: [
        'Nền tảng Kubernetes (K3s) tự vận hành cho hostbynor.id.vn và auth.hostbynor.id.vn, quản trị tập trung bằng ArgoCD App-of-Apps, Kustomize và Bitnami SealedSecrets.',
        'Vận hành 5 ứng dụng thực tế (portfolio, KaiwaTube, boardgames, nor-auth-ui, demo) thông qua monorepo GitOps nội bộ (hostbynor/nor_server) và giao diện SSO tùy chỉnh công khai (hostbynor/nor-auth-ui).',
      ],
    },
    goals: {
      en: [
        'Zero-downtime GitOps delivery from Git push to automated K3s deployment',
        'Zero-Trust edge exposure without opening direct router ports',
        'Centralized OIDC SSO & Back-Channel Logout across self-hosted apps',
        'Hardened pod security baselines and automated daily PostgreSQL backups',
      ],
      vi: [
        'Quy trình GitOps không gián đoạn từ lúc push code đến tự động deploy trên K3s',
        'Cổng truy cập Zero-Trust qua Cloudflare Tunnel không cần mở port router trực tiếp',
        'Đăng nhập một lần OIDC SSO và Back-Channel Logout tập trung cho các ứng dụng',
        'Siết chặt bảo mật Pod/Network và sao lưu PostgreSQL tự động hàng ngày',
      ],
    },
    tasksSimple: {
      en: [
        'Built closed-loop CI/CD: GitHub Actions builds multi-stage Docker images to GHCR (sha-<short>) and uses a GitHub App token (nor-gitops-pr) to update Kustomize tags, triggering ArgoCD selfHeal & prune sync.',
        'Deployed Cloudflare Tunnel (2 replicas) and Cloudflare Access for Zero-Trust Edge protection around Traefik Ingress and the ArgoCD admin dashboard.',
        'Operated Authentik SSO (auth.hostbynor.id.vn) with OIDC PKCE, ForwardAuth middleware, and OpenID Connect Back-Channel Logout 1.0 for KaiwaTube and boardgames.',
        'Enforced Pod Security Hardening (runAsNonRoot, readOnlyRootFilesystem, capabilities drop ALL, NetworkPolicy isolation) and remediated 14 P0/P1 security findings (Popup XSS, Open Redirect, CSP/CORS, MFA flow, PWA cache bypass).',
        'Configured daily Kubernetes CronJob PostgreSQL backups retaining the latest 7 snapshots on PVC.',
      ],
      vi: [
        'Thiết lập CI/CD khép kín: GitHub Actions build multi-stage Docker image lên GHCR (tag sha-<short>) và dùng GitHub App token (nor-gitops-pr) tự động cập nhật tag Kustomize, kích hoạt ArgoCD selfHeal & prune.',
        'Triển khai Cloudflare Tunnel (2 replicas) và Cloudflare Access làm tầng Zero-Trust Edge bảo vệ Traefik Ingress và bảng quản trị ArgoCD.',
        'Vận hành Authentik SSO (auth.hostbynor.id.vn) tích hợp OIDC PKCE, ForwardAuth và OpenID Connect Back-Channel Logout 1.0 nội bộ K3s cho KaiwaTube và boardgames.',
        'Áp dụng Pod Security Hardening (runAsNonRoot, readOnlyRootFilesystem, drop ALL, NetworkPolicy cô lập DB) và kiểm toán, khắc phục 14 lỗ hổng bảo mật P0/P1 (Popup XSS, Open Redirect, CSP/CORS, MFA flow, Workbox PWA cache bypass).',
        'Thiết lập Kubernetes CronJob tự động sao lưu PostgreSQL hàng ngày, lưu giữ 7 bản gần nhất trên PVC.',
      ],
    },
    extraLinks: [
      {
        label: { en: 'Authentik SSO Portal (auth.hostbynor.id.vn)', vi: 'Cổng Authentik SSO (auth.hostbynor.id.vn)' },
        url: 'https://auth.hostbynor.id.vn',
      },
      {
        label: { en: 'GitHub Organization (hostbynor)', vi: 'GitHub Organization (hostbynor)' },
        url: 'https://github.com/hostbynor',
      },
    ],
    repoUrl: 'https://github.com/hostbynor/nor-auth-ui',
    websiteUrl: 'https://hostbynor.id.vn',
  },
  {
    id: 'hybrid-cloud-network',
    category: 'servers',
    name: 'Hybrid Cloud Net',
    slug: 'hybrid-cloud-network',
    icon: '/img/icons/services/antenna-icon-lg.webp',
    title: {
      en: 'Enterprise Multi-Branch Hybrid Cloud Network Architecture',
      vi: 'Kiến trúc Mạng Doanh nghiệp Đa chi nhánh Hybrid Cloud',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'Cisco Networking', icon: '/img/icons/projects/tools/cpu.svg' },
      { name: 'OSPF / VLAN', icon: '/img/icons/projects/tools/web.svg' },
      { name: 'GRE / IPsec', icon: '/img/icons/projects/tools/ssh.svg' },
      { name: 'ACL / DMZ', icon: '/img/icons/projects/tools/bash.svg' },
    ],
    context: {
      en: [
        'Complete enterprise network topology built in Cisco Packet Tracer v8.2+ (Architecture v3.3), spanning Headquarters (HQ), Branch Office, ISP, and a Cloud VPC Data Center.',
        'Designed for strict internal segmentation, encrypted inter-site traffic, dynamic routing convergence, and perimeter firewall policy enforcement.',
      ],
      vi: [
        'Mô hình mạng doanh nghiệp hoàn chỉnh thiết kế trên Cisco Packet Tracer v8.2+ (Kiến trúc v3.3), kết nối Trụ sở chính (HQ), Chi nhánh, ISP và Trung tâm dữ liệu Cloud VPC.',
        'Hướng tới phân tách mạng nội bộ nghiêm ngặt, mã hóa lưu lượng liên chi nhánh, định tuyến động và kiểm soát truy cập chặt chẽ tại router biên.',
      ],
    },
    tasksSimple: {
      en: [
        'Architected HQ segmentation with 10 IEEE 802.1Q VLANs using Router-on-a-Stick, separating Server Farm, DMZ, CCTV cameras, corporate departments, and Guest Wi-Fi.',
        'Configured Dual GRE over IPsec VPN tunnels (AES-256 / SHA-256, QM_IDLE ACTIVE) securing HQ–Branch and HQ–Cloud VPC communication.',
        'Implemented Multi-Area OSPF dynamic routing alongside DHCP, DNS/File Services, and NAT Overload (PAT) for outbound internet access.',
        'Enforced an Extended ACL matrix at perimeter routers isolating internal subnets, DMZ, and Guest Wi-Fi with verified 100% network convergence.',
      ],
      vi: [
        'Thiết kế phân vùng Trụ sở chính với 10 VLAN (Router-on-a-Stick / IEEE 802.1Q), tách biệt Server Farm, DMZ, Camera CCTV, khối phòng ban và Guest Wi-Fi.',
        'Cấu hình Dual GRE over IPsec VPN (AES-256 / SHA-256, QM_IDLE ACTIVE) bảo vệ lưu lượng giữa HQ – Chi nhánh và HQ – Cloud VPC.',
        'Triển khai định tuyến động Multi-Area OSPF kết hợp DHCP, DNS/File Server và NAT Overload (PAT).',
        'Áp dụng ma trận Extended ACL tại router biên cô lập mạng nội bộ, DMZ và mạng khách, kiểm chứng hội tụ 100% trên toàn hệ thống.',
      ],
    },
    repoUrl: 'https://github.com/hostbynor/enterprise-hybrid-cloud-network',
  },
  {
    id: 'rest-vs-rabbitmq',
    category: 'servers',
    name: 'REST vs RabbitMQ',
    slug: 'rest-vs-rabbitmq',
    icon: '/img/icons/services/docker-icon-lg.webp',
    title: {
      en: 'Distributed Systems Integration Benchmark: Sync REST vs Async RabbitMQ',
      vi: 'Thực nghiệm Tích hợp Hệ thống Phân tán: Sync REST vs Async RabbitMQ',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'Docker Compose', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'RabbitMQ 3.13', icon: '/img/icons/projects/tools/postman.svg' },
      { name: 'MySQL 8.0', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'FastAPI / Pika', icon: '/img/icons/projects/tools/web.svg' },
      { name: 'Bash Suites', icon: '/img/icons/projects/tools/bash.svg' },
    ],
    context: {
      en: [
        'Quantitative distributed-systems benchmark comparing synchronous FastAPI REST integration against asynchronous RabbitMQ messaging under normal load and downstream outage fault injection.',
      ],
      vi: [
        'Dự án thực nghiệm định lượng so sánh hai mô hình tích hợp nghiệp vụ: đồng bộ qua REST API (FastAPI) và bất đồng bộ qua RabbitMQ dưới cả tải bình thường lẫn kịch bản gián đoạn dịch vụ.',
      ],
    },
    tasksSimple: {
      en: [
        'Containerized RabbitMQ 3.13-management and MySQL 8.0 via Docker Compose with healthchecks, automatic schema initialization (academic_db / finance_db), and least-privilege DB users.',
        'Implemented reliable RabbitMQ messaging with Publisher Confirms, prefetch_count=1, manual ACK, idempotency protection via UNIQUE(message_id), and Dead-Letter Queue (fee.create.dlq).',
        'Automated 9 benchmark and fault-injection suites (tests/run_t1.sh – run_t9.sh & run_all.sh) in Bash/Python exporting quantitative CSV and Markdown latency/reliability reports.',
      ],
      vi: [
        'Container hóa hoàn chỉnh RabbitMQ 3.13-management và MySQL 8.0 qua Docker Compose kèm healthcheck, tự động khởi tạo schema (academic_db / finance_db) và phân quyền user cơ sở dữ liệu tách biệt.',
        'Triển khai luồng bất đồng bộ RabbitMQ với Publisher Confirms, prefetch_count=1, manual ACK, chống xử lý trùng lặp bằng UNIQUE(message_id) và Dead-Letter Queue (fee.create.dlq).',
        'Tự động hóa 9 kịch bản kiểm thử & đo đạc (tests/run_t1.sh – run_t9.sh và run_all.sh) bằng Bash/Python, xuất báo cáo CSV/Markdown định lượng độ trễ và độ tin cậy.',
      ],
    },
    repoUrl: 'https://github.com/Nor262/RIPT1305-BTL-Nhom06-ChuDe06',
  },
  {
    id: 'equipment-management',
    category: 'websites',
    name: 'Equipment Mgmt',
    slug: 'equipment-management',
    icon: '/img/icons/services/mobile-icon-lg.webp',
    title: {
      en: 'Equipment Management System (NestJS API + Web Portal + Android App)',
      vi: 'Hệ thống Quản lý Thiết bị (NestJS API + Web Portal + Ứng dụng Android)',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'NestJS / Prisma', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'MySQL / Redis', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'Swagger', icon: '/img/icons/projects/tools/swagger.svg' },
      { name: 'React / Expo', icon: '/img/icons/projects/tools/web.svg' },
    ],
    context: {
      en: [
        'Full multi-platform equipment borrowing and inventory management system composed of a NestJS/Prisma/MySQL/Redis backend API, an Ant Design Pro Web Portal, and an Expo React Native Android APK (v1.0.0).',
      ],
      vi: [
        'Hệ thống quản lý mượn trả và kiểm kê thiết bị đa nền tảng gồm Backend API (NestJS/Prisma/MySQL/Redis), Web Portal (React/UmiJS/Ant Design Pro) và ứng dụng Android APK v1.0.0 (Expo/React Native).',
      ],
    },
    tasksSimple: {
      en: [
        'Resolved concurrent equipment booking race conditions using Pessimistic Locking (SELECT ... FOR UPDATE) inside MySQL transactions.',
        'Offloaded overdue reminder emails and Firebase Cloud Messaging (FCM) push notifications to Redis + BullMQ background queues.',
        'Integrated QR code check-in/check-out on the Android app (NativeWind v4), Cloudinary image storage, Swagger API docs, and ExcelJS report exports + ApexCharts analytics on the Web Portal.',
      ],
      vi: [
        'Giải quyết bài toán tranh chấp đặt lịch thiết bị đồng thời bằng Pessimistic Locking (SELECT ... FOR UPDATE) trong MySQL transaction.',
        'Tách các tác vụ gửi email nhắc hạn và thông báo đẩy FCM sang hàng đợi nền với Redis + BullMQ.',
        'Hỗ trợ quét mã QR check-in/check-out trên ứng dụng Android (Expo/NativeWind v4), lưu trữ ảnh Cloudinary, tài liệu Swagger và xuất báo cáo ExcelJS cùng biểu đồ ApexCharts trên Web Portal.',
      ],
    },
    extraLinks: [
      {
        label: { en: 'Web Portal Repository', vi: 'Kho mã nguồn Web Portal' },
        url: 'https://github.com/hostbynor/RIPT1307-04-2026-Nhom05-KTHP',
      },
      {
        label: { en: 'Android App Repository', vi: 'Kho mã nguồn Android App' },
        url: 'https://github.com/hostbynor/APP_Equipment_Management_System',
      },
    ],
    repoUrl: 'https://github.com/hostbynor/Backend_Equipment_Management_System',
    websiteUrl: 'https://equipmentmanagementsystem.netlify.app/',
  },
  {
    id: 'kaiwatube',
    category: 'websites',
    name: 'KaiwaTube',
    slug: 'kaiwatube',
    icon: '/img/icons/services/pwa-icon-lg.webp',
    title: {
      en: 'KaiwaTube — AI Bilingual Japanese Learning Platform (Self-Hosted on K3s)',
      vi: 'KaiwaTube — Nền tảng Học Tiếng Nhật Song ngữ AI (Self-Hosted trên K3s)',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'React 19 / TS', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'Tailwind CSS', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'SQLite', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'K3s / OIDC', icon: '/img/icons/projects/tools/kubernetes.svg' },
    ],
    context: {
      en: [
        'Bilingual Japanese learning web application via YouTube and Anime with real-time synchronized subtitles, Kanji/radical breakdowns, and grammar explanations powered by Google Gemini AI.',
      ],
      vi: [
        'Ứng dụng web học tiếng Nhật qua YouTube/Anime với phụ đề song ngữ đồng bộ thời gian thực, phân tích Kanji/bộ thủ và giải thích ngữ pháp bằng Google Gemini AI.',
      ],
    },
    tasksSimple: {
      en: [
        'Built with React 19, TypeScript, Vite, Tailwind CSS, Node HTTP middleware, and native node:sqlite storage.',
        'Packaged in Docker with persistent Kubernetes PVC volumes, automated GitHub Actions + ArgoCD GitOps deployments, and Authentik OIDC SSO authentication on the HostByNor K3s cluster.',
      ],
      vi: [
        'Phát triển với React 19, TypeScript, Vite, Tailwind CSS, Node HTTP middleware và lưu trữ SQLite (node:sqlite).',
        'Đóng gói Docker kèm lưu trữ bền vững Kubernetes PVC, tự động deploy qua GitHub Actions + ArgoCD GitOps và tích hợp đăng nhập Authentik OIDC SSO trên cụm K3s HostByNor.',
      ],
    },
    repoUrl: 'https://github.com/hostbynor/KaiwaTube',
    websiteUrl: 'https://kaiwatube.hostbynor.id.vn',
  },
  {
    id: 'momo-trustloop',
    category: 'websites',
    name: 'MoMo TrustLoop',
    slug: 'momo-trustloop',
    icon: '/img/icons/services/business-website-icon-lg.webp',
    title: {
      en: 'MoMo TrustLoop v2 — AI Fraud-Prevention Workspace (MoMo Tech Contest 2026)',
      vi: 'MoMo TrustLoop v2 — Không gian AI Phòng chống Gian lận (MoMo Tech Contest 2026)',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'Next.js / TS', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'Supabase PG', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Docker', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'Multi-LLM', icon: '/img/icons/projects/tools/web.svg' },
    ],
    context: {
      en: [
        'Multi-layered anti-scam and social-engineering transaction defense workspace built for MoMo Tech Contest 2026, deployed on Vercel (sin1 Fluid Compute) with Supabase PostgreSQL (ap-southeast-1).',
      ],
      vi: [
        'Kiến trúc phòng vệ đa tầng chống thao túng tâm lý giao dịch tham dự MoMo Tech Contest 2026, triển khai trên Vercel (sin1 Fluid Compute) kết hợp Supabase PostgreSQL (ap-southeast-1).',
      ],
    },
    tasksSimple: {
      en: [
        'Orchestrated Multi-LLM providers across FPT AI Factory, Google Gemini, and an interchangeable AWS Bedrock adapter.',
        'Added `/api/health` readiness checks, multi-device test session isolation, and reproducible Dockerfile / docker-compose.yml configurations.',
      ],
      vi: [
        'Điều phối Multi-LLM linh hoạt giữa FPT AI Factory, Google Gemini và adapter chuyển đổi sang AWS Bedrock.',
        'Tích hợp endpoint kiểm tra sức khỏe `/api/health`, cô lập phiên kiểm thử đa thiết bị và đóng gói sẵn Dockerfile & docker-compose.yml.',
      ],
    },
    repoUrl: 'https://github.com/Nor262/ShiftGen---MoMo-Tech-Contest',
    websiteUrl: 'https://momo-trustloop.vercel.app',
  },
  {
    id: 'hostbynor-ecosystem',
    category: 'websites',
    name: 'HostByNor Web',
    slug: 'hostbynor-ecosystem',
    icon: '/img/icons/services/portfolio-icon-lg.webp',
    title: {
      en: 'HostByNor Interactive Web Ecosystem (boardgames, portfolio, photobooth)',
      vi: 'Hệ sinh thái Web Tương tác HostByNor (boardgames, portfolio, photobooth)',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'React / Next.js', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'Tailwind CSS', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'Docker / Nginx', icon: '/img/icons/projects/tools/docker.svg' },
      { name: 'K3s / OIDC', icon: '/img/icons/projects/tools/kubernetes.svg' },
    ],
    context: {
      en: [
        'Suite of interactive production web apps built and operated under the HostByNor organization, showcasing real-time WebSockets, 3D WebGL/Three.js, and modern React/Next.js engineering.',
      ],
      vi: [
        'Bộ sản phẩm web tương tác thực tế do tổ chức HostByNor xây dựng và tự vận hành, kết hợp WebSocket thời gian thực, đồ họa 3D Three.js và nền tảng React/Next.js hiện đại.',
      ],
    },
    tasksSimple: {
      en: [
        'hostbynor/boardgames (boardgames.hostbynor.id.vn): TypeScript monorepo (@boardgames/protocol, game-core, server, web), multi-stage Node 22 Alpine Docker image, WebSocket real-time matchmaking, and Authentik OIDC SSO with Back-Channel Logout.',
        'hostbynor/portfolio (hostbynor.id.vn): Interactive 3D Desk + Windows XP CRT OS portfolio (React, TypeScript, Three.js), served via Nginx in Docker on the HostByNor K3s cluster.',
        'hostbynor/photobooth (photoboothbynor.vercel.app): Browser-native photo booth web application built with Next.js 15, React 19, and Tailwind CSS 4.',
      ],
      vi: [
        'hostbynor/boardgames (boardgames.hostbynor.id.vn): Monorepo TypeScript (@boardgames/protocol, game-core, server, web), Docker multi-stage (Node 22 Alpine), ghép phòng WebSocket thời gian thực, tích hợp Authentik OIDC SSO & Back-Channel Logout.',
        'hostbynor/portfolio (hostbynor.id.vn): Trang portfolio tương tác 3D + Windows XP CRT OS (React, TypeScript, Three.js), phục vụ qua Nginx trong Docker trên cụm K3s HostByNor.',
        'hostbynor/photobooth (photoboothbynor.vercel.app): Ứng dụng web chụp ảnh trực tiếp trên trình duyệt xây dựng bằng Next.js 15, React 19 và Tailwind CSS 4.',
      ],
    },
    extraLinks: [
      {
        label: { en: 'Boardgames Live', vi: 'Boardgames (Trực tiếp)' },
        url: 'https://boardgames.hostbynor.id.vn',
      },
      {
        label: { en: 'Boardgames GitHub', vi: 'Boardgames GitHub' },
        url: 'https://github.com/hostbynor/boardgames',
      },
      {
        label: { en: 'Photobooth Live', vi: 'Photobooth (Trực tiếp)' },
        url: 'https://photoboothbynor.vercel.app/',
      },
      {
        label: { en: 'Photobooth GitHub', vi: 'Photobooth GitHub' },
        url: 'https://github.com/hostbynor/photobooth',
      },
    ],
    repoUrl: 'https://github.com/hostbynor/portfolio',
    websiteUrl: 'https://hostbynor.id.vn',
  },
  {
    id: 'emoharmony',
    category: 'websites',
    name: 'EmoHarmony',
    slug: 'emoharmony',
    icon: '/img/icons/projects/projects-icon-lg.webp',
    title: {
      en: 'EmoHarmony — Student Scientific Research Project 2026 (01-SV-2026-RIPT)',
      vi: 'EmoHarmony — Đề tài NCKH Sinh viên 2026 (01-SV-2026-RIPT)',
    },
    date: { en: '2026', vi: '2026' },
    tools: [
      { name: 'FastAPI / Python', icon: '/img/icons/projects/tools/web.svg' },
      { name: 'React 19 / Vite', icon: '/img/icons/projects/tools/javascript.svg' },
      { name: 'Tailwind CSS', icon: '/img/icons/projects/tools/tailwind.svg' },
      { name: 'SQLAlchemy 3NF', icon: '/img/icons/projects/tools/mariadb.svg' },
      { name: 'Pytest (23/23)', icon: '/img/icons/projects/tools/vscode.svg' },
    ],
    context: {
      en: [
        'Lead Student Researcher for PTIT / RIPT Student Scientific Research topic 01-SV-2026-RIPT (private repository Nor262/NCKH2026).',
        'Architected from the ground up with Privacy-by-Design principles aligned with personal data protection regulations.',
      ],
      vi: [
        'Chủ trì Đề tài Nghiên cứu Khoa học Sinh viên 2026 mã số 01-SV-2026-RIPT tại Học viện PTIT / Viện RIPT (kho mã nguồn riêng tư Nor262/NCKH2026).',
        'Thiết kế toàn hệ thống theo nguyên lý Privacy-by-Design tuân thủ quy định bảo vệ dữ liệu cá nhân.',
      ],
    },
    tasksSimple: {
      en: [
        'Implemented Anonymous Token identity and RAM-only Zero-Persistence WebSocket chat rooms that automatically purge upon session close.',
        'Applied FastDTW sequence matching, Laplace Differential Privacy, and a Safety Shield crisis-screening layer.',
        'Verified core algorithms and privacy invariants with Pytest (23/23 unit tests passed).',
      ],
      vi: [
        'Xây dựng định danh vô danh (Anonymous Token) và phòng chat WebSocket Zero-Persistence chỉ tồn tại trên RAM, tự hủy ngay khi đóng phiên.',
        'Kết hợp thuật toán FastDTW, Differential Privacy (Laplace) và lớp Safety Shield sàng lọc khủng hoảng tâm lý.',
        'Kiểm chứng toàn bộ logic cốt lõi và cơ chế bảo mật dữ liệu với Pytest (23/23 unit tests đạt).',
      ],
    },
  },
];

export interface XpCvData {
  summary: string;
  education: { degree: string; institution: string; year: string; details?: string }[];
  workExperience: {
    jobTitle: string;
    company: string;
    year: string;
    responsibilities: string[];
  }[];
  skills: { group: string; items: string }[];
  certifications: string[];
  awards: string[];
}

export const XP_CV: Record<Lang, XpCvData> = {
  en: {
    summary:
      'DevOps & Platform Engineering undergraduate at PTIT (GPA 3.55/4.00) with hands-on experience operating self-hosted Kubernetes (K3s), GitOps pipelines (ArgoCD, Kustomize, GitHub Actions), and containerized Linux workloads. Proven track record in Zero-Trust edge routing (Cloudflare Tunnel, Traefik, Authentik OIDC SSO), pod security hardening, and cross-cultural collaboration (FIT Japan). Fluent in technical English (Aptis B2) and learning Japanese (JLPT N4, pursuing N2 by 2028).',
    education: [
      {
        degree: 'B.Sc. in Information Technology (UDU Program) — CPA: 3.55 / 4.00',
        institution: 'Posts and Telecommunications Institute of Technology (PTIT), Hanoi',
        year: '2024 – 2027',
        details: '100% PTIT Full Entrance Merit Scholarship (First-Year Full Tuition Waiver)',
      },
      {
        degree: 'High School Alumni',
        institution: 'Viet Tri Industrial High School, Phu Tho',
        year: 'Graduated 2024',
      },
    ],
    workExperience: [
      {
        jobTitle: 'Infrastructure & Systems Intern (Digital Technology Department)',
        company: 'Research Institute of Posts and Telecoms (RIPT) – PTIT, Hanoi',
        year: '09/2024 – Present',
        responsibilities: [
          'Administered containerized Open edX infrastructure using Tutor and Docker Compose (LMS, CMS, MySQL, MongoDB); authored automation scripts (env.sh, scheduler.py) for database backups and health logging, and integrated Keycloak SSO & dynamic RBAC.',
          'Deployed and operated multi-node Hyperledger Fabric 2.5.x and Fabric CA 1.5.x networks on Linux via Docker Compose, integrating NestJS REST APIs, IPFS decentralized storage, and Odoo.',
          'Diagnosed container networking conflicts, mutual TLS (mTLS) certificate handshake failures, and persistent volume permissions on Ubuntu servers.',
          'Built an IoT telemetry ingestion pipeline for Smart Home research (Raspberry Pi 3, Z-Wave SLUSB7000A, Home Assistant /api/states) streaming metrics into ELK Stack (Elasticsearch, Logstash, Kibana).',
        ],
      },
      {
        jobTitle: 'Systems & Deployment Contributor — GreenVision Project',
        company: 'International Collaboration (PTIT – VMO – Fukuoka Institute of Technology, Japan)',
        year: '12/2024 – 03/2025',
        responsibilities: [
          'Packaged Python computer vision services and REST APIs into standardized Docker containers for reproducible staging environments.',
          'Maintained staging uptime and coordinated API contracts and data synchronization workflows across engineering sub-teams.',
          'Collaborated 100% in English on system architecture, deployment configs, and runbooks with faculty and students at Fukuoka Institute of Technology (FIT, Japan); also contributed to ambulance routing simulation (SUMO & Python TraCI).',
        ],
      },
      {
        jobTitle: 'Vice President',
        company: 'IU Programming Club – PTIT, Hanoi',
        year: '2024 – 2025',
        responsibilities: [
          'Coordinated academic programs and led hands-on student workshops on Linux CLI, Git branching/PR workflows, and Docker containerization.',
        ],
      },
    ],
    skills: [
      {
        group: 'Containers, K8s & GitOps',
        items:
          'Kubernetes (K3s), ArgoCD (App-of-Apps, Self-Heal), Kustomize, Helm, Docker (Multi-stage builds), Docker Compose, GHCR, Pod Security Hardening (runAsNonRoot, readOnlyRootFilesystem, NetworkPolicy)',
      },
      {
        group: 'CI/CD, Scripting & Linux',
        items:
          'GitHub Actions (Buildx, GHA cache, GitHub App GitOps auto-deploy), GitLab CI/CD templates, Bash/Shell, Python, Arch Linux, Ubuntu Server, systemd/journalctl, CronJob backups',
      },
      {
        group: 'Networking, Edge & Security',
        items:
          'Cloudflare Zero Trust (Tunnel, Access), Traefik Ingress, Nginx (Reverse Proxy, CSP), Authentik OIDC SSO (PKCE, ForwardAuth, Back-Channel Logout), Keycloak, SealedSecrets, Cisco Networking (OSPF, Dual GRE/IPsec, VLAN/ROAS, ACL, DMZ), UFW/iptables, SSH',
      },
      {
        group: 'Data, Messaging & Full-Stack',
        items:
          'ELK Stack, RabbitMQ (DLQ, Publisher Confirms, Idempotency), Redis & BullMQ, PostgreSQL, MySQL 8, MongoDB, TypeScript/Node.js (NestJS), FastAPI, Spring Boot, React 19, Next.js 15, Expo / React Native',
      },
    ],
    certifications: [
      'English: Aptis B2 (Professional Working Proficiency)',
      'Japanese: JLPT N4 (enrolled in intensive N4–N2 track, target JLPT N2 by 2028)',
      'Google / Coursera (11/2026 — 21 Courses): Tools of the Trade: Linux and SQL; The Bits and Bytes of Computer Networking; Connect and Protect: Networks and Network Security; Sound the Alarm: Detection and Response; Assets, Threats, and Vulnerabilities; Foundations of Cybersecurity; Technical Support Fundamentals',
      'Qualcomm L2Pro Vietnam (12/2025): Intellectual Property & Security Fundamentals',
    ],
    awards: [
      'Lead Student Researcher — Student Scientific Research 2026 (01-SV-2026-RIPT, PTIT / RIPT)',
      'Top 10 National Finalist — KMAC 2025 National Innovation Contest',
      'Potential Award — AI Challenge 2025 (AIC 2025)',
      '2nd Prize (Provincial) — Informatics Olympiad (2023 – 2024)',
      '2nd Prize (Provincial) — Robotics Competition (2022 – 2023)',
      '2nd Prize (Provincial) — Science & Engineering Fair (2022 – 2023)',
    ],
  },
  vi: {
    summary:
      'Sinh viên năm 3 ngành CNTT (PTIT, CPA 3.55/4.00) định hướng DevOps & Platform Engineer, có kinh nghiệm thực chiến tự vận hành Kubernetes (K3s), GitOps (ArgoCD, Kustomize, GitHub Actions) và hạ tầng Linux/Docker. Đã triển khai thực tế Zero-Trust Edge (Cloudflare Tunnel, Traefik, Authentik OIDC SSO), bảo mật Pod/Network và hợp tác kỹ thuật quốc tế (FIT Nhật Bản). Sử dụng tiếng Anh chuyên ngành thành thạo (Aptis B2) và tiếng Nhật trình độ JLPT N4 (lộ trình N2 năm 2028).',
    education: [
      {
        degree: 'Cử nhân Công nghệ thông tin (Định hướng ứng dụng UDU) — CPA: 3.55 / 4.00',
        institution: 'Học viện Công nghệ Bưu chính Viễn thông (PTIT), Hà Nội',
        year: '2024 – 2027',
        details: 'Học bổng Đầu vào PTIT (Miễn 100% học phí năm thứ nhất)',
      },
      {
        degree: 'Cựu học sinh THPT',
        institution: 'THPT Công nghiệp Việt Trì, Phú Thọ',
        year: 'Tốt nghiệp 2024',
      },
    ],
    workExperience: [
      {
        jobTitle: 'Thực tập sinh Hạ tầng & Hệ thống (Phòng Công nghệ số)',
        company: 'Viện Khoa học Kỹ thuật Bưu điện (RIPT) – PTIT, Hà Nội',
        year: '09/2024 – Hiện tại',
        responsibilities: [
          'Quản trị hạ tầng Open edX container hóa bằng Tutor và Docker Compose (LMS, CMS, MySQL, MongoDB); viết script tự động hóa (env.sh, scheduler.py) phục vụ sao lưu và ghi log, tích hợp Keycloak SSO & phân quyền động RBAC.',
          'Triển khai và vận hành mạng blockchain phân tán Hyperledger Fabric 2.5.x & Fabric CA 1.5.x trên Linux bằng Docker Compose, kết nối dịch vụ NestJS API, lưu trữ IPFS và Odoo.',
          'Chẩn đoán và xử lý sự cố container networking, lỗi bắt tay chứng chỉ mutual TLS (mTLS) và phân quyền persistent volume trên Ubuntu Server.',
          'Xây dựng đường ống thu thập dữ liệu viễn trắc Smart Home (Raspberry Pi 3, Z-Wave SLUSB7000A, Home Assistant /api/states) đưa vào ELK Stack (Elasticsearch, Logstash, Kibana).',
        ],
      },
      {
        jobTitle: 'Thành viên Hạ tầng & Triển khai Hệ thống — Dự án GreenVision',
        company: 'Hợp tác Quốc tế (PTIT – VMO – Viện Công nghệ Fukuoka, Nhật Bản)',
        year: '12/2024 – 03/2025',
        responsibilities: [
          'Đóng gói dịch vụ thị giác máy tính Python và REST API thành Docker container chuẩn hóa, đảm bảo tính tái lập trên môi trường staging.',
          'Duy trì tính sẵn sàng của môi trường kiểm thử và phối hợp thống nhất API contract, luồng đồng bộ dữ liệu giữa các nhóm kỹ thuật.',
          'Trao đổi trực tiếp 100% bằng tiếng Anh về kiến trúc hệ thống, cấu hình triển khai và tài liệu vận hành với giảng viên, sinh viên Viện Công nghệ Fukuoka (FIT, Nhật Bản); tham gia phối hợp mô phỏng tối ưu lộ trình xe cứu thương (SUMO & Python TraCI).',
        ],
      },
      {
        jobTitle: 'Phó Chủ nhiệm',
        company: 'Câu lạc bộ Lập trình IU – PTIT, Hà Nội',
        year: '2024 – 2025',
        responsibilities: [
          'Điều phối hoạt động học thuật và trực tiếp hướng dẫn các buổi workshop thực hành Linux CLI, quy trình nhánh Git/PR và đóng gói ứng dụng với Docker cho sinh viên.',
        ],
      },
    ],
    skills: [
      {
        group: 'Container, K8s & GitOps',
        items:
          'Kubernetes (K3s), ArgoCD (App-of-Apps, Self-Heal), Kustomize, Helm, Docker (Multi-stage build), Docker Compose, GHCR, Pod Security Hardening (runAsNonRoot, readOnlyRootFilesystem, NetworkPolicy)',
      },
      {
        group: 'CI/CD, Scripting & Linux',
        items:
          'GitHub Actions (Buildx, GHA cache, GitHub App GitOps auto-deploy), GitLab CI/CD templates, Bash/Shell, Python, Arch Linux, Ubuntu Server, systemd/journalctl, CronJob backups',
      },
      {
        group: 'Mạng, Edge & Bảo mật',
        items:
          'Cloudflare Zero Trust (Tunnel, Access), Traefik Ingress, Nginx (Reverse Proxy, CSP), Authentik OIDC SSO (PKCE, ForwardAuth, Back-Channel Logout), Keycloak, SealedSecrets, Cisco Networking (OSPF, Dual GRE/IPsec, VLAN/ROAS, ACL, DMZ), UFW/iptables, SSH',
      },
      {
        group: 'Dữ liệu, Queue & Full-Stack',
        items:
          'ELK Stack, RabbitMQ (DLQ, Publisher Confirms, Idempotency), Redis & BullMQ, PostgreSQL, MySQL 8, MongoDB, TypeScript/Node.js (NestJS), FastAPI, Spring Boot, React 19, Next.js 15, Expo / React Native',
      },
    ],
    certifications: [
      'Tiếng Anh: Aptis B2 (Giao tiếp và làm việc kỹ thuật thành thạo)',
      'Tiếng Nhật: Trình độ JLPT N4 (đang theo học khóa chuyên sâu N4–N2, mục tiêu JLPT N2 năm 2028)',
      'Google / Coursera (11/2026 — 21 khóa học): Tools of the Trade: Linux and SQL; The Bits and Bytes of Computer Networking; Connect and Protect: Networks and Network Security; Sound the Alarm: Detection and Response; Assets, Threats, and Vulnerabilities; Foundations of Cybersecurity; Technical Support Fundamentals',
      'Qualcomm L2Pro Vietnam (12/2025): Sở hữu trí tuệ & An toàn thông tin cơ bản',
    ],
    awards: [
      'Chủ trì Đề tài Nghiên cứu Khoa học Sinh viên 2026 (01-SV-2026-RIPT — PTIT / Viện RIPT)',
      'Top 10 Toàn quốc — Cuộc thi Đổi mới Sáng tạo Toàn quốc KMAC 2025',
      'Giải Tiềm năng — Cuộc thi AI Challenge 2025 (AIC 2025)',
      'Giải Nhì cấp Tỉnh — Kỳ thi Chọn Học sinh Giỏi môn Tin học (2023 – 2024)',
      'Giải Nhì cấp Tỉnh — Cuộc thi Robotics cấp Tỉnh (2022 – 2023)',
      'Giải Nhì cấp Tỉnh — Cuộc thi Nghiên cứu Khoa học Kỹ thuật cấp Tỉnh (2022 – 2023)',
    ],
  },
};

export interface XpServiceItem {
  id: string;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  icon: string;
  price: Record<Lang, string>;
  duration: Record<Lang, string>;
  features: Record<Lang, string[]>;
  proof?: string[];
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
          en: 'Custom interactive portfolio website to showcase your projects, skills, and engineering profile.',
          vi: 'Website portfolio thiết kế riêng để giới thiệu dự án, kỹ năng và hồ sơ kỹ thuật của bạn.',
        },
        icon: '/img/icons/services/portfolio-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '2-4 weeks', vi: '2-4 tuần' },
        features: {
          en: [
            'Custom responsive portfolio built with React, Next.js, TypeScript, and Tailwind CSS',
            'Clear presentation of your work, architecture notes, and technical achievements',
            'Optimized performance and smooth browsing across mobile, tablet, and desktop',
            'Direct contact integration and downloadable bilingual CV support',
            'SEO metadata setup and clean Open Graph previews',
            'Strict security headers (CSP, HTTPS) and self-hosted or cloud deployment',
            'Guidance on updating content and maintaining your repository after handover',
          ],
          vi: [
            'Thiết kế website portfolio riêng với React, Next.js, TypeScript và Tailwind CSS',
            'Trình bày rõ ràng các dự án, kiến trúc hệ thống và thành tựu nổi bật',
            'Tối ưu hiệu năng, hiển thị mượt mà trên điện thoại, máy tính bảng và máy tính',
            'Tích hợp liên hệ trực tiếp và hỗ trợ tải CV song ngữ tiện lợi',
            'Thiết lập SEO cơ bản và thẻ chia sẻ Open Graph chuẩn chỉnh',
            'Cấu hình bảo mật (CSP, HTTPS) và triển khai lên server hoặc cloud',
            'Hướng dẫn tự cập nhật nội dung và bảo trì mã nguồn sau bàn giao',
          ],
        },
      },
      {
        id: 'business',
        name: { en: 'Business Website', vi: 'Website Doanh nghiệp' },
        description: {
          en: 'Professional website and web portal tailored for your business operations.',
          vi: 'Website giới thiệu và cổng thông tin chuyên nghiệp dành cho doanh nghiệp.',
        },
        icon: '/img/icons/services/business-website-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '2-6 weeks', vi: '2-6 tuần' },
        features: {
          en: [
            'Custom web application or portal built with React 19 / Next.js 15 & NestJS / FastAPI',
            'Clear presentation of your services, company profile, and contact channels',
            'Role-based admin dashboard backed by PostgreSQL or MySQL',
            'Fast-loading pages and mobile-friendly responsive layout',
            'Technical SEO setup to improve search visibility',
            'OIDC Single Sign-On (Authentik / Keycloak) and security best practices',
            'Documentation and complete handover for your team',
          ],
          vi: [
            'Website hoặc cổng quản trị thiết kế riêng bằng React 19 / Next.js 15 & NestJS / FastAPI',
            'Giới thiệu rõ ràng dịch vụ, hồ sơ năng lực và kênh liên hệ doanh nghiệp',
            'Bảng điều khiển quản trị phân quyền kết nối PostgreSQL hoặc MySQL',
            'Tốc độ tải trang nhanh, giao diện tương thích hoàn toàn với di động',
            'Thiết lập SEO kỹ thuật giúp cải thiện khả năng hiển thị trên tìm kiếm',
            'Tích hợp xác thực tập trung OIDC SSO (Authentik / Keycloak) và chuẩn bảo mật cao',
            'Tài liệu kỹ thuật và bàn giao vận hành đầy đủ',
          ],
        },
      },
      {
        id: 'ecommerce',
        name: { en: 'E-commerce Website', vi: 'Website Thương mại điện tử' },
        description: {
          en: 'Full-featured online store with reliable inventory, order, and payment workflows.',
          vi: 'Cửa hàng trực tuyến đầy đủ tính năng quản lý sản phẩm, đơn hàng và thanh toán.',
        },
        icon: '/img/icons/services/ecommerce-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '6-12 weeks', vi: '6-12 tuần' },
        features: {
          en: [
            'Custom online storefront and inventory management portal',
            'Transactional backend with concurrency-safe stock and order handling',
            'Payment gateway integration and automated order notifications via Redis/BullMQ',
            'Mobile-friendly shopping experience with fast page transitions',
            'Search engine optimization for product pages',
            'Security hardening (HTTPS, input validation, role-based admin access)',
            'Handover documentation and operational training',
          ],
          vi: [
            'Cửa hàng trực tuyến thiết kế riêng kèm trang quản lý kho hàng',
            'Backend xử lý giao dịch an toàn, chống xung đột tồn kho khi đặt hàng đồng thời',
            'Tích hợp cổng thanh toán và thông báo đơn hàng tự động qua Redis/BullMQ',
            'Trải nghiệm mua sắm mượt mà, tối ưu hiển thị trên mọi thiết bị',
            'Tối ưu SEO cho trang danh mục và chi tiết sản phẩm',
            'Gia cố bảo mật toàn diện (HTTPS, kiểm soát đầu vào, phân quyền quản trị)',
            'Bàn giao tài liệu hướng dẫn vận hành hệ thống độc lập',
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
          en: 'Cross-platform web app installable on desktop and mobile with offline support.',
          vi: 'Ứng dụng web đa nền tảng có thể cài đặt lên thiết bị và hỗ trợ hoạt động ngoại tuyến.',
        },
        icon: '/img/icons/services/pwa-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '4-8 weeks', vi: '4-8 tuần' },
        features: {
          en: [
            'Modern PWA compliant with Web App Manifest and Service Worker standards',
            'Installable directly on Android, iOS, and desktop browsers',
            'Offline caching and resilient sync when network reconnects',
            'Responsive UI optimized for mobile, tablet, and desktop viewports',
            'REST / WebSocket API integration with NestJS or FastAPI backends',
            'Secure HTTPS setup and SEO-indexable architecture',
            'Documentation and handover',
          ],
          vi: [
            'Tuân thủ chuẩn PWA hiện đại với Web App Manifest và Service Worker',
            'Cho phép cài đặt trực tiếp lên điện thoại Android, iOS và máy tính',
            'Hỗ trợ bộ nhớ đệm ngoại tuyến và đồng bộ lại khi có mạng',
            'Giao diện responsive tối ưu cho mọi kích thước màn hình',
            'Kết nối API REST / WebSocket ổn định với backend NestJS hoặc FastAPI',
            'Cấu hình HTTPS an toàn và thân thiện với công cụ tìm kiếm',
            'Tài liệu kỹ thuật và bàn giao đầy đủ',
          ],
        },
      },
      {
        id: 'mobile-app',
        name: { en: 'Mobile Application', vi: 'Ứng dụng Di động' },
        description: {
          en: 'Cross-platform Android/iOS application built with Expo & React Native.',
          vi: 'Ứng dụng di động đa nền tảng Android/iOS phát triển bằng Expo & React Native.',
        },
        icon: '/img/icons/services/mobile-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '8-16 weeks', vi: '8-16 tuần' },
        features: {
          en: [
            'Cross-platform Android & iOS app using Expo, React Native, and NativeWind',
            'Transactional NestJS + Prisma + MySQL/PostgreSQL backend integration',
            'QR code scanning, FCM push notifications, and Redis/BullMQ background jobs',
            'OIDC / JWT authentication and secure token storage',
            'Local storage and offline-first workflow support',
            'Automated Android APK / EAS build pipeline and release support',
            'Technical documentation and source handover',
          ],
          vi: [
            'Phát triển ứng dụng Android & iOS với Expo, React Native và NativeWind',
            'Kết nối backend NestJS + Prisma + MySQL/PostgreSQL xử lý dữ liệu tin cậy',
            'Hỗ trợ quét mã QR, thông báo đẩy FCM và hàng đợi tác vụ nền Redis/BullMQ',
            'Xác thực OIDC / JWT và lưu trữ phiên đăng nhập an toàn',
            'Lưu trữ cục bộ và hỗ trợ thao tác khi mất kết nối mạng',
            'Thiết lập pipeline đóng gói Android APK / EAS tự động',
            'Tài liệu kỹ thuật và chuyển giao mã nguồn hoàn chỉnh',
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
          en: 'Automated build, test, and GitOps deployment pipelines with GitHub Actions & ArgoCD.',
          vi: 'Tự động hóa quy trình build, kiểm thử và triển khai GitOps với GitHub Actions & ArgoCD.',
        },
        icon: '/img/icons/services/pipeline-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '1-2 weeks', vi: '1-2 tuần' },
        features: {
          en: [
            'Custom CI/CD workflows with GitHub Actions, Docker Buildx, and GHCR',
            'GitOps continuous delivery using ArgoCD Self-Heal & Kustomize manifests',
            'Encrypted Git secrets management with Bitnami SealedSecrets (kubeseal)',
            'Protected main-branch PR gates with required status checks',
            'Fast builds using GHA layer caching and parallel test jobs',
            'Safe rollback workflow via Git commit revert or image tag pinning',
            'Clear runbook documentation and handover',
          ],
          vi: [
            'Thiết kế pipeline CI/CD với GitHub Actions, Docker Buildx và GHCR',
            'Triển khai liên tục theo mô hình GitOps bằng ArgoCD Self-Heal & Kustomize',
            'Quản lý secrets mã hóa trực tiếp trên Git bằng Bitnami SealedSecrets (kubeseal)',
            'Khóa bảo vệ nhánh main qua Pull Request và status check bắt buộc',
            'Tối ưu tốc độ build bằng GHA cache và chạy kiểm thử song song',
            'Chiến lược rollback an toàn thông qua Git commit hoặc ghim tag image',
            'Tài liệu vận hành rõ ràng và bàn giao quy trình',
          ],
        },
      },
      {
        id: 'server-config',
        name: { en: 'Server Configuration', vi: 'Cấu hình Máy chủ' },
        description: {
          en: 'Linux server hardening, K3s cluster setup, reverse proxy, and Zero-Trust edge routing.',
          vi: 'Cài đặt, gia cố bảo mật máy chủ Linux, cụm K3s, reverse proxy và định tuyến Zero-Trust.',
        },
        icon: '/img/icons/cmd-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '3-7 days', vi: '3-7 ngày' },
        features: {
          en: [
            'Linux server installation and hardening (Arch Linux, Ubuntu, Debian, SSH keys, UFW)',
            'Kubernetes (K3s) single/multi-node setup with Pod Security Standards',
            'Reverse proxy configuration with Traefik or Nginx and HTTPS/TLS',
            'Cloudflare Zero Trust Tunnel & Cloudflare Access (zero exposed router ports)',
            'Database setup (PostgreSQL, MySQL, Redis) with automated CronJob backups',
            'OIDC SSO integration (Authentik / Keycloak) and ForwardAuth',
            'Operational runbook and handover instructions',
          ],
          vi: [
            'Cài đặt và gia cố bảo mật Linux (Arch Linux, Ubuntu, Debian, SSH key, UFW)',
            'Triển khai cụm Kubernetes (K3s) tuân thủ Pod Security Standards',
            'Cấu hình reverse proxy Traefik hoặc Nginx kèm chứng chỉ HTTPS/TLS',
            'Định tuyến Cloudflare Zero Trust Tunnel & Access (không mở port trực tiếp)',
            'Cài đặt cơ sở dữ liệu (PostgreSQL, MySQL, Redis) và CronJob sao lưu tự động',
            'Tích hợp xác thực tập trung OIDC SSO (Authentik / Keycloak) và ForwardAuth',
            'Tài liệu kỹ thuật và hướng dẫn vận hành chi tiết',
          ],
        },
      },
      {
        id: 'docker',
        name: { en: 'Docker & Containerization', vi: 'Docker & Container hóa' },
        description: {
          en: 'Containerize applications with multi-stage Dockerfiles and production Compose stacks.',
          vi: 'Đóng gói ứng dụng bằng Dockerfile đa tầng và Docker Compose chuẩn production.',
        },
        icon: '/img/icons/services/docker-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '1-2 weeks', vi: '1-2 tuần' },
        features: {
          en: [
            'Custom multi-stage Dockerfiles for minimal, non-root, secure container images',
            'Docker Compose orchestration for local development and production stacks',
            'Healthchecks, resource limits, and restart policies configured cleanly',
            'Container networking isolation and persistent volume management',
            'Environment variable & secrets separation without baking keys into images',
            'Registry publishing setup (GHCR / Docker Hub)',
            'Documentation and usage instructions',
          ],
          vi: [
            'Viết Dockerfile đa tầng tối ưu dung lượng, chạy non-root an toàn',
            'Thiết lập Docker Compose đồng bộ cho môi trường dev và production',
            'Cấu hình healthcheck, giới hạn tài nguyên và chính sách tự khởi động lại',
            'Cô lập mạng container và quản lý lưu trữ persistent volume',
            'Tách biệt biến môi trường và secrets, không đóng gói khóa mật vào image',
            'Thiết lập đẩy image tự động lên GHCR hoặc Docker Hub',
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
          en: 'Reliable self-hosted K3s hosting behind Cloudflare Zero Trust with automated backups.',
          vi: 'Lưu trữ ổn định trên hạ tầng K3s qua Cloudflare Zero Trust kèm sao lưu tự động.',
        },
        icon: '/img/icons/services/antenna-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: 'per month', vi: 'mỗi tháng' },
        features: {
          en: [
            'Reliable container hosting on self-managed K3s infrastructure',
            'Cloudflare CDN, DNS, HTTPS/TLS, and DDoS protection included',
            'Isolated namespaces, network policies, and security headers',
            'Automated daily database and volume backups with retention',
            'Uptime monitoring and alert notifications',
            'Direct technical support when traffic or storage needs scale',
          ],
          vi: [
            'Lưu trữ container ổn định trên cụm K3s tự chủ vận hành',
            'Tích hợp Cloudflare CDN, DNS, HTTPS/TLS và bảo vệ chống DDoS',
            'Cô lập namespace, network policy và thiết lập HTTP security headers',
            'Sao lưu dữ liệu tự động hàng ngày với chính sách lưu giữ an toàn',
            'Giám sát uptime và cảnh báo sự cố kịp thời',
            'Hỗ trợ kỹ thuật trực tiếp khi cần mở rộng tài nguyên',
          ],
        },
      },
      {
        id: 'maintenance',
        name: { en: 'Website Maintenance', vi: 'Bảo trì Website' },
        description: {
          en: 'Keep your applications, containers, and dependencies patched, fast, and secure.',
          vi: 'Duy trì website, container và thư viện luôn được cập nhật, nhanh và an toàn.',
        },
        icon: '/img/icons/services/website-maintenance-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: 'per month', vi: 'mỗi tháng' },
        features: {
          en: [
            'Regular dependency, base-image, and security patch updates',
            'Vulnerability checks and configuration hardening reviews',
            'Performance tuning and bundle / query optimization',
            'Backup verification and disaster-recovery drills',
            'Priority troubleshooting for production incidents',
            'Monthly status summary of updates and uptime',
          ],
          vi: [
            'Cập nhật định kỳ thư viện, base image và các bản vá bảo mật',
            'Rà soát lỗ hổng và kiểm tra lại cấu hình an toàn hệ thống',
            'Tối ưu hiệu năng phản hồi trang và truy vấn cơ sở dữ liệu',
            'Kiểm tra tính toàn vẹn của bản sao lưu định kỳ',
            'Ưu tiên xử lý nhanh khi phát sinh sự cố trên production',
            'Báo cáo tình trạng vận hành và cập nhật định kỳ hàng tháng',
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
          en: 'Automate repetitive operational, reporting, and deployment workflows.',
          vi: 'Tự động hóa các tác vụ vận hành, xuất báo cáo và luồng công việc lặp lại.',
        },
        icon: '/img/icons/services/automation-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '1-3 weeks', vi: '1-3 tuần' },
        features: {
          en: [
            'Custom workflow automation using Python, Node.js/TypeScript, and Bash',
            'Background job queues (Redis + BullMQ) and scheduled CronJobs',
            'Automated Excel/PDF report generation and email/webhook notifications',
            'Integration with GitHub APIs, databases, and internal services',
            'Error handling, retries, and structured logging',
            'Clear documentation and handover included',
          ],
          vi: [
            'Tự động hóa quy trình bằng Python, Node.js/TypeScript và Bash',
            'Xây dựng hàng đợi tác vụ nền (Redis + BullMQ) và lịch chạy CronJob',
            'Tự động xuất báo cáo Excel/PDF và gửi thông báo qua email/webhook',
            'Tích hợp mượt mà với GitHub API, cơ sở dữ liệu và dịch vụ nội bộ',
            'Xử lý lỗi, cơ chế retry và ghi log có cấu trúc rõ ràng',
            'Bao gồm tài liệu hướng dẫn và bàn giao đầy đủ',
          ],
        },
      },
      {
        id: 'scripts',
        name: { en: 'Custom Scripts', vi: 'Script Tùy chỉnh' },
        description: {
          en: 'Tailored CLI tools, benchmark harnesses, and system scripts for specific needs.',
          vi: 'Công cụ CLI, kịch bản benchmark và script hệ thống viết riêng theo nhu cầu.',
        },
        icon: '/img/icons/services/script-icon-lg.webp',
        price: { en: 'Custom quote', vi: 'Liên hệ báo giá' },
        duration: { en: '3-10 days', vi: '3-10 ngày' },
        features: {
          en: [
            'Tailored Bash, Python, or TypeScript CLI scripts for your exact use case',
            'Load-testing, benchmarking, and automated verification harnesses',
            'Clean, modular, and well-documented code',
            'Cross-environment compatibility for Linux servers and CI runners',
            'Delivered with usage examples and maintenance notes',
          ],
          vi: [
            'Viết script Bash, Python hoặc TypeScript CLI đúng theo bài toán thực tế',
            'Kịch bản kiểm thử tải, đo benchmark và xác minh hệ thống tự động',
            'Mã nguồn sạch sẽ, chia module rõ ràng và dễ bảo trì',
            'Chạy ổn định trên máy chủ Linux và môi trường CI runner',
            'Bàn giao kèm ví dụ chạy mẫu và hướng dẫn sử dụng',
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
    extraLinksTitle: string;
    visitWebsite: string;
    visitRepo: string;
    education: string;
    proExperience: string;
    cvSummary: string;
    cvSkills: string;
    cvCertifications: string;
    cvAwards: string;
    downloadCv: string;
    yearsOld: string;
    webDev: string;
    contactSend: string;
    contactCut: string;
    contactCopy: string;
    contactPaste: string;
    contactUndo: string;
    contactSign: string;
    contactTo: string;
    contactFrom: string;
    contactSubject: string;
    contactPlaceholder: string;
    contactDesc: string;
    contactOpenedMail: string;
    contactCopyEmail: string;
    contactCopied: string;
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
    clippyDontShow: string;
    clippyClose: string;
    sidebarSocials: string;
    sidebarSystem: string;
    sidebarDetails: string;
    sidebarGithub: string;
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
      'After logging in, you can browse through the folders on my computer. Open My Projects, My CV, or HostByNor Services from the desktop.',
    loginSubtitle: 'DevOps & Platform Engineer · Click to log in',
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
    websites: 'Full-Stack Web, Mobile & AI',
    servers: 'DevOps, K3s & Networking',
    context: 'Overview',
    objectives: 'Key Objectives',
    tasksDone: 'Technical Highlights',
    extraLinksTitle: 'Related Links',
    visitWebsite: 'Visit live site',
    visitRepo: 'View on GitHub',
    education: 'Education',
    proExperience: 'Experience & Communities',
    cvSummary: 'Professional Summary',
    cvSkills: 'Technical Skills',
    cvCertifications: 'Certifications & Languages',
    cvAwards: 'Honors & Awards',
    downloadCv: 'Download CV (EN PDF)',
    yearsOld: '20 years old · Hanoi, Vietnam',
    webDev: 'DevOps & Platform Engineer',
    contactSend: 'Open Mail',
    contactCut: 'Cut',
    contactCopy: 'Copy',
    contactPaste: 'Paste',
    contactUndo: 'Undo',
    contactSign: 'Sign',
    contactTo: 'To :',
    contactFrom: 'From :',
    contactSubject: 'Subject :',
    contactPlaceholder: 'Write your message here...',
    contactDesc:
      'Clicking "Open Mail" opens your default email client pre-addressed to noir.phuc@gmail.com with your subject and message, or copy the email directly.',
    contactOpenedMail:
      'Email draft opened in your mail client for noir.phuc@gmail.com. If it did not open, copy the address above.',
    contactCopyEmail: 'Copy email',
    contactCopied: 'Copied!',
    contactErrEmpty: 'Please enter a subject and message before opening your mail client',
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
      'Welcome to hostbynor.id.vn — the interactive 3D desk and Windows XP portfolio of Trần Nhật Phúc (Nor), a DevOps & Platform Engineering undergraduate at PTIT (Hanoi, Vietnam).',
      'Rather than a static resume page, this workspace pairs a stylized 3D desk scene with a working Windows XP CRT desktop where you can inspect my K3s/GitOps infrastructure, networking labs, full-stack systems, and bilingual CV.',
      'The site itself is containerized with Nginx in Docker and self-hosted on my own HostByNor Kubernetes (K3s) cluster via ArgoCD GitOps and Cloudflare Zero Trust Tunnel.',
      'Feel free to explore the projects folder, open Terminal, test Minesweeper or Doom, or reach out via noir.phuc@gmail.com.',
    ],
    docThanksTitle: 'Stack & Architecture Notes',
    docThanksItems: [
      'Frontend: React 19, TypeScript, Three.js WebGL desk scene, and custom Windows XP Luna styling.',
      'Hosting & Delivery: Multi-stage Docker + Nginx, GitHub Actions CI/CD, GHCR, ArgoCD App-of-Apps, and K3s.',
      'Edge & Identity: Cloudflare Tunnel (Zero-Trust Edge), Traefik Ingress, and Authentik OIDC SSO across HostByNor services.',
      'Retro tribute: Classic Windows XP icons and fonts honoring the very first operating system I ever used.',
    ],
    docLegalSections: [
      {
        heading: 'Site owner & editor',
        body: 'This website, accessible at https://hostbynor.id.vn, is owned and maintained by Trần Nhật Phúc (Nor), born 26/02/2006, based in Hanoi, Vietnam.',
      },
      {
        heading: 'Self-hosted infrastructure',
        body: 'This site is self-hosted on the HostByNor Kubernetes (K3s) cluster via Cloudflare Zero Trust Tunnel (cloudflared) and Traefik Ingress, deployed declaratively with ArgoCD GitOps.',
      },
      {
        heading: 'Contact',
        body: 'For technical inquiries, DevOps/Platform roles, or HostByNor service requests, contact noir.phuc@gmail.com or (+84) 862 318 819.',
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
    calWorkEvent: 'PTIT / RIPT Lab',
    calWorkLocation: 'RIPT – PTIT, Hanoi',
    calSprintEvent: 'HostByNor K3s Ops',
    calSprintLocation: 'hostbynor.id.vn',
    servicePrice: 'Pricing',
    serviceDuration: 'Timeline',
    serviceFeatures: 'Scope & Real-World Proof',
    serviceInterested: 'Need help with your project or infrastructure?',
    serviceContactMsg:
      'Reach out with your requirements to discuss architecture, timeline, and a tailored quote under HostByNor.',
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
      'Microsoft Windows XP [Version 5.1.2600]\nHostByNor CRT Terminal (Arch Linux / K3s Node Bridge)\nType "help" to see available commands.',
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
      'Exploring Nor’s Windows XP portfolio? Check out the open-source repositories and K3s projects on GitHub!',
    clippyStar: 'View on GitHub',
    clippyDontShow: "Don't show this again",
    clippyClose: 'Close',
    sidebarSocials: 'Links',
    sidebarSystem: 'System Tasks',
    sidebarDetails: 'Details',
    sidebarGithub: 'GitHub (@Nor262)',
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
      'Sau khi đăng nhập, bạn có thể mở Dự án của tôi, Hồ sơ CV hoặc Dịch vụ HostByNor ngay trên màn hình nền Windows XP.',
    loginSubtitle: 'Kỹ sư DevOps & Hạ tầng · Nhấn để đăng nhập',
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
    websites: 'Web Full-Stack, Mobile & AI',
    servers: 'DevOps, K3s & Mạng',
    context: 'Tổng quan',
    objectives: 'Mục tiêu chính',
    tasksDone: 'Điểm nhấn kỹ thuật',
    extraLinksTitle: 'Liên kết liên quan',
    visitWebsite: 'Truy cập sản phẩm',
    visitRepo: 'Xem trên GitHub',
    education: 'Học vấn',
    proExperience: 'Kinh nghiệm & Hoạt động',
    cvSummary: 'Tóm tắt Chuyên môn',
    cvSkills: 'Kỹ năng Chuyên môn',
    cvCertifications: 'Chứng chỉ & Ngoại ngữ',
    cvAwards: 'Giải thưởng & Thành tích',
    downloadCv: 'Tải xuống CV (PDF VI)',
    yearsOld: '20 tuổi · Hà Nội, Việt Nam',
    webDev: 'Kỹ sư DevOps & Hạ tầng',
    contactSend: 'Mở Email',
    contactCut: 'Cắt',
    contactCopy: 'Chép',
    contactPaste: 'Dán',
    contactUndo: 'Hoàn tác',
    contactSign: 'Ký tên',
    contactTo: 'Đến :',
    contactFrom: 'Từ :',
    contactSubject: 'Tiêu đề :',
    contactPlaceholder: 'Nhập nội dung trao đổi tại đây...',
    contactDesc:
      'Nhấn "Mở Email" để mở ứng dụng thư mặc định điền sẵn người nhận noir.phuc@gmail.com cùng tiêu đề và nội dung, hoặc sao chép nhanh địa chỉ email.',
    contactOpenedMail:
      'Đã mở bản nháp email tới noir.phuc@gmail.com trong ứng dụng thư của bạn. Nếu trình gửi thư không tự mở, hãy sao chép địa chỉ email ở trên.',
    contactCopyEmail: 'Sao chép email',
    contactCopied: 'Đã chép!',
    contactErrEmpty: 'Vui lòng nhập tiêu đề và nội dung trước khi mở ứng dụng gửi thư',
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
      'Chào mừng bạn đến với hostbynor.id.vn — trang portfolio tương tác 3D kết hợp Windows XP của Trần Nhật Phúc (Nor), sinh viên ngành CNTT tại PTIT (Hà Nội) định hướng DevOps & Platform Engineer.',
      'Thay vì một trang CV tĩnh thông thường, bàn làm việc 3D và màn hình CRT này cho phép bạn tự do khám phá hệ sinh thái hạ tầng K3s/GitOps, kiến trúc mạng doanh nghiệp, các dự án full-stack/mobile và hồ sơ CV song ngữ.',
      'Chính trang web này được đóng gói Docker + Nginx và tự vận hành trên cụm Kubernetes (K3s) HostByNor thông qua ArgoCD GitOps và Cloudflare Zero Trust Tunnel.',
      'Chúc bạn có trải nghiệm thú vị khi duyệt thư mục Dự án, chạy thử Terminal, chơi Dò mìn hoặc Doom — và đừng ngần ngại liên hệ qua noir.phuc@gmail.com!',
    ],
    docThanksTitle: 'Ghi chú Kiến trúc & Hạ tầng',
    docThanksItems: [
      'Frontend: React 19, TypeScript, không gian 3D Three.js WebGL và giao diện Windows XP Luna.',
      'Vận hành & Triển khai: Multi-stage Docker + Nginx, GitHub Actions CI/CD, GHCR, ArgoCD App-of-Apps trên K3s.',
      'Edge & Định danh: Cloudflare Tunnel (Zero-Trust Edge), Traefik Ingress và Authentik OIDC SSO cho các dịch vụ HostByNor.',
      'Cảm hứng cổ điển: Tái hiện biểu tượng và font chữ Windows XP — hệ điều hành đầu tiên gắn liền với những ngày đầu làm quen máy tính.',
    ],
    docLegalSections: [
      {
        heading: 'Chủ sở hữu & biên tập',
        body: 'Trang web tại địa chỉ https://hostbynor.id.vn thuộc quyền sở hữu và biên tập của Trần Nhật Phúc (Nor), sinh ngày 26/02/2006, hiện sinh sống và học tập tại Hà Nội, Việt Nam.',
      },
      {
        heading: 'Hạ tầng lưu trữ (Self-Hosted)',
        body: 'Trang web được tự vận hành (self-hosted) trên cụm Kubernetes (K3s) HostByNor thông qua Cloudflare Zero Trust Tunnel (cloudflared) và Traefik Ingress, triển khai tự động bằng ArgoCD GitOps.',
      },
      {
        heading: 'Liên hệ',
        body: 'Mọi trao đổi về cơ hội DevOps/Platform Engineer hoặc nhu cầu dịch vụ HostByNor xin gửi về noir.phuc@gmail.com hoặc số điện thoại (+84) 862 318 819.',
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
    calWorkEvent: 'PTIT / Viện RIPT',
    calWorkLocation: 'RIPT – PTIT, Hà Nội',
    calSprintEvent: 'Vận hành HostByNor K3s',
    calSprintLocation: 'hostbynor.id.vn',
    servicePrice: 'Chi phí',
    serviceDuration: 'Tiến độ',
    serviceFeatures: 'Phạm vi triển khai & Sản phẩm thực tế',
    serviceInterested: 'Bạn cần triển khai hệ thống hoặc dịch vụ kỹ thuật?',
    serviceContactMsg:
      'Hãy gửi yêu cầu để trao đổi chi tiết về kiến trúc, tiến độ và nhận báo giá phù hợp dưới thương hiệu HostByNor.',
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
      'Microsoft Windows XP [Phiên bản 5.1.2600]\nHostByNor CRT Terminal (Arch Linux / K3s Node Bridge)\nGõ "help" để xem danh sách lệnh hỗ trợ.',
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
      'Bạn đang khám phá portfolio Windows XP của Nor? Ghé thăm GitHub để xem mã nguồn và các dự án K3s/DevOps nhé!',
    clippyStar: 'Xem trên GitHub',
    clippyDontShow: 'Không hiện lại nữa',
    clippyClose: 'Đóng',
    sidebarSocials: 'Liên kết',
    sidebarSystem: 'Tác vụ hệ thống',
    sidebarDetails: 'Chi tiết',
    sidebarGithub: 'GitHub (@Nor262)',
    sidebarOpenProjects: 'Dự án của tôi',
    sidebarOpenCv: 'Hồ sơ CV',
    sidebarOpenContact: 'Liên hệ',
    sidebarBackDesk: 'Về bàn làm việc 3D',
  },
};
