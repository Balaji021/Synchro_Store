import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatsCardProps = {
  title: string;
  value: string | number;
  description?: string | React.ReactNode;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'destructive' | 'success';
  className?: string;
}

export function StatsCard({ 
  title, 
  value, 
  description, 
  icon, 
  trend, 
  variant = 'default', 
  className 
}: StatsCardProps) {
  const variantClasses = {
    default: 'bg-card text-card-foreground',
    destructive: 'bg-destructive/10 text-destructive',
    success: 'bg-green-50 text-green-700',
  };

  return (
    <Card className={cn('overflow-hidden', variantClasses[variant], className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        <div className={cn(
          'h-8 w-8 rounded-full flex items-center justify-center',
          variant === 'default' ? 'bg-primary/10 text-primary' : 'bg-white/20'
        )}>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs mt-1">
            {description}
          </p>
        )}
        {trend && (
          <p className={cn("text-xs mt-1", 
            trend.isPositive ? 'text-green-600' : 'text-destructive'
          )}>
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% from last month
          </p>
        )}
      </CardContent>
    </Card>
  );
}
