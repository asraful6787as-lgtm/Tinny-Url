import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X, Download } from 'lucide-react';

interface QRModalProps {
  url: string;
  onClose: () => void;
}

export function QRModal({ url, onClose }: QRModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 240,
        margin: 2,
        color: { dark: '#FAFAFA', light: '#111111' },
      });
    }
  }, [url]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'tinnyurl-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-2xl p-6 flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between w-full">
          <h3 className="font-semibold text-text-primary">QR Code</h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <canvas ref={canvasRef} className="rounded-lg" />

        <p className="font-mono text-xs text-primary text-center break-all max-w-[240px]">{url}</p>

        <button
          onClick={handleDownload}
          className="flex items-center gap-2 w-full justify-center h-10 rounded-lg
            bg-primary hover:bg-primary-hover text-white text-sm font-semibold
            transition-all duration-150"
        >
          <Download size={15} /> Download PNG
        </button>
      </div>
    </div>
  );
}
