import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}

export default function Card({ children, className, title, action }: CardProps) {
  return (
    <div className={cn('card', className)}>
      {(title || action) && (
        <div className="widget-header">
          {title && <h2 className="widget-title">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
