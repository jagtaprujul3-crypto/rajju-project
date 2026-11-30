import React from 'react';

interface DoodleProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Classic Windows 98 Paint Pencil / Quill Icon
 */
export const DoodlePencil: React.FC<DoodleProps> = ({ size = 20, color = '#FFFF00', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="13" y="1" width="2" height="2" fill="#FF0000" />
    <rect x="11" y="3" width="2" height="2" fill="#C0C0C0" />
    <rect x="9" y="5" width="2" height="2" fill={color} />
    <rect x="7" y="7" width="2" height="2" fill={color} />
    <rect x="5" y="9" width="2" height="2" fill={color} />
    <rect x="3" y="11" width="2" height="2" fill="#D8CBAA" />
    <rect x="1" y="13" width="2" height="2" fill="#000000" />
    <rect x="2" y="14" width="1" height="1" fill="#000000" />
  </svg>
);

/**
 * Classic 90s Desktop Computer Icon
 */
export const RetroComputer: React.FC<DoodleProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="2" y="1" width="12" height="9" fill="#C0C0C0" stroke="#000000" strokeWidth="1" />
    <rect x="4" y="3" width="8" height="5" fill="#000080" />
    <rect x="6" y="10" width="4" height="2" fill="#808080" />
    <rect x="3" y="12" width="10" height="2" fill="#C0C0C0" stroke="#000000" strokeWidth="1" />
  </svg>
);

/**
 * Classic 3.5" Floppy Disk
 */
export const RetroFloppy: React.FC<DoodleProps> = ({ size = 20, color = '#000080', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="1" y="1" width="14" height="14" rx="1" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="3" y="2" width="10" height="5" fill="#FFFFFF" />
    <rect x="9" y="3" width="3" height="3" fill="#000080" />
    <rect x="3" y="9" width="10" height="5" fill="#FFFFFF" />
    <rect x="4" y="10" width="8" height="1" fill="#FF0000" />
  </svg>
);

/**
 * Classic Windows Folder Icon
 */
export const RetroFolder: React.FC<DoodleProps> = ({ size = 20, color = '#FFCC00', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="2" y="3" width="5" height="2" fill="#CCA000" stroke="#000000" strokeWidth="1" />
    <rect x="1" y="5" width="14" height="9" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="3" y="7" width="10" height="5" fill="#FFFFFF" />
  </svg>
);

/**
 * Classic Yellow Help / Tip Lightbulb
 */
export const DoodleLightbulb: React.FC<DoodleProps> = ({ size = 20, color = '#FFFF00', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="5" y="1" width="6" height="6" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="6" y="7" width="4" height="3" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="6" y="11" width="4" height="2" fill="#808080" stroke="#000000" strokeWidth="1" />
    <rect x="7" y="13" width="2" height="1" fill="#000000" />
  </svg>
);

/**
 * Retro Pixel Star
 */
export const DoodleStar: React.FC<DoodleProps> = ({ size = 20, color = '#FFFF00', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <rect x="7" y="1" width="2" height="2" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="5" y="3" width="6" height="2" fill={color} />
    <rect x="1" y="5" width="14" height="2" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="3" y="7" width="10" height="2" fill={color} />
    <rect x="4" y="9" width="8" height="2" fill={color} />
    <rect x="2" y="11" width="3" height="3" fill={color} stroke="#000000" strokeWidth="1" />
    <rect x="11" y="11" width="3" height="3" fill={color} stroke="#000000" strokeWidth="1" />
  </svg>
);

/**
 * Retro 90s Pixel Mouse Cursor Arrow
 */
export const DoodleArrow: React.FC<DoodleProps> = ({ size = 20, color = '#FFFFFF', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <path
      d="M1 1 L1 13 L5 10 L8 15 L10 14 L7 9 L12 9 Z"
      fill={color}
      stroke="#000000"
      strokeWidth="1"
    />
  </svg>
);

export const DoodleSquiggle: React.FC<{ width?: string | number; height?: string | number; color?: string; className?: string }> = ({
  width = 120,
  height = 8,
  color = '#808080',
  className = '',
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 120 8"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="none"
  >
    <line x1="0" y1="2" x2="120" y2="2" stroke={color} strokeWidth="1" strokeDasharray="3 3" />
    <line x1="0" y1="4" x2="120" y2="4" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 3" />
  </svg>
);

export const DoodleCoffee: React.FC<DoodleProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="3" y="5" width="8" height="9" fill="#FFFFFF" stroke="#000000" strokeWidth="1" />
    <rect x="11" y="6" width="3" height="5" fill="none" stroke="#000000" strokeWidth="1" />
    <rect x="4" y="6" width="6" height="2" fill="#762F35" />
    <line x1="5" y1="2" x2="5" y2="4" stroke="#808080" strokeWidth="1" />
    <line x1="8" y1="1" x2="8" y2="4" stroke="#808080" strokeWidth="1" />
  </svg>
);

export const DoodlePaperclip: React.FC<DoodleProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="5" y="4" width="2" height="8" fill="#808080" />
    <rect x="6" y="2" width="4" height="2" fill="#808080" />
    <rect x="10" y="4" width="2" height="10" fill="#808080" />
    <rect x="6" y="13" width="4" height="2" fill="#808080" />
    <rect x="6" y="6" width="2" height="6" fill="#808080" />
  </svg>
);

export const DoodleCheck: React.FC<DoodleProps> = ({ size = 16, color = '#008000', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M2 9 L6 13 L14 3"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

export const ArcadeJoystick: React.FC<DoodleProps> = ({ size = 20, className = '' }) => (
  <RetroComputer size={size} className={className} />
);

export const ArcadeCoin: React.FC<DoodleProps> = ({ size = 20, className = '' }) => (
  <RetroFloppy size={size} className={className} />
);

export const ArcadeInvader: React.FC<DoodleProps> = ({ size = 20, color = '#FF0000', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect x="2" y="2" width="12" height="12" fill="#FFFF00" stroke="#000000" strokeWidth="1" />
    <line x1="8" y1="4" x2="8" y2="10" stroke={color} strokeWidth="2" />
    <rect x="7" y="11" width="2" height="2" fill={color} />
  </svg>
);
