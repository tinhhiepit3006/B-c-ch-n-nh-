import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App error boundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#F7EBD5] px-6 text-center text-[#3B251B]">
          <div className="max-w-sm rounded-2xl border-2 border-[#3B251B] bg-[#FFFCF5] p-6 shadow-[0_6px_0_rgba(59,37,27,0.2)]">
            <h1 className="font-display text-xl font-bold">Có lỗi nhỏ xảy ra</h1>
            <p className="mt-2 text-sm text-[#6A4A35]">
              Không thể tải dữ liệu lúc này. Bạn hãy thử tải lại trang nhé.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xl border-2 border-[#3B251B] bg-[#C85E54] px-5 text-sm font-semibold text-[#FFFDF8] shadow-[0_3px_0_#3B251B] transition hover:bg-[#D46B60]"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
