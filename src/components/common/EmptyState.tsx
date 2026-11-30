import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  className = '',
}) => {
  return (
    <div
      className={`empty-state-root ${className}`.trim()}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px 16px',
        backgroundColor: '#DFDFDF',
        border: '2px dotted #808080',
        borderRadius: 0,
        margin: '12px 0',
        position: 'relative',
      }}
    >
      {icon && (
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: 0,
            backgroundColor: '#C0C0C0',
            borderTop: '2px solid #FFFFFF',
            borderLeft: '2px solid #FFFFFF',
            borderRight: '2px solid #000000',
            borderBottom: '2px solid #000000',
            color: '#000080',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
          }}
        >
          {icon}
        </div>
      )}
      <h3
        style={{
          fontFamily: "Tahoma, 'MS Sans Serif', sans-serif",
          fontSize: '13px',
          fontWeight: 700,
          color: '#000080',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          margin: '0 0 6px 0',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontFamily: "Tahoma, sans-serif",
          fontSize: '12px',
          color: '#333333',
          maxWidth: '420px',
          lineHeight: 1.45,
          margin: 0,
          marginBottom: actionLabel ? '12px' : 0,
        }}
      >
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" icon={actionIcon} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
