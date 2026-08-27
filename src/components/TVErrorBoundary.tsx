import { Component, ReactNode, ErrorInfo } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class TVErrorBoundary extends Component<Props, State> {
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[NEXA TV ErrorBoundary Caught]:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 m-6 bg-slate-900/90 border border-rose-500/50 rounded-3xl text-center max-w-2xl mx-auto shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
            <AlertCircle size={36} />
          </div>
          <h3 className="text-2xl font-bold text-slate-100 mb-2">
            {this.props.fallbackTitle || 'Display Section Recovery'}
          </h3>
          <p className="text-sm text-slate-400 mb-4 max-w-md">
            A temporary rendering glitch occurred in this section. The rest of NEXA MUSIC is still operational.
          </p>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-rose-400 text-xs font-mono mb-6 max-w-full overflow-hidden text-ellipsis">
            {this.state.error?.message || 'Unknown view exception'}
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl text-sm transition shadow-lg tv-card-focus"
          >
            <RefreshCw size={18} />
            <span>Retry Section</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
