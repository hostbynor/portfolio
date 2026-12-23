import { useState, type FormEvent } from 'react';
import { PORTFOLIO_PROFILE, type Lang } from '../../data/portfolioData';
import { XP_I18N } from '../xpData';
import { buildContactMailtoUrl, validateContactEmail } from '../xpLogic';

interface ContactMeAppProps {
  lang: Lang;
}

export function ContactMeApp({ lang }: ContactMeAppProps) {
  const t = XP_I18N[lang];
  const [fromEmail, setFromEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'opened' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(PORTFOLIO_PROFILE.email)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {});
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setStatus('error');
      setErrorText(t.contactErrEmpty);
      return;
    }
    if (fromEmail.trim() && !validateContactEmail(fromEmail)) {
      setStatus('error');
      setErrorText(t.contactErrEmail);
      return;
    }

    const mailtoUrl = buildContactMailtoUrl(
      PORTFOLIO_PROFILE.email,
      subject,
      message,
      fromEmail,
    );
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setStatus('opened');
    setErrorText('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col bg-white text-black">
      {/* Outlook Express Action Toolbar */}
      <div className="xp-window-bar h-12 shrink-0 flex items-center gap-1 px-2 border-b border-black/15 text-[10px] select-none overflow-x-auto">
        <button
          type="submit"
          className="flex flex-col items-center justify-center px-2.5 py-1 rounded-[2px] border border-transparent hover:border-gray-400 hover:bg-white/60 shrink-0"
        >
          <img src="/img/icons/contact/send-icon.webp" alt="" className="w-5 h-5" />
          <span className="font-semibold">{t.contactSend}</span>
        </button>

        <div className="h-8 w-px bg-[#c0c0c0] mx-0.5 shrink-0" />

        {[
          { icon: 'cut-icon.webp', label: t.contactCut, disabled: true },
          { icon: 'copy-icon.webp', label: t.contactCopy, disabled: true },
          { icon: 'paste-icon.webp', label: t.contactPaste, disabled: false },
          { icon: 'undo-icon.webp', label: t.contactUndo, disabled: true },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => {
              if (btn.label === t.contactPaste && navigator.clipboard?.readText) {
                navigator.clipboard.readText().then((txt) => setMessage((m) => m + txt)).catch(() => {});
              }
            }}
            className={`hidden sm:flex flex-col items-center justify-center px-2 py-1 rounded-[2px] border border-transparent hover:border-gray-300 shrink-0 ${
              btn.disabled ? 'opacity-50 grayscale' : ''
            }`}
          >
            <img src={`/img/icons/contact/${btn.icon}`} alt="" className="w-4 h-4" />
            <span>{btn.label}</span>
          </button>
        ))}

        <div className="hidden sm:block h-8 w-px bg-[#c0c0c0] mx-0.5 shrink-0" />

        <button
          type="button"
          onClick={() => {
            const greeting = lang === 'vi' ? 'Chào Phúc (Nor),\n' : 'Hi Nor,\n';
            const closing = lang === 'vi' ? '\n\nTrân trọng,' : '\n\nBest regards,';
            if (!message.includes('Nor')) {
              setMessage((m) => (m ? `${m}${closing}` : greeting));
            }
          }}
          className="flex flex-col items-center justify-center px-2 py-1 rounded-[2px] border border-transparent hover:border-gray-400 hover:bg-white/60 shrink-0"
        >
          <img src="/img/icons/contact/sign-icon.webp" alt="" className="w-5 h-5" />
          <span>{t.contactSign}</span>
        </button>
      </div>

      {/* Email Header Fields */}
      <div className="xp-window-bar shrink-0 p-2.5 border-b border-black/15 space-y-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 flex-1 min-w-0">
            <span className="w-16 flex items-center gap-1 shrink-0 font-medium">
              <img src="/img/icons/contact/mailto-icon.webp" alt="" className="w-3.5 h-3.5" />
              {t.contactTo}
            </span>
            <input
              type="text"
              readOnly
              value={PORTFOLIO_PROFILE.email}
              className="flex-1 min-w-0 h-6 bg-[#f7f7f7] border border-[#7f9db9] px-2 text-[11.5px] text-black outline-none"
            />
          </label>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="xp-classic-btn h-6 px-2.5 text-[11px] text-black shrink-0"
          >
            {copied ? t.contactCopied : t.contactCopyEmail}
          </button>
        </div>

        <label className="flex items-center gap-2">
          <span className="w-16 flex items-center gap-1 shrink-0 font-medium">
            <img src="/img/icons/contact/mailto-icon.webp" alt="" className="w-3.5 h-3.5" />
            {t.contactFrom}
          </span>
          <input
            type="email"
            value={fromEmail}
            onChange={(e) => {
              setFromEmail(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder={lang === 'vi' ? 'ban@example.com (không bắt buộc)' : 'you@example.com (optional)'}
            className="flex-1 h-6 bg-white border border-[#7f9db9] px-2 text-[11.5px] text-black outline-none focus:border-[#0831D9]"
          />
        </label>

        <label className="flex items-center gap-2">
          <span className="w-16 pl-4 shrink-0 font-medium">{t.contactSubject}</span>
          <input
            type="text"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder={lang === 'vi' ? 'Trao đổi về dự án / hạ tầng...' : 'Project or infrastructure inquiry...'}
            className="flex-1 h-6 bg-white border border-[#7f9db9] px-2 text-[11.5px] text-black outline-none focus:border-[#0831D9]"
          />
        </label>
      </div>

      {/* Message Body */}
      <div className="flex-1 min-h-0 flex flex-col p-3 overflow-y-auto gap-2">
        <textarea
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          placeholder={t.contactPlaceholder}
          className="w-full flex-1 min-h-[130px] border border-[#7f9db9] p-2.5 text-[12px] text-black outline-none resize-none focus:border-[#0831D9]"
        />

        <p className="text-[11px] italic text-gray-600">{t.contactDesc}</p>

        {status === 'opened' && (
          <p role="status" className="text-[12px] font-semibold text-green-700">
            ✓ {t.contactOpenedMail}
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="text-[12px] font-semibold text-red-600">
            ! {errorText}
          </p>
        )}
      </div>
    </form>
  );
}
