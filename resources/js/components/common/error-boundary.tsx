import { Component } from 'react';
import type { ReactNode } from 'react';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallback: (error: Error, retry: () => void) => ReactNode;
}

interface ErrorBoundaryState {
    error: Error | null;
}

/** Reset it from outside by changing its `key`. */
export class ErrorBoundary extends Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = { error: null };

    static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
        return {
            error: error instanceof Error ? error : new Error(String(error)),
        };
    }

    retry = () => this.setState({ error: null });

    render() {
        const { error } = this.state;

        return error
            ? this.props.fallback(error, this.retry)
            : this.props.children;
    }
}
