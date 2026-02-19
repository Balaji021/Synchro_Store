import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  LayoutGrid,
  Package,
  Boxes,
  Users,
  BarChart3,
  Receipt,
  ShoppingCart,
  Bot,
  FileText,
  Sparkles,
} from 'lucide-react';

interface NavItem {
  labelKey: string;
  href: string;
  icon: React.ElementType;
  roles: ('admin' | 'vendor')[];
}

const navItems: NavItem[] = [
  // Admin items
  { labelKey: 'nav.dashboard', href: '/admin', icon: LayoutGrid, roles: ['admin'] },
  { labelKey: 'nav.products_inventory', href: '/admin/inventory', icon: Package, roles: ['admin'] },
  { labelKey: 'nav.vendors', href: '/admin/vendors', icon: Users, roles: ['admin'] },
  { labelKey: 'nav.reports', href: '/admin/reports', icon: BarChart3, roles: ['admin'] },
  { labelKey: 'nav.bills', href: '/admin/bills', icon: Receipt, roles: ['admin'] },
  
  // Vendor items
  { labelKey: 'nav.dashboard', href: '/vendor', icon: LayoutGrid, roles: ['vendor'] },
  { labelKey: 'nav.billing', href: '/vendor/billing', icon: ShoppingCart, roles: ['vendor'] },
  { labelKey: 'nav.inventory', href: '/vendor/inventory', icon: Boxes, roles: ['vendor'] },
  { labelKey: 'nav.ai_tools', href: '/vendor/ai-tools', icon: Bot, roles: ['vendor'] },
  { labelKey: 'nav.past_bills', href: '/vendor/bills', icon: FileText, roles: ['vendor'] },
];

export function Sidebar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (!user) return null;

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(user.role)
  );

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col z-50 border-r border-slate-700/50 shadow-2xl">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-700/50 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-teal-600/10"></div>
        <div className="relative flex items-center justify-center">
          <Logo className="text-white" />
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 py-6 overflow-y-auto">
        <ul className="space-y-2 px-4">
          {filteredItems.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            
            return (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={cn(
                    'group relative flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg transform scale-105'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/20 to-teal-600/20 rounded-xl animate-pulse"></div>
                  )}
                  
                  <Icon className={cn(
                    "h-5 w-5 relative z-10",
                    isActive && "text-white"
                  )} />
                  <span className="relative z-10">{t(item.labelKey)}</span>
                  
                  {/* Hover effect */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/5 to-teal-600/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  )}
                  
                  {/* Sparkle for active items */}
                  {isActive && (
                    <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-yellow-400 animate-pulse" />
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Sparkles className="h-3 w-3" />
          <span>{t('common.premium_dashboard')}</span>
          <Sparkles className="h-3 w-3" />
        </div>
      </div>
    </aside>
  );
}
