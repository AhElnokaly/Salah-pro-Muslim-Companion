import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  props: Props;
  state: State;

  constructor(props: Props) {
    super(props);
    this.props = props;
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Caught unhandled React error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-page flex flex-col items-center justify-center p-6 text-center space-y-4" dir="rtl">
          <div className="w-16 h-16 bg-danger/12 text-danger rounded-2xl flex items-center justify-center border border-danger/30">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h2 className="text-xl font-black text-text-primary">حدث خطأ غير متوقع</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              نأسف لحدوث هذا الخطأ. يمكنك إعادة تحميل التطبيق لاستئناف عرض مواقيت الصلاة والأذكار.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-sm transition-colors cursor-pointer flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>إعادة تحميل التطبيق</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
