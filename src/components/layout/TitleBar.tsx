export default function TitleBar() {
  return (
    <header className="h-10 bg-slate-900/95 border-b border-slate-800 flex items-center px-4 shrink-0 select-none">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-slate-400">NetPulse 网脉</span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2 text-slate-600">
        <button className="w-7 h-7 flex items-center justify-center hover:text-slate-300 transition-colors rounded hover:bg-slate-800">
          <span className="text-xs">─</span>
        </button>
        <button className="w-7 h-7 flex items-center justify-center hover:text-slate-300 transition-colors rounded hover:bg-slate-800">
          <span className="text-xs">□</span>
        </button>
        <button className="w-7 h-7 flex items-center justify-center hover:text-red-400 transition-colors rounded hover:bg-red-500/10">
          <span className="text-xs">✕</span>
        </button>
      </div>
    </header>
  );
}
