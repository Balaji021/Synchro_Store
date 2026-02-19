import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-24 h-24',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-4xl',
  };

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* System-matching Logo Container */}
      <div className="relative group">
        {/* Main logo background - matching system blue theme */}
        <div
          className={cn(
            'relative bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg border border-blue-200 group-hover:shadow-xl group-hover:scale-105 transition-all duration-200',
            sizeClasses[size]
          )}
        >
          {/* Clean S Logo - system matching design */}
          <div className="relative">
            {/* Simple, clean S letter */}
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className={cn(
                'text-white',
                size === 'sm' ? 'w-6 h-6' : size === 'md' ? 'w-10 h-10' : 'w-16 h-16'
              )}
            >
              {/* Clean S path */}
              <path
                d="M6 10 Q6 6 10 6 T18 10 Q22 10 26 14 T26 22 Q26 26 22 28 T18 28 Q14 28 10 24 T6 20 Q2 20 2 16 Q2 12 6 10"
                fill="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        
        {/* Subtle hover effect */}
        <div className={cn(
          'absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl blur-md opacity-0 group-hover:opacity-20 transition-opacity duration-200',
          sizeClasses[size]
        )}></div>
      </div>

      {/* System-matching Typography */}
      {showText && (
        <div className="flex flex-col">
          <span className={cn(
            'font-bold text-gray-800 tracking-tight',
            textSizeClasses[size]
          )}>
            <span className="font-bold text-blue-600">Synchro</span>Store
          </span>
          {size === 'lg' && (
            <span className="text-sm text-gray-500 font-medium">
              Retail Management System
            </span>
          )}
        </div>
      )}
    </div>
  );
}
