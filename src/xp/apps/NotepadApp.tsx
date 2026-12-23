interface NotepadAppProps {
  value: string;
  onChange: (next: string) => void;
}

export function NotepadApp({ value, onChange }: NotepadAppProps) {
  return (
    <div className="flex-1 min-h-0 flex bg-white text-black">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Notepad"
        className="w-full h-full bg-white text-black overflow-y-scroll outline-none resize-none px-1.5 py-1 text-[13px] leading-snug"
      />
    </div>
  );
}
