import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'violet' | 'navy' | 'emerald' | 'amber' | 'coral' | 'outline' | 'pixel';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'violet',
  icon,
  className = '',
}) => {
  const variantClass = variant === 'pixel' ? 'badge-pixel badge-navy' : `badge-${variant}`;
  return (
    <span className={`badge ${variantClass} ${className}`.trim()}>
      {icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
