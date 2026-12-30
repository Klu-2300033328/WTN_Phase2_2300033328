import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import { day } from '../services/api';
import {
  BrandLogo,
  IconChevronDown,
  IconHeart,
  IconCart,
  IconSearch,
  IconUser,
  IconClose,
  IconTrash,
  IconArrowRight,
} from '../components/Icons';
import { Cover, Toast } from '../components/ui';

function CartDrawer() {
  const { db, cart, cartOpen, setCartOpen, updateCartQty, removeFromCart, clearCart, notify } = useApp();
  if (!cartOpen) return null;

  const rows = cart
    .map((item) => ({ ...item, book: db.books.find((b) => b.id === item.bookId) }))
    .filter((r) => r.book);
  const total = rows.reduce((s, r) => s + r.book.price * r.qty, 0);

  return (
    <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Shopping cart">
        <div className="drawer-head">
          <h2>Your Cart ({rows.reduce((s, r) => s + r.qty, 0)})</h2>
          <button className="icon-circle" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <IconClose size={18} />
          </button>
        </div>

        <div className="drawer-items">
          {!rows.length && (
            <div style={{ textAlign: 'center', padding: '42px 16px', color: 'var(--muted)' }}>
              <p style={{ margin: '0 0 14px' }}>Your cart is empty.</p>
              <Link to="/books" className="btn-orange" onClick={() => setCartOpen(false)}>
                Explore Books <IconArrowRight size={16} />
              </Link>
            </div>
          )}
          {rows.map(({ book, qty }) => (
            <div key={book.id} className="cart-item">
              <Link to={`/books/${book.id}`} className="cart-item-img" onClick={() => setCartOpen(false)}>
                <Cover book={book} />
              </Link>
              <div className="cart-item-info">
                <strong>{book.title}</strong>
                <small>{book.author}</small>
                <div className="qty-stepper">
                  <button onClick={() => updateCartQty(book.id, qty - 1)} aria-label="Decrease quantity">−</button>
                  <span>{qty}</span>
                  <button onClick={() => updateCartQty(book.id, qty + 1)} aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div style={{ textAlign: 'right', display: 'grid', gap: 10, justifyItems: 'end' }}>
                <span className="cart-item-price">₹{book.price * qty}</span>
                <button
                  onClick={() => removeFromCart(book.id)}
                  style={{ border: 0, background: 'transparent', color: '#9ca3af', padding: 4 }}
                  aria-label={`Remove ${book.title}`}
                >
                  <IconTrash size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {rows.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-total">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>
            <button
              className="btn-orange"
              style={{ width: '100%' }}
              onClick={() => {
                clearCart();
                setCartOpen(false);
                notify('Demo order placed! Thank you for shopping with BookNest.', 'success');
              }}
            >
              Proceed to Checkout <IconArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PublicLayout() {
  const { db, user, logout, wishlist, cartCount, setCartOpen, toast, dismissToast } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === '/';
  const [catOpen, setCatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navQ, setNavQ] = useState('');
  const catRef = useRef();
  const menuRef = useRef();

  const categories = [
    ...new Set([
      ...(db.categories || []).map((c) => c.name),
      ...db.books.map((b) => b.category).filter(Boolean),
    ]),
  ].sort((a, b) => a.localeCompare(b));

  useEffect(() => {
    const onDoc = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const handleNavSearch = (e) => {
    e.preventDefault();
    const q = navQ.trim();
    navigate(q ? `/books?q=${encodeURIComponent(q)}` : '/books');
  };

  const initials = user
    ? (user.name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?'
    : '';

  return (
    <div className={`site-shell ${isHome ? 'site-shell-home' : ''}`}>
      <div className={`top-nav-wrap ${isHome ? 'over-hero' : ''}`}>
        <header className="top-nav">
          <Link to="/" aria-label="BookNest home">
            <BrandLogo />
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {user ? (
              <>
                <NavLink to="/books" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Books
                </NavLink>
                <div className="nav-dropdown-wrap" ref={catRef}>
                  <button
                    type="button"
                    className="nav-link"
                    onClick={() => setCatOpen((v) => !v)}
                    aria-expanded={catOpen}
                  >
                    Categories <IconChevronDown />
                  </button>
                  {catOpen && (
                    <div className="nav-dropdown">
                      <Link to="/books" onClick={() => setCatOpen(false)}>All Categories</Link>
                      {categories.map((c) => (
                        <Link key={c} to={`/books?category=${encodeURIComponent(c)}`} onClick={() => setCatOpen(false)}>
                          {c}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <NavLink to={`/${user.role}/dashboard`} className="nav-link">
                  Dashboard
                </NavLink>
                <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  About
                </NavLink>
                <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Contact
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Home
                </NavLink>
                <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  About
                </NavLink>
                <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Contact
                </NavLink>
              </>
            )}
          </nav>

          <div className="nav-right">
            {user && (
              <>
                <form className="nav-search" onSubmit={handleNavSearch}>
                  <IconSearch size={16} />
                  <input
                    value={navQ}
                    onChange={(e) => setNavQ(e.target.value)}
                    placeholder="Search books..."
                    aria-label="Search books"
                  />
                </form>

                <Link to="/wishlist" className="icon-circle" aria-label="Wishlist">
                  <IconHeart size={18} />
                  {wishlist.length > 0 && <span className="badge-dot">{wishlist.length}</span>}
                </Link>

                <button
                  type="button"
                  className="icon-circle"
                  onClick={() => setCartOpen(true)}
                  aria-label="Open cart"
                >
                  <IconCart size={18} />
                  {cartCount > 0 && <span className="badge-dot">{cartCount}</span>}
                </button>
              </>
            )}

            {user ? (
              <div className="avatar-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="avatar-btn"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account menu"
                >
                  {initials}
                </button>
                {menuOpen && (
                  <div className="user-menu">
                    <div className="user-menu-head">
                      <strong>{user.name}</strong>
                      <span>{user.role} account</span>
                    </div>
                    <Link to="/books" onClick={() => setMenuOpen(false)}>All Books</Link>
                    <Link to={`/${user.role}/dashboard`} onClick={() => setMenuOpen(false)}>
                      {user.role ? user.role[0].toUpperCase() + user.role.slice(1) : 'User'} Dashboard
                    </Link>
                    <Link to={`/${user.role}/profile`} onClick={() => setMenuOpen(false)}>My Profile</Link>
                    <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Saved Wishlist</Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setCartOpen(true);
                      }}
                    >
                      Open Cart ({cartCount})
                    </button>
                    <button
                      type="button"
                      className="logout-item"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                    >
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="signin-pill">
                <IconUser size={16} /> Sign In
              </Link>
            )}
          </div>
        </header>
      </div>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>

      {!isHome && (
        <footer className="site-footer">
          <div className="footer-inner">
            <BrandLogo />
            <div className="footer-links">
              <Link to="/books">Explore</Link>
              <Link to="/sellers">Sellers</Link>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <span>© 2026 BookNest · Library Management System</span>
          </div>
        </footer>
      )}

      <CartDrawer />
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
}

const MENU_LABELS = {
  dashboard: 'Dashboard',
  books: 'Books',
  categories: 'Categories',
  authors: 'Authors',
  issue: 'Issue Books',
  requests: 'Loan Requests',
  transactions: 'Return Books',
  borrowed: 'Borrowed Books',
  reservations: 'Reservations',
  history: 'History',
  records: 'All Records',
  fines: 'Fines',
  reports: 'Library Reports',
  analytics: 'Analytics',
  notifications: 'Notifications',
  users: 'All Users',
  librarians: 'Librarians',
  students: 'Students',
  settings: 'Settings',
  profile: 'Profile',
};

const menus = {
  student: ['dashboard', 'books', 'borrowed', 'reservations', 'history', 'fines', 'notifications', 'profile'],
  librarian: ['dashboard', 'books', 'categories', 'authors', 'issue', 'requests', 'transactions', 'reservations', 'fines', 'reports', 'students', 'profile'],
  admin: ['dashboard', 'users', 'librarians', 'students', 'books', 'categories', 'issue', 'requests', 'transactions', 'reservations', 'records', 'fines', 'reports', 'analytics', 'settings', 'profile'],
};

export function Portal({ role }) {
  const { db, user, logout, toast, dismissToast, available } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}/dashboard`} replace />;

  const isStudent = role === 'student';
  const relevantLoans = db.loans.filter((l) => !isStudent || l.userId === user.id);
  const badges = {
    requests: isStudent ? 0 : relevantLoans.filter((l) => l.status === 'requested').length,
    reservations: relevantLoans.filter((l) => l.status === 'reserved').length,
    transactions: isStudent ? 0 : relevantLoans.filter((l) => l.status === 'issued' && l.due && l.due < day()).length,
    notifications: isStudent
      ? relevantLoans.filter(
          (l) =>
            (l.status === 'issued' && l.due && l.due <= day(3)) ||
            (l.status === 'reserved' && available(db.books.find((b) => b.id === l.bookId)) > 0)
        ).length
      : 0,
  };

  return (
    <div className="portal">
      <aside>
        <Link to="/">
          <BrandLogo />
        </Link>
        <div className="portal-role-chip">{role} portal</div>
        <div className="portal-links">
          <Link to="/books">← Back to Library</Link>
          {menus[role].map((m) => (
            <NavLink key={m} to={`/${role}/${m}`} className="portal-nav-item">
              <span>{MENU_LABELS[m] || m}</span>
              {badges[m] > 0 && <span className="nav-count-pill">{badges[m]}</span>}
            </NavLink>
          ))}
        </div>
        <button className="logout-btn" onClick={logout}>Log out</button>
      </aside>
      <div className="portal-main">
        <div className="portal-topbar">
          <span>
            Signed in as <strong>{user.name}</strong>{' '}
            <span className="status-badge tone-role">{user.role}</span>
          </span>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className="topbar-policy">
              Loan: {db.settings?.loanDays ?? 14}d · Fine: ₹{db.settings?.finePerDay ?? 5}/day
            </span>
            <Link to="/books" className="view-all-link">Browse Books →</Link>
          </div>
        </div>
        <Outlet />
      </div>
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
}
