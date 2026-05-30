'use client';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

/**
 * Renders a QR code image using the free quickchart.io API.
 * No npm package required — works as a simple <img> tag.
 */
export function QRCodeDisplay({ value, size = 200, className = '' }: QRCodeDisplayProps) {
  const encoded = encodeURIComponent(value);
  const src = `https://quickchart.io/qr?text=${encoded}&size=${size}&margin=2&dark=1a1a2e&light=ffffff`;

  return (
    <img
      src={src}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={`rounded-2xl ${className}`}
      style={{ imageRendering: 'crisp-edges' }}
    />
  );
}
