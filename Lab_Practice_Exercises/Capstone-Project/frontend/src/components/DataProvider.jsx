/** Render Props Component (Day 19). */
export default function DataProvider({ items, render }) {
  return <>{render(items)}</>;
}
