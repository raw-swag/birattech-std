import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createId } from '@shared/ids';
import { ErrorState } from '../design-system';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorId: string;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorId: '',
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorId: createId(),
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.state.errorId}]`, error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6">
          <ErrorState
            title="View failed to render"
            message={this.state.message}
            errorId={this.state.errorId}
            onRetry={() => this.setState({ hasError: false, errorId: '', message: '' })}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
