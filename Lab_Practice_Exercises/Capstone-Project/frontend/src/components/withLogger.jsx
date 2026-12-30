import { useEffect } from 'react';

/** Higher Order Component (Day 19) that logs mount and prop updates. */
export default function withLogger(WrappedComponent, label = WrappedComponent.name) {
  return function LoggedComponent(props) {
    useEffect(() => {
      console.log(`[withLogger] Mounted: ${label}`);
      return () => console.log(`[withLogger] Unmounted: ${label}`);
    }, []);
    return (
      <div style={{ borderLeft: '3px solid #38bdf8', paddingLeft: 12 }}>
        <small className="muted">HOC: withLogger({label})</small>
        <WrappedComponent {...props} />
      </div>
    );
  };
}
