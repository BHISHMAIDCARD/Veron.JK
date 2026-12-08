import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readableMessage = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        if (parsed.error.includes('Quota exceeded')) {
          readableMessage =
            'Daily database quota reached. Quotas reset at midnight Pacific time. Please try again later.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          readableMessage =
            'Your session does not have permission to perform this action. Please sign in again and retry.';
        } else {
          readableMessage = parsed.error;
        }
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, errorMessage: readableMessage };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.hash = '#/';
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F5] text-[#111111] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E5E0] p-10 text-center space-y-6">
            <p className="text-xs tracking-[0.2em] text-[#5C5C56]">VÉRON ATELIER</p>
            <h1 className="font-editorial text-3xl font-medium">We encountered an interruption</h1>
            <p className="text-sm text-[#5C5C56] leading-relaxed">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full py-3 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              RETURN TO STOREFRONT
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
