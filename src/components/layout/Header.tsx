import { UserMenu } from '@/components/common/UserMenu';
import { LanguageToggle } from '@/components/common/LanguageToggle';
import { Sparkles } from 'lucide-react';

interface HeaderProps {
  title?: string;
}

export function Header({ title }: HeaderProps) {
  return (
    <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 shadow-sm relative overflow-hidden">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/50 via-transparent to-blue-50/50"></div>
      
      <div className="relative flex items-center gap-3">
        <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full"></div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
          {title}
        </h1>
        <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
      </div>
      
      <div className="relative flex items-center gap-3">
        <LanguageToggle />
        <UserMenu />
      </div>
    </header>
  );
}
