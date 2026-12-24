export type Lang = 'en' | 'vi';

export type ProjectId =
  | 'hostbynor-platform'
  | 'hybrid-cloud-network'
  | 'rest-vs-rabbitmq'
  | 'equipment-management'
  | 'kaiwatube'
  | 'hostbynor-ecosystem'
  | 'emoharmony';

export type FolderId = 'Works' | 'Projects';

export interface BioLocaleContent {
  greeting: string;
  role: string;
  paragraphs: string[];
  skillsLabel: string;
  skills: string[];
  clientsLabel: string;
  clients: string[];
  legend: string;
  sideNote: string;
}

/**
 * Centralized portfolio profile shared by the 3D desk scene and the Windows XP CRT OS.
 */
export const PORTFOLIO_PROFILE = {
  name: 'Trần Nhật Phúc (Nor)',
  fullName: 'Trần Nhật Phúc',
  shortName: 'Nor',
  role: {
    en: 'DevOps & Platform Engineer',
    vi: 'Kỹ sư DevOps & Hạ tầng',
  } as Record<Lang, string>,
  location: {
    en: 'Hanoi, Vietnam',
    vi: 'Hà Nội, Việt Nam',
  } as Record<Lang, string>,
  email: 'noir.phuc@gmail.com',
  academicEmail: 'PhucTN.B24CC229@stu.ptit.edu.vn',
  phone: '(+84) 862 318 819',
  websiteUrl: 'https://hostbynor.id.vn',
  websiteHost: 'hostbynor.id.vn',
  githubUrl: 'https://github.com/Nor262',
  githubOrgUrl: 'https://github.com/hostbynor',
  githubHandle: 'github.com/Nor262',
  repoUrl: 'https://github.com/hostbynor/portfolio',
  brandStamp: 'NOR  /  XP',
  mugQuoteLine1: 'self-hosted k3s',
  mugQuoteLine2: 'gitops all day',
  floppyHeader: 'HOSTBYNOR BACKUP',
  floppyTitle: 'windows xp',
  floppyFooter: '1.44 MB / HANDLE WITH CARE',
  framePhotoUrl: '/img/icons/pictures/carroussel/colette.webp',
};

export const UI_COPY: Record<
  Lang,
  {
    contact: string;
    backToDesk: string;
    backShort: string;
    letsTalk: string;
    loading: string;
    hints: [string, string];
    captions: {
      disk: string[];
      frame: string[];
    };
    paperNext: string;
    paperPrev: string;
    switchLangAria: string;
    motionBanner: string;
    enableMotion: string;
    reduceMotion: string;
    dismissNoticeAria: string;
  }
> = {
  en: {
    contact: 'Contact',
    backToDesk: 'Back to desk',
    backShort: 'Back',
    letsTalk: "Let's Talk!",
    loading: 'Loading...',
    hints: [
      'Scroll or interact with objects',
      'Zoom into the computer to explore Windows XP',
    ],
    captions: {
      disk: [
        'Windows XP was the first operating system I ever used.',
        'Scroll into the monitor to explore the interactive desktop.',
      ],
      frame: ['This is Colette — moral support while stepping on my keyboard.'],
    },
    paperNext: 'Next page →',
    paperPrev: '← Previous page',
    switchLangAria: 'EN - Switch to Vietnamese',
    motionBanner: 'Reduced motion is on',
    enableMotion: 'Enable motion',
    reduceMotion: 'Reduce motion',
    dismissNoticeAria: 'Dismiss reduced motion notice',
  },
  vi: {
    contact: 'Liên hệ',
    backToDesk: 'Về bàn làm việc',
    backShort: 'Quay lại',
    letsTalk: 'Trò chuyện!',
    loading: 'Đang tải...',
    hints: [
      'Cuộn chuột hoặc nhấn vào các đồ vật',
      'Cuộn vào màn hình máy tính để mở Windows XP',
    ],
    captions: {
      disk: [
        'Windows XP là hệ điều hành đầu tiên tôi từng sử dụng.',
        'Hãy cuộn vào màn hình để khám phá không gian làm việc tương tác.',
      ],
      frame: ['Đây là bé mèo Colette — trợ lý tinh thần hay dẫm lên bàn phím.'],
    },
    paperNext: 'Trang sau →',
    paperPrev: '← Trang trước',
    switchLangAria: 'VI - Chuyển sang tiếng Anh',
    motionBanner: 'Hệ thống đang tắt chuyển động',
    enableMotion: 'Bật hiệu ứng',
    reduceMotion: 'Tắt hiệu ứng',
    dismissNoticeAria: 'Đóng thông báo giảm chuyển động',
  },
};

export const BIO_CONTENT: Record<Lang, BioLocaleContent> = {
  en: {
    greeting: "Hi, I'm Trần Nhật Phúc (Nor)",
    role: 'DevOps & Platform Engineer · Hanoi, Vietnam',
    paragraphs: [
      'IT undergraduate at PTIT (2024–2027, GPA 3.55/4.00) focused on DevOps, Platform & Infrastructure Engineering — operating self-hosted Kubernetes (K3s), GitOps pipelines (ArgoCD, Kustomize, GitHub Actions), and Zero-Trust edge security.',
      'Hands-on experience at RIPT – PTIT administering containerized Open edX, multi-node Hyperledger Fabric 2.5.x, and Smart Home ELK telemetry pipelines, plus international collaboration with Fukuoka Institute of Technology (Japan) on GreenVision.',
      'This CRT monitor runs a faithful Windows XP desktop where you can browse my infrastructure & full-stack projects, read my CV, explore HostByNor services, play Minesweeper or Doom, and run terminal commands.',
      'Scroll down into the monitor or click the screen to log in and explore.',
    ],
    skillsLabel: 'Core Stack',
    skills: [
      'Kubernetes (K3s) & ArgoCD',
      'Docker & Docker Compose',
      'GitHub Actions & GitOps',
      'Cloudflare Tunnel & Traefik',
      'Authentik & Keycloak SSO',
      'Arch Linux & Ubuntu Server',
      'OSPF, IPsec VPN & VLANs',
      'NestJS, FastAPI & React',
    ],
    clientsLabel: 'Featured Projects',
    clients: [
      'HostByNor K3s Platform',
      'Hybrid Cloud Network',
      'REST vs RabbitMQ',
      'Equipment Management',
      'KaiwaTube (AI / K3s)',
      'HostByNor Ecosystem',
      'EmoHarmony (NCKH 2026)',
    ],
    legend: 'Stack & Featured Work',
    sideNote:
      'English Aptis B2 · Japanese JLPT N4 (pursuing N2) · Self-hosting Linux & K3s clusters at hostbynor.id.vn.',
  },
  vi: {
    greeting: 'Xin chào, tôi là Trần Nhật Phúc (Nor)',
    role: 'Kỹ sư DevOps & Hạ tầng · Hà Nội, Việt Nam',
    paragraphs: [
      'Sinh viên năm 3 ngành CNTT tại PTIT (2024–2027, CPA 3.55/4.00) định hướng DevOps, Platform & Infrastructure Engineering — tự vận hành cụm Kubernetes (K3s), quy trình GitOps (ArgoCD, Kustomize, GitHub Actions) và kiến trúc Zero-Trust.',
      'Kinh nghiệm thực chiến tại Viện RIPT – PTIT (vận hành Open edX, Hyperledger Fabric 2.5.x, đường ống dữ liệu ELK Stack) và hợp tác quốc tế cùng Viện Công nghệ Fukuoka (Nhật Bản) trong dự án GreenVision.',
      'Màn hình CRT này chạy giao diện Windows XP đầy đủ: bạn có thể xem dự án, đọc & tải CV, xem dịch vụ HostByNor, nghe nhạc, chơi Dò mìn hoặc Doom và chạy lệnh Terminal.',
      'Hãy cuộn chuột hoặc nhấn trực tiếp vào màn hình máy tính để đăng nhập và khám phá.',
    ],
    skillsLabel: 'Công nghệ chính',
    skills: [
      'Kubernetes (K3s) & ArgoCD',
      'Docker & Docker Compose',
      'GitHub Actions & GitOps',
      'Cloudflare Tunnel & Traefik',
      'Authentik & Keycloak SSO',
      'Arch Linux & Ubuntu Server',
      'OSPF, IPsec VPN & VLANs',
      'NestJS, FastAPI & React',
    ],
    clientsLabel: 'Dự án tiêu biểu',
    clients: [
      'HostByNor K3s Platform',
      'Hybrid Cloud Network',
      'REST vs RabbitMQ',
      'Equipment Management',
      'KaiwaTube (AI / K3s)',
      'Hệ sinh thái HostByNor',
      'EmoHarmony (NCKH 2026)',
    ],
    legend: 'Công nghệ & Dự án tiêu biểu',
    sideNote:
      'Tiếng Anh Aptis B2 · Tiếng Nhật JLPT N4 (lộ trình N2) · Tự vận hành hạ tầng Linux & K3s tại hostbynor.id.vn.',
  },
};
