import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User, LogOut, Crown, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function UserMenu() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-3 outline-none group">
          <div className="relative">
            <Avatar className="h-10 w-10 border-2 border-emerald-500/30 cursor-pointer hover:border-emerald-500 transition-all duration-300 shadow-lg group-hover:shadow-emerald-500/25">
              <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
            {/* Status indicator */}
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 bg-white/95 backdrop-blur-xl border-slate-200/60 shadow-2xl">
        <DropdownMenuLabel className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-slate-200/60">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              {user.role === 'admin' && <Crown className="h-4 w-4 text-yellow-600" />}
              <span className="font-bold text-slate-800">{user.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-emerald-500" />
              <span className="text-sm text-emerald-600 font-medium capitalize">{user.role}</span>
              <Sparkles className="h-3 w-3 text-emerald-500" />
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-200/60" />
        <DropdownMenuItem className="hover:bg-emerald-50 focus:bg-emerald-50 cursor-pointer transition-colors">
          <User className="mr-2 h-4 w-4 text-emerald-600" />
          <span className="text-slate-700">{t('user.profile')}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-slate-200/60" />
        <DropdownMenuItem 
          onClick={handleLogout} 
          className="text-red-600 hover:bg-red-50 focus:bg-red-50 cursor-pointer transition-colors"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t('user.logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
