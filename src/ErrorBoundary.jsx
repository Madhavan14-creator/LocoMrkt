import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, componentStack: "" };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ componentStack: info?.componentStack || "" });
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: "sans-serif" }}>
          <h2>Store page failed to render</h2>
          <p>{this.state.error.message}</p>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
            {this.state.componentStack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
