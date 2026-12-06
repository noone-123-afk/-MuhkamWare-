import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected error',
    };
  }

  render() {
    if (this.state.hasError) {
      const isArabic =
        typeof document !== 'undefined' && document.documentElement.lang === 'ar';
      return (
        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          className="min-h-screen bg-[#FAF9F6] text-[#122D4A] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#E3E0D8] p-8">
            <h1 className="text-xl font-bold mb-3">
              {isArabic ? 'حدث خطأ غير متوقع' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#4A5E73] mb-6 leading-relaxed">
              {isArabic
                ? 'تعذر إكمال العملية الحالية. يمكنك إعادة تحميل الصفحة والمحاولة مجدداً.'
                : 'We could not complete the current operation. Please reload the page and try again.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold bg-[#122D4A] text-white hover:bg-[#0D2136] transition-colors"
            >
              {isArabic ? 'إعادة تحميل الصفحة' : 'Reload Page'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
