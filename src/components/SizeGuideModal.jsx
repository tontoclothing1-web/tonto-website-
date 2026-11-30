import React, { useEffect } from 'react';
import { lockScroll, unlockScroll } from '../lib/scrollLock';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function SizeGuideModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    lockScroll();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      unlockScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity z-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        className="tonto-size-guide relative w-full max-w-xl shadow-2xl z-10 p-5 sm:p-8 text-left animate-scale-up max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-size-guide-title"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 border border-[var(--tonto-rule)] hover:bg-[var(--tonto-wash)] cursor-pointer"
          aria-label="Close size guide"
        >
          <X size={18} strokeWidth={2} />
        </button>

        <h2 className="tonto-size-guide__title" id="product-size-guide-title">
          Unisex Fit & Sizing Guide
        </h2>
        <p className="text-base text-[#4c5b50] mb-5 leading-relaxed">
          TONTO pieces are cut with modern streetwear proportions: wide leg openings for denim, dropped shoulders for tees, and relaxed rises for trousers.
        </p>

        {/* Denim & Bottoms Chart */}
        <div className="mb-5">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-2.5">
            Denim & Trousers (Inches)
          </h3>
          <div className="tonto-size-guide__table overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F9FAF9] border-b border-[#E0E5E1] text-[#003F25] font-bold">
                <tr>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Waist</th>
                  <th className="p-2.5">Inseam</th>
                  <th className="p-2.5">Leg Opening</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#4B5563]">
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">28 / S</td>
                  <td className="p-2.5">28 - 29"</td>
                  <td className="p-2.5">30.5"</td>
                  <td className="p-2.5">20.5"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">30 / M</td>
                  <td className="p-2.5">30 - 31"</td>
                  <td className="p-2.5">31.0"</td>
                  <td className="p-2.5">21.5"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">32 / L</td>
                  <td className="p-2.5">32 - 33"</td>
                  <td className="p-2.5">31.5"</td>
                  <td className="p-2.5">22.0"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">34 / XL</td>
                  <td className="p-2.5">34 - 35"</td>
                  <td className="p-2.5">32.0"</td>
                  <td className="p-2.5">22.5"</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Tops & Layering Chart */}
        <div className="mb-5">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-2.5">
            Oversized Tops & Shirts (Inches)
          </h3>
          <div className="tonto-size-guide__table overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F9FAF9] border-b border-[#E0E5E1] text-[#003F25] font-bold">
                <tr>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Chest Width</th>
                  <th className="p-2.5">Length</th>
                  <th className="p-2.5">Shoulder Drop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#4B5563]">
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">S</td>
                  <td className="p-2.5">44"</td>
                  <td className="p-2.5">27.5"</td>
                  <td className="p-2.5">21.0"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">M</td>
                  <td className="p-2.5">46"</td>
                  <td className="p-2.5">28.5"</td>
                  <td className="p-2.5">22.0"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">L</td>
                  <td className="p-2.5">48"</td>
                  <td className="p-2.5">29.5"</td>
                  <td className="p-2.5">23.0"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#003F25]">XL</td>
                  <td className="p-2.5">50"</td>
                  <td className="p-2.5">30.5"</td>
                  <td className="p-2.5">24.0"</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-3 border border-[var(--tonto-rule)] text-sm text-[#4c5b50]">
          <strong className="text-[#003F25]">Care Note:</strong> Individual thrift and surplus items can vary by 0.5–1 inch due to specialized wash treatments. For custom flat measurements of any piece, use the "Ask about this piece" button.
        </div>
      </div>
    </div>,
    document.body
  );
}
