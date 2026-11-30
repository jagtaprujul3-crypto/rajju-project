import React from 'react';
import { Card } from './Card';

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'neutral' | 'negative';
  icon: React.ReactNode;
  iconBg?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType = 'positive',
  icon,
}) => {
  const changeColor =
    changeType === 'positive'
      ? '#006000'
      : changeType === 'negative'
      ? '#CC0000'
      : '#444444';

  return (
    <Card className="stat-card" style={{ padding: 'var(--space-3)', background: '#C0C0C0' }}>
      {/* Windows 98 Mini Header Bar */}
      <div
        style={{
          background: 'linear-gradient(90deg, #000080 0%, #1084D0 100%)',
          color: '#FFFFFF',
          padding: '2px 6px',
          fontFamily: 'Tahoma, sans-serif',
          fontSize: '11px',
          fontWeight: 'bold',
          marginBottom: 'var(--space-2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{title}</span>
        <span style={{ fontSize: '9px', opacity: 0.8 }}>[SYS_STAT]</span>
      </div>

      {/* Sunken Data Box */}
      <div
        style={{
          background: '#FFFFFF',
          borderTop: '2px solid #808080',
          borderLeft: '2px solid #808080',
          borderRight: '2px solid #FFFFFF',
          borderBottom: '2px solid #FFFFFF',
          padding: 'var(--space-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-2)',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: '1.9rem',
              fontWeight: 'bold',
              color: '#000080',
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
          {change && (
            <div
              style={{
                fontFamily: 'Tahoma, sans-serif',
                fontSize: '11px',
                fontWeight: 'bold',
                color: changeColor,
                marginTop: 'var(--space-1)',
              }}
            >
              {changeType === 'positive' ? '▲ ' : changeType === 'negative' ? '▼ ' : '● '}
              {change}
            </div>
          )}
        </div>
        <div
          style={{
            width: '36px',
            height: '36px',
            backgroundColor: '#C0C0C0',
            borderTop: '2px solid #FFFFFF',
            borderLeft: '2px solid #FFFFFF',
            borderRight: '2px solid #000000',
            borderBottom: '2px solid #000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#000080',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
};
