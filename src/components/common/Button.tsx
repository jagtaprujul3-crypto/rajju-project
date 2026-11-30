import React from 'react';
import { arcadeAudio } from '../../utils/arcadeAudio';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  isLoading?: boolean;
  soundEffect?: 'blip' | 'coin' | 'laser' | 'powerup' | 'none';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  isLoading = false,
  soundEffect = 'blip',
  className = '',
  disabled,
  onClick,
  ...props
}) => {
  const variantClass = `btn-${variant}`;
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  const widthStyle = fullWidth ? { width: '100%' } : undefined;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (soundEffect === 'blip') arcadeAudio.playBlip();
    else if (soundEffect === 'coin') arcadeAudio.playCoin();
    else if (soundEffect === 'laser') arcadeAudio.playLaser();
    else if (soundEffect === 'powerup') arcadeAudio.playPowerUp();

    if (onClick) {
      onClick(e);
    }
  };

  return (
    <button
      className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
      style={widthStyle}
      disabled={disabled || isLoading}
      onClick={handleClick}
      {...props}
    >
      {isLoading ? (
        <span
          style={{
            display: 'inline-block',
            width: '1em',
            height: '1em',
            border: '2px solid currentColor',
            borderRightColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.75s linear infinite',
          }}
        />
      ) : (
        icon && iconPosition === 'left' && <span className="btn-icon">{icon}</span>
      )}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'right' && (
        <span className="btn-icon">{icon}</span>
      )}
    </button>
  );
};
