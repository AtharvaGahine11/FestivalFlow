import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ margin: '24px', borderColor: 'var(--danger)' }}>
          <h2 style={{ marginTop: 0, color: 'var(--danger)' }}>Something went wrong</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
            {this.state.error?.message || 'Unexpected rendering error.'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
