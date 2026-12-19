import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  DEPARTMENTS,
  getDepartmentNavLabel,
  getDepartmentTitle,
} from '../data/departments';

export const TopBar: React.FC = () => {
  const { pathname } = useLocation();
  const { lang, t, switchLanguage, localizedPath } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const homeTarget = localizedPath('/');
  const academyTarget = localizedPath('/academy');
  const methodologyTarget = localizedPath('/methodology');

  return (
    <header className="bg-[#FAF9F6] border-b border-[#E3E0D8]">
      <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to={homeTarget}
          className="text-lg font-bold tracking-tight text-[#122D4A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C]"
        >
          {t.brand.wordmark}
        </Link>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label={t.nav.ariaLabel}
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-[#4A5E73]"
        >
          <Link
            to={homeTarget}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] ${
              pathname === homeTarget
                ? 'text-[#122D4A] font-semibold border-b-2 border-[#C89B3C]'
                : 'hover:text-[#122D4A] hover:underline underline-offset-4'
            }`}
          >
            {t.nav.home}
          </Link>

          {DEPARTMENTS.map((dept) => {
            const target = localizedPath(`/departments/${dept.slug}`);
            const active = pathname === target || pathname.startsWith(`${target}/`);
            return (
              <Link
                key={dept.id}
                to={target}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] ${
                  active
                    ? 'text-[#122D4A] font-semibold border-b-2 border-[#C89B3C]'
                    : 'hover:text-[#122D4A] hover:underline underline-offset-4'
                }`}
              >
                {getDepartmentNavLabel(dept, lang)}
              </Link>
            );
          })}

          <Link
            to={academyTarget}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] ${
              pathname === academyTarget || pathname.startsWith(`${academyTarget}/`)
                ? 'text-[#122D4A] font-semibold border-b-2 border-[#C89B3C]'
                : 'hover:text-[#122D4A] hover:underline underline-offset-4'
            }`}
          >
            {lang === 'ar' ? 'الأكاديمية' : 'Academy'}
          </Link>

          <Link
            to={methodologyTarget}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C] ${
              pathname === methodologyTarget
                ? 'text-[#122D4A] font-semibold border-b-2 border-[#C89B3C]'
                : 'hover:text-[#122D4A] hover:underline underline-offset-4'
            }`}
          >
            {t.nav.methodology}
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action (Language Switcher) + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => switchLanguage()}
            aria-label={t.nav.switchLangAria}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#122D4A] hover:bg-[#0D2136] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
          >
            {t.nav.switchLangLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#E3E0D8] text-[#122D4A] bg-white hover:bg-[#F3F1EC] transition-colors focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label={t.nav.mobileAriaLabel}
          className="lg:hidden border-t border-[#E3E0D8] bg-white px-6 py-4 flex flex-col gap-3"
        >
          <Link
            to={homeTarget}
            onClick={() => setMobileOpen(false)}
            className={`py-2 text-sm font-medium ${
              pathname === homeTarget ? 'text-[#122D4A] font-semibold' : 'text-[#4A5E73]'
            }`}
          >
            {t.nav.home}
          </Link>
          {DEPARTMENTS.map((dept) => {
            const target = localizedPath(`/departments/${dept.slug}`);
            const active = pathname === target || pathname.startsWith(`${target}/`);
            return (
              <Link
                key={dept.id}
                to={target}
                onClick={() => setMobileOpen(false)}
                className={`py-2 text-sm font-medium ${
                  active ? 'text-[#122D4A] font-semibold' : 'text-[#4A5E73]'
                }`}
              >
                {dept.index}. {getDepartmentTitle(dept, lang)}
              </Link>
            );
          })}
          <Link
            to={academyTarget}
            onClick={() => setMobileOpen(false)}
            className={`py-2 text-sm font-medium border-t border-[#EFECE4] pt-3 ${
              pathname === academyTarget || pathname.startsWith(`${academyTarget}/`)
                ? 'text-[#122D4A] font-semibold'
                : 'text-[#4A5E73]'
            }`}
          >
            {lang === 'ar' ? 'الأكاديمية المرجعية' : 'Digital Academy'}
          </Link>
          <Link
            to={methodologyTarget}
            onClick={() => setMobileOpen(false)}
            className={`py-2 text-sm font-medium border-t border-[#EFECE4] pt-3 ${
              pathname === methodologyTarget
                ? 'text-[#122D4A] font-semibold'
                : 'text-[#4A5E73]'
            }`}
          >
            {t.nav.methodology}
          </Link>
        </nav>
      )}
    </header>
  );
};
