import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '' }) => {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4F2EC] border border-[#E2DFD6] p-8 text-center ${className}`}
      >
        <span className="text-3xl font-bold text-[#122D4A]">
          {t.brand.wordmark}
        </span>
        <span className="font-latin text-lg font-semibold text-[#122D4A] mt-1 tracking-tight">
          {t.brand.secondaryWordmark}
        </span>
        <span className="text-xs text-[#5A6B7C] mt-3">
          {t.brand.tagline}
        </span>
      </div>
    );
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/aistudio/watermarked_img_12644266827371053693_d1d78025.webp`}
      alt={t.brand.logoAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
};
