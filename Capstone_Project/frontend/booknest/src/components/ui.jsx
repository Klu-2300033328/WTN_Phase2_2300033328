import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import { dueMeta } from '../services/api';
import { IconHeart, IconStar, IconCart, IconClose, IconBookmark } from './Icons';

export const StatusBadge = ({ status, label }) => {
  const s = String(status || '').toLowerCase();
  const text = label || (s ? s[0].toUpperCase() + s.slice(1) : '—');
  return <span className={`status-badge tone-${s}`}>{text}</span>;
};

export const DueBadge = ({ loan }) => {
  const meta = dueMeta(loan);
  return (
    <span className={`status-badge due-${meta.tone}`} title={loan?.due ? `Due: ${loan.due}` : undefined}>
      {meta.label}
    </span>
  );
};

export const FieldError = ({ message }) =>
  message ? (
    <span className="field-error" role="alert">
      {message}
    </span>
  ) : null;

export const AlertBanner = ({ type = 'error', message, onClose }) =>
  message ? (
    <div className={`alert-banner alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{message}</span>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss message">
          <IconClose size={14} />
        </button>
      )}
    </div>
  ) : null;

export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;
  const msg = typeof toast === 'string' ? toast : toast.message;
  const type = typeof toast === 'string' ? 'info' : toast.type || 'info';
  return (
    <div className={`toast toast-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{msg}</span>
      {onClose && (
        <button type="button" className="toast-close" onClick={onClose} aria-label="Close notification">
          <IconClose size={14} />
        </button>
      )}
    </div>
  );
};

export const ConfirmDialog = ({
  open,
  title = 'Please confirm',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={busy ? undefined : onCancel}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-circle" onClick={onCancel} disabled={busy} aria-label="Close dialog">
            <IconClose size={16} />
          </button>
        </div>
        <div className="modal-body">{message}</div>
        <div className="modal-actions">
          <button type="button" className="btn-outline" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? 'btn-danger' : 'btn-orange'}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Stats = ({ items }) => (
  <div className="stats">
    {items.map((item) => {
      const [label, v, hint, tone] = item;
      return (
        <div key={label} className={tone ? `stat-tone-${tone}` : ''}>
          <b>{v}</b>
          <span className="stat-label">{label}</span>
          {hint && <small className="stat-hint">{hint}</small>}
        </div>
      );
    })}
  </div>
);

export const Table = ({ head, rows, emptyMessage = 'Nothing here yet.' }) =>
  rows.length ? (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className="empty-state">{emptyMessage}</div>
  );

export function Cover({ book }) {
  if (book.cover) {
    return <img src={book.cover} alt={book.title} loading="lazy" />;
  }
  if (book.theme === 'navy-gold') {
    return (
      <div
        className="styled-cover"
        style={{
          background: 'linear-gradient(155deg, #1b2f57 0%, #0f1f3d 100%)',
          borderLeft: '6px solid #091326',
          padding: '18px 14px',
          textAlign: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ width: '60%', height: 2, background: '#fbbf24', borderRadius: 2, opacity: 0.9 }} />
        <div>
          <div style={{ fontSize: '0.68rem', letterSpacing: '0.1em', color: '#fbbf24', textTransform: 'uppercase', marginBottom: 6 }}>
            Classic Edition
          </div>
          <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#fff', lineHeight: 1.25 }}>{book.title}</div>
        </div>
        <small style={{ color: '#dbeafe', fontSize: '0.72rem' }}>{book.author}</small>
      </div>
    );
  }
  return (
    <div className={'styled-cover c' + (book.id % 4)}>
      <span>{book.title}</span>
      <small>{book.author}</small>
    </div>
  );
}

export function SimilarBookCard({ book }) {
  const { wishlist, toggleWishlist, available } = useApp();
  const saved = wishlist.includes(book.id);
  const avail = available(book);

  return (
    <div className="book-card">
      <Link to={`/books/${book.id}`} className="book-card-thumb" aria-label={book.title}>
        <Cover book={book} />
      </Link>
      <div className="book-card-body">
        <div>
          <Link to={`/books/${book.id}`}>
            <h3 className="book-card-title">{book.title}</h3>
          </Link>
          <div className="book-card-author">{book.author}</div>
          <div className="book-card-rating">
            <IconStar size={14} /> {book.rating || 4.5}{' '}
            <span>· {avail > 0 ? `${avail} avail` : 'Unavailable'}</span>
          </div>
        </div>
        <div className="book-card-foot">
          <div className="book-card-price">
            <strong>₹{book.price || 399}</strong>
            {book.mrp && <s>₹{book.mrp}</s>}
          </div>
          <button
            type="button"
            className="wish-mini"
            onClick={() => toggleWishlist(book.id)}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <IconHeart size={15} filled={saved} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Catalogue({
  base = '/books',
  limit,
  initialQuery = '',
  initialAuthor = '',
  initialCat = '',
  initialFilter = '',
}) {
  const { db, user, available, borrow, addToCart, wishlist, toggleWishlist } = useApp();
  const [q, setQ] = useState(initialQuery);
  const [author, setAuthor] = useState(initialAuthor);
  const [cat, setCat] = useState(initialCat);
  const [filter, setFilter] = useState(initialFilter);
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('featured');

  const categories = useMemo(() => {
    const names = new Set([
      ...(db.categories || []).map((c) => c.name),
      ...db.books.map((b) => b.category).filter(Boolean),
    ]);
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [db.categories, db.books]);

  const myActiveLoanByBook = useMemo(() => {
    if (!user || user.role !== 'student') return {};
    const map = {};
    for (const l of db.loans) {
      if (l.userId === user.id && ['issued', 'requested', 'reserved'].includes(l.status)) {
        map[l.bookId] = l;
      }
    }
    return map;
  }, [db.loans, user]);

  const filtered = useMemo(() => {
    const list = db.books.filter((b) => {
      const hay = `${b.title} ${b.subtitle || ''} ${b.author} ${b.isbn} ${b.category} ${b.description || ''}`.toLowerCase();
      const matchQ = !q.trim() || hay.includes(q.trim().toLowerCase());
      const matchAuthor = !author.trim() || (b.author || '').toLowerCase().includes(author.trim().toLowerCase());
      const matchCat = !cat || b.category === cat;
      const matchFilter = !filter || (b.tags && b.tags.includes(filter));
      const avail = available(b);
      const matchAvail =
        availability === 'all' ||
        (availability === 'available' && avail > 0) ||
        (availability === 'out' && avail === 0);
      return matchQ && matchAuthor && matchCat && matchFilter && matchAvail;
    });

    const sorted = [...list];
    if (sort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'rating') sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === 'price-asc') sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sort === 'price-desc') sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sort === 'available') sorted.sort((a, b) => available(b) - available(a));
    else if (sort === 'newest') sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
    return limit ? sorted.slice(0, limit) : sorted;
  }, [db.books, q, author, cat, filter, availability, sort, limit, available]);

  const hasFilters = q || author || cat || filter || availability !== 'all' || sort !== 'featured';
  const clearFilters = () => {
    setQ('');
    setAuthor('');
    setCat('');
    setFilter('');
    setAvailability('all');
    setSort('featured');
  };

  return (
    <>
      {!limit && (
        <>
          <div className="filter-bar">
            <input
              aria-label="Search keyword or ISBN"
              placeholder="Search title, subtitle, author, or ISBN..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <input
              aria-label="Filter by author"
              placeholder="Author..."
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              style={{ maxWidth: 180 }}
            />
            <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select aria-label="Availability" value={availability} onChange={(e) => setAvailability(e.target.value)}>
              <option value="all">All availability</option>
              <option value="available">Available now</option>
              <option value="out">Out of stock</option>
            </select>
            <select aria-label="Collection" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All collections</option>
              <option value="popular">Popular</option>
              <option value="rare">Rare Finds</option>
              <option value="deal">Best Deals</option>
            </select>
            <select aria-label="Sort books" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Sort: Featured</option>
              <option value="title">Title (A–Z)</option>
              <option value="rating">Highest Rated</option>
              <option value="available">Most Available</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Year</option>
            </select>
          </div>

          <div className="filter-meta">
            <span>
              Showing <strong>{filtered.length}</strong> of <strong>{db.books.length}</strong> books
            </span>
            {hasFilters && (
              <button type="button" className="link-btn" onClick={clearFilters}>
                Clear all filters
              </button>
            )}
          </div>
        </>
      )}

      <div className="catalog-grid">
        {filtered.map((b) => {
          const saved = wishlist.includes(b.id);
          const avail = available(b);
          const myLoan = myActiveLoanByBook[b.id];
          const availTone = avail === 0 ? 'out' : avail <= 1 ? 'low' : 'available';

          return (
            <div key={b.id} className="catalog-card">
              <Link to={`${base}/${b.id}`} className="catalog-thumb">
                <Cover book={b} />
                {b.badge && <span className="bestseller-badge">★ {b.badge}</span>}
              </Link>
              <div className="catalog-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="catalog-cat">{b.category}</span>
                  <span className={`avail-pill avail-${availTone}`}>
                    {avail > 0 ? `${avail}/${b.copies} avail` : 'Out of stock'}
                  </span>
                </div>
                <Link to={`${base}/${b.id}`}>
                  <h3 className="catalog-title">{b.title}</h3>
                </Link>
                <span className="catalog-author">{b.author}</span>
                <div className="book-card-rating">
                  <IconStar size={14} /> {b.rating || 4.5}{' '}
                  <span>
                    ({b.shortReviews || '12k'})
                    {b.reservedCount > 0 ? ` · ${b.reservedCount} reserved` : ''}
                  </span>
                </div>
                <div className="catalog-foot">
                  <div className="book-card-price">
                    <strong>₹{b.price || 399}</strong>
                    {b.mrp && <s>₹{b.mrp}</s>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="wish-mini"
                      onClick={() => toggleWishlist(b.id)}
                      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                    >
                      <IconHeart size={15} filled={saved} />
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-soft"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      onClick={() => addToCart(b.id, 1)}
                      title="Add to cart"
                    >
                      <IconCart size={13} />
                    </button>
                  </div>
                </div>
                {user?.role === 'student' && (
                  <div style={{ marginTop: 8 }}>
                    {myLoan ? (
                      <Link
                        to={`/student/${myLoan.status === 'reserved' ? 'reservations' : 'borrowed'}`}
                        className="portal-btn-block muted"
                      >
                        {myLoan.status === 'issued'
                          ? 'Currently Borrowed'
                          : myLoan.status === 'reserved'
                            ? 'Reserved (View Queue)'
                            : 'Request Pending'}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={`portal-btn-block ${avail > 0 ? '' : 'reserve'}`}
                        onClick={() => borrow(b)}
                      >
                        <IconBookmark size={14} /> {avail > 0 ? 'Borrow Copy' : 'Reserve Book'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!filtered.length && (
        <div className="empty-state">
          <p style={{ margin: '0 0 10px' }}>No books match your search criteria.</p>
          {hasFilters && (
            <button type="button" className="btn-outline" onClick={clearFilters}>
              Reset Filters
            </button>
          )}
        </div>
      )}
    </>
  );
}
