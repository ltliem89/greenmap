import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export class MapErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally omit logging location or state payloads
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="w-full min-h-[300px] bg-slate-100 hatch-locked border border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-3"
          role="alert"
        >
          <AlertTriangle className="w-8 h-8 text-slate-700" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-slate-900">
            {this.props.fallbackTitle ?? 'Bản đồ tương tác chưa tải được'}
          </h3>
          <p className="text-sm text-slate-700 max-w-md leading-relaxed">
            Bạn vẫn có thể xem đầy đủ danh sách vùng nguy cơ mô phỏng dạng chữ bên dưới.
            Bản đồ nền: © OpenStreetMap contributors.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Thử tải lại bản đồ
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
