import React from 'react';

interface ZEmbroideryLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  showSubtext?: boolean;
  className?: string;
  onClick?: () => void;
}

export const ZEmbroideryLogo: React.FC<ZEmbroideryLogoProps> = ({
  size = 'md',
  className = '',
  onClick,
}) => {
  let dim = 80;

  if (typeof size === 'number') {
    dim = size;
  } else {
    switch (size) {
      case 'xs':
        dim = 36;
        break;
      case 'sm':
        dim = 48;
        break;
      case 'md':
        dim = 80;
        break;
      case 'lg':
        dim = 120;
        break;
      case 'xl':
        dim = 200;
        break;
      default:
        dim = 80;
    }
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center justify-center select-none ${
        onClick
          ? 'cursor-pointer hover:opacity-95 transition-opacity'
          : ''
      } ${className}`}
      style={{
        width: dim,
        height: dim,
      }}
    >
      <img
        src="/logo.png"
        alt="Z Embroidery"
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
};