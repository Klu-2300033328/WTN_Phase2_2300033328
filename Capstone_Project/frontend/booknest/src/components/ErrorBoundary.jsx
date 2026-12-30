import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('BookNest UI error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 32,
          background: 'var(--bg, #fff8f2)',
          color: 'var(--ink, #111827)',
          textAlign: 'center',
        }}
      >
        <div className="soft-card" style={{ maxWidth: 480 }}>
          <h2 style={{ margin: '0 0 8px' }}>Something went wrong</h2>
          <p style={{ margin: '0 0 18px', color: 'var(--muted, #6b7280)' }}>
            BookNest ran into an unexpected error while rendering this screen. You can reload the page or return home.
          </p>
          <p
            style={{
              margin: '0 0 18px',
              padding: '10px 12px',
              borderRadius: 10,
              background: '#fef2f2',
              color: '#991b1b',
              fontSize: '0.84rem',
              textAlign: 'left',
              wordBreak: 'break-word',
            }}
          >
            {this.state.error?.message || 'Unexpected rendering error'}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-orange" onClick={() => window.location.reload()}>
              Reload Page
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                this.setState({ error: null });
                window.location.href = '/';
              }}
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}
