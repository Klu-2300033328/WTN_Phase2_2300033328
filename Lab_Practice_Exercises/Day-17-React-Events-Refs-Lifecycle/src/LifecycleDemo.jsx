import React, { Component, useEffect, useState } from 'react';

/** Class Lifecycle Demo (Day 17) */
export class ClassLifecycleDemo extends Component {
  constructor(props) {
    super(props);
    this.state = { ticks: 0 };
  }
  componentDidMount() {
    console.log('[ClassLifecycle] componentDidMount');
    this.timer = setInterval(() => this.setState(s => ({ ticks: s.ticks + 1 })), 3000);
  }
  componentDidUpdate(_, prevState) {
    if (prevState.ticks !== this.state.ticks) {
      console.log('[ClassLifecycle] componentDidUpdate:', this.state.ticks);
    }
  }
  componentWillUnmount() {
    console.log('[ClassLifecycle] componentWillUnmount');
    clearInterval(this.timer);
  }
  render() {
    return <p className="muted">Class lifecycle ticks: <strong>{this.state.ticks}</strong></p>;
  }
}

/** Hook Equivalent Demo (Day 17) */
export function EffectLifecycleDemo() {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    console.log('[useEffect] mounted');
    const id = setInterval(() => setTicks(t => t + 1), 3000);
    return () => { console.log('[useEffect] cleanup'); clearInterval(id); };
  }, []);
  return <p className="muted">useEffect ticks: <strong>{ticks}</strong></p>;
}
