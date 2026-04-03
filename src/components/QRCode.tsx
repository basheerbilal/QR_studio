import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import QRCodeStyling, { 
  DotType, 
  CornerSquareType, 
  CornerDotType,
  Options
} from 'qr-code-styling';

interface QRCodeProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  dotsType?: DotType;
  cornersType?: CornerSquareType;
  cornerDotsType?: CornerDotType;
  logo?: string;
  logoSize?: number;
  className?: string;
}

export interface QRCodeHandle {
  download: (name?: string, extension?: 'png' | 'svg' | 'jpeg') => void;
}

const QRCode = forwardRef<QRCodeHandle, QRCodeProps>(({
  value,
  size = 256,
  fgColor = '#000000',
  bgColor = '#ffffff',
  dotsType = 'square',
  cornersType = 'square',
  cornerDotsType = 'square',
  logo,
  logoSize = 48,
  className
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStyling | null>(null);

  useImperativeHandle(ref, () => ({
    download: (name = 'qr-code', extension = 'png') => {
      if (qrCodeRef.current) {
        qrCodeRef.current.download({ name, extension });
      }
    }
  }));

  useEffect(() => {
    const qrCode = new QRCodeStyling({
      width: size,
      height: size,
      type: 'svg',
      data: value,
      image: logo,
      dotsOptions: {
        color: fgColor,
        type: dotsType
      },
      backgroundOptions: {
        color: bgColor,
      },
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 10,
        imageSize: logoSize / size
      },
      cornersSquareOptions: {
        color: fgColor,
        type: cornersType
      },
      cornersDotOptions: {
        color: fgColor,
        type: cornerDotsType
      }
    });

    qrCodeRef.current = qrCode;

    if (containerRef.current) {
      qrCode.append(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  useEffect(() => {
    if (qrCodeRef.current) {
      qrCodeRef.current.update({
        data: value,
        image: logo,
        dotsOptions: {
          color: fgColor,
          type: dotsType
        },
        backgroundOptions: {
          color: bgColor,
        },
        imageOptions: {
          imageSize: logoSize / size
        },
        cornersSquareOptions: {
          color: fgColor,
          type: cornersType
        },
        cornersDotOptions: {
          color: fgColor,
          type: cornerDotsType
        }
      });
    }
  }, [value, size, fgColor, bgColor, dotsType, cornersType, cornerDotsType, logo, logoSize]);

  return <div ref={containerRef} className={className} />;
});

QRCode.displayName = 'QRCode';

export default QRCode;
