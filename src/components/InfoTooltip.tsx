import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
  label?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text, label }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center align-middle ms-1"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={label || text}
        className="inline-flex items-center justify-center w-4 h-4 text-[#5A6B7C] hover:text-[#122D4A] focus:outline-none focus:text-[#122D4A] transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full start-1/2 -translate-x-1/2 mb-2 z-40 w-64 px-3 py-2 text-[11px] leading-relaxed font-normal text-white bg-[#122D4A] border border-[#0D2136] shadow-lg pointer-events-none text-start"
        >
          {text}
        </span>
      )}
    </span>
  );
};

export default InfoTooltip;
