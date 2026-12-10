import React, { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Check, Code2, Copy } from 'lucide-react';

export interface LatexMathProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Renders publication-grade mathematical notation via KaTeX in strict LTR isolation
 * with horizontal scroll safety for mobile viewports and RTL layouts.
 */
export const LatexMath: React.FC<LatexMathProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        output: 'htmlAndMathml',
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!html) {
    return (
      <code dir="ltr" className={`font-mono-num text-xs text-[#0B5394] ${className}`}>
        {latex}
      </code>
    );
  }

  return (
    <span
      dir="ltr"
      className={`${
        displayMode
          ? 'block w-full overflow-x-auto py-1 text-[#0B5394] text-center'
          : 'inline-block align-middle text-[#0B5394]'
      } ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export interface LatexEquationBoxProps {
  title?: string;
  latex: string;
  plainFormula?: string;
  caption?: string;
  isAr?: boolean;
}

/**
 * Architectural equation container pairing rendered KaTeX notation with an optional
 * raw TeX / copy toggle for engineering transparency.
 */
export const LatexEquationBox: React.FC<LatexEquationBoxProps> = ({
  title,
  latex,
  plainFormula,
  caption,
  isAr = false,
}) => {
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-[#FAF9F6] border border-[#E3E0D8] p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title ? (
          <div className="text-xs font-bold text-[#122D4A]">{title}</div>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-mono-num font-semibold border border-[#E3E0D8] bg-white text-[#4A5E73] hover:border-[#122D4A] hover:text-[#122D4A] transition-colors"
            title={isAr ? 'عرض صيغة LaTeX المصدرية' : 'Toggle raw LaTeX source'}
          >
            <Code2 className="w-3 h-3" />
            <span>{showSource ? (isAr ? 'عرض LaTeX' : 'Rendered') : 'TeX'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold border border-[#E3E0D8] bg-white text-[#4A5E73] hover:border-[#122D4A] hover:text-[#122D4A] transition-colors"
            title={isAr ? 'نسخ كود LaTeX' : 'Copy LaTeX string'}
          >
            {copied ? (
              <Check className="w-3 h-3 text-[#137333]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E3E0D8] px-3.5 py-2.5 overflow-x-auto">
        {showSource ? (
          <pre
            dir="ltr"
            className="font-mono-num text-xs text-[#122D4A] whitespace-pre-wrap"
          >
            {latex}
            {plainFormula && plainFormula !== latex ? `\n// ${plainFormula}` : ''}
          </pre>
        ) : (
          <LatexMath latex={latex} displayMode className="text-sm sm:text-base" />
        )}
      </div>

      {caption && (
        <p className="text-[11.5px] text-[#4A5E73] leading-relaxed">{caption}</p>
      )}
    </div>
  );
};

export default LatexMath;
