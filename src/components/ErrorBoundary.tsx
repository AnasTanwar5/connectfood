import React from "react";

type ErrorBoundaryState = { hasError: boolean; error?: Error };

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("App crashed:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Something went wrong.</h1>
          {this.state.error && (
            <pre style={{ whiteSpace: "pre-wrap", marginTop: 12 }}>
              {this.state.error.message}
            </pre>
          )}
          <p style={{ marginTop: 12 }}>Check the browser console for details.</p>
        </div>
      );
    }
    return this.props.children as React.ReactNode;
  }
}


