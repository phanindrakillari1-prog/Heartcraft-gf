import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Something went wrong while loading this letter.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#210b2e] px-6 text-center text-[#f3e8ff]">
          <div className="max-w-sm rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-md">
            <h1 className="font-display text-2xl font-semibold">We hit a little snag</h1>
            <p className="mt-2 text-sm text-[#e9d5ff]/85">
              Please refresh the page to try opening the letter again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[44px] rounded-full bg-[#f3e8ff] px-6 py-2.5 text-sm font-medium text-[#2e1042] transition-opacity hover:opacity-90"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
