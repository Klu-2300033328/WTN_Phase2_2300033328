import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import { Catalogue, Cover, SimilarBookCard } from '../components/ui';
import {
  BrandLogo,
  OrangeSwoosh,
  IconSparkle,
  IconBook,
  IconShield,
  IconBolt,
  IconRefresh,
  IconArrowRight,
  IconUser,
  IconUserPlus,
  IconBookmark,
  IconSearch,
  IconStar,
  IconHeart,
  IconCart,
  IconMail,
  IconLock,
  IconEye,
  IconHome,
  IconCheckCircle,
  IconCalendar,
  IconGlobe,
  IconZoom,
  IconChevronLeft,
  IconChevronRight,
  IconLink,
  IconClose,
  IconGoogle,
  IconGitHub,
  IconApple,
} from '../components/Icons';

/* ===================== STEP 1: MINIMAL WELCOME PAGE ===================== */
export function Home() {
  const { user } = useApp();

  return (
    <div className="welcome-page">
      <img className="welcome-bg-img" src="/images/login-books.jpg" alt="" aria-hidden="true" />
      <div className="welcome-bg-scrim" aria-hidden="true" />
      <div className="welcome-dots" aria-hidden="true" />
      <div className="welcome-corner" aria-hidden="true" />

      <header className="welcome-nav">
        <Link to="/" aria-label="BookNest home">
          <BrandLogo size="lg" />
        </Link>
        <nav className="welcome-links" aria-label="Welcome navigation">
          <Link to="/" className="active">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>

      <main className="welcome-center">
        <h1 className="welcome-title">
          Your next great read
          <br />
          starts here. with <em>BookNest.</em>
        </h1>

        <p className="welcome-sub">
          Discover stories, ideas, and inspiration — all in one place.
        </p>

        <div className="welcome-actions">
          {user ? (
            <>
              <Link to="/books" className="btn-orange">
                Open Books Library <IconArrowRight size={18} />
              </Link>
              <Link to={`/${user.role}/dashboard`} className="btn-orange-outline">
                My Dashboard <IconArrowRight size={18} />
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-orange">
                Sign In <IconArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn-orange-outline">
                Create Account <IconArrowRight size={18} />
              </Link>
            </>
          )}
        </div>

        {!user && (
          <p className="welcome-footnote">
            Already part of BookNest?
            <Link to="/login">Sign in</Link>
          </p>
        )}
      </main>
    </div>
  );
}

/* ===================== 2. AUTH SPLIT SCREEN (IMAGE 2) ===================== */
export function Auth({ register = false }) {
  const { login, register: signUp, notify } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState(register ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    setMode(register ? 'register' : 'login');
    setErr('');
    setInfo('');
  }, [register]);

  const switchMode = (next) => {
    setMode(next);
    setErr('');
    setInfo('');
    navigate(next === 'register' ? '/register' : '/login', { replace: true });
  };

  const quickFill = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('demo123');
    setErr('');
    setInfo('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setInfo('');

    if (mode === 'register') {
      if (password !== confirm) return setErr('Passwords do not match.');
      if (password.length < 6) return setErr('Password must be at least 6 characters.');
    }
    try {
      const u = mode === 'register'
        ? await signUp({ name: name.trim(), studentId: studentId.trim(), department: department.trim(), email: email.trim(), password }, remember)
        : await login(email.trim(), password, remember);
      notify(`Welcome, ${u.name}!`);
      navigate('/books');
    } catch (error) {
      setErr(error.message);
    }
  };

  const socialClick = (provider) => {
    setInfo(`${provider} sign-in requires a backend OAuth server. Use email/password (or click a demo chip below).`);
  };

  const isReg = mode === 'register';

  return (
    <div className="auth-page">
      <img className="auth-bg-img" src="/images/login-books.jpg" alt="" aria-hidden="true" />
      <div className="auth-bg-overlay" aria-hidden="true" />
      <div className="auth-wave-top" aria-hidden="true" />
      <div className="auth-wave-corner" aria-hidden="true" />
      <div className="auth-dots" aria-hidden="true" />

      <div className="auth-container">
        <div className="auth-left">
          <Link to="/" className="auth-brand-link">
            <BrandLogo size="lg" />
          </Link>

          <h1 className="auth-headline">
            Welcome Back to
            <br />
            <span className="underline-word">
              <span className="brand-dark">Book</span>
              <span className="brand-orange">Nest</span>
              <OrangeSwoosh />
            </span>
          </h1>

          <p className="auth-sub">
            Sign in to continue your journey through millions of books. <span style={{ color: 'var(--orange)' }}>♡</span>
          </p>

          <div className="auth-perks">
            <div className="auth-perk">
              <span className="perk-icon"><IconBook size={18} /></span>
              Discover New Books
            </div>
            <div className="auth-perk">
              <span className="perk-icon"><IconStar size={17} /></span>
              Save Your Favorites
            </div>
            <div className="auth-perk">
              <span className="perk-icon"><IconCart size={17} /></span>
              Shop with Confidence
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!isReg}
              className={`auth-tab ${!isReg ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              <IconUser size={16} /> Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isReg}
              className={`auth-tab ${isReg ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              <IconUserPlus size={16} /> Sign Up
            </button>
          </div>

          <h2 className="auth-card-title">{isReg ? 'Create Account ✨' : 'Hello Again! 👋'}</h2>
          <p className="auth-card-sub">
            {isReg ? 'Join BookNest and start building your shelf' : 'Sign in to your BookNest account'}
          </p>

          <form className="auth-form" onSubmit={submit}>
            {isReg && (
              <>
                <div className="input-group">
                  <span className="leading"><IconUser size={17} /></span>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="auth-row-split">
                  <div className="input-group">
                    <span className="leading"><IconBookmark size={16} /></span>
                    <input
                      type="text"
                      placeholder="Student ID"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <span className="leading"><IconBook size={16} /></span>
                    <input
                      type="text"
                      placeholder="Department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="input-group">
              <span className="leading"><IconMail size={17} /></span>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <span className="leading"><IconLock size={17} /></span>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
              <button
                type="button"
                className="trailing-btn"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                <IconEye size={18} off={showPw} />
              </button>
            </div>

            {isReg && (
              <div className="input-group">
                <span className="leading"><IconLock size={17} /></span>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            )}

            {!isReg && (
              <div className="auth-options">
                <label className="remember-label">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember Me
                </label>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot Password?
                </Link>
              </div>
            )}

            {err && <p className="auth-error" role="alert">{err}</p>}
            {info && <p className="auth-info" role="status">{info}</p>}

            <button type="submit" className="btn-orange auth-submit">
              {isReg ? 'Create Account' : 'Sign In'} <IconArrowRight size={17} />
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <div className="social-row">
            <button type="button" className="social-btn" onClick={() => socialClick('Google')}>
              <IconGoogle /> Google
            </button>
            <button type="button" className="social-btn" onClick={() => socialClick('GitHub')}>
              <IconGitHub /> GitHub
            </button>
            <button type="button" className="social-btn" onClick={() => socialClick('Apple')}>
              <IconApple /> Apple
            </button>
          </div>

          <p className="auth-switch-foot">
            {isReg ? 'Already have an account?' : "Don't have an account?"}
            <Link to={isReg ? '/login' : '/register'} onClick={(e) => { e.preventDefault(); switchMode(isReg ? 'login' : 'register'); }}>
              {isReg ? 'Sign In →' : 'Create Account →'}
            </Link>
          </p>

          {!isReg && (
            <div className="demo-hint">
              <span>Quick demo:</span>
              <button type="button" className="demo-chip" onClick={() => quickFill('student@booknest.test')}>Student</button>
              <button type="button" className="demo-chip" onClick={() => quickFill('librarian@booknest.test')}>Librarian</button>
              <button type="button" className="demo-chip" onClick={() => quickFill('admin@booknest.test')}>Admin</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 3. BOOK DETAIL SHOWCASE (IMAGE 3) ===================== */
export function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { db, user, available, borrow, addToCart, wishlist, toggleWishlist, notify } = useApp();
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const book = db.books.find((x) => x.id === +id) || db.books[0];

  useEffect(() => {
    setActiveIdx(0);
    setQty(1);
  }, [book.id]);

  if (!book) {
    return (
      <div className="page-wrap">
        <p>Book not found. <Link to="/books" style={{ color: 'var(--orange)' }}>Browse all books</Link></p>
      </div>
    );
  }

  const gallery = book.gallery?.length
    ? book.gallery
    : book.cover
      ? [book.cover]
      : [];
  const activeImg = gallery[activeIdx] || '';
  const avail = available(book);
  const saved = wishlist.includes(book.id);
  const discount = book.mrp && book.mrp > book.price ? Math.round(((book.mrp - book.price) / book.mrp) * 100) : 0;

  const similar = db.books.filter((b) => b.id !== book.id).slice(0, 4);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Book link copied to clipboard!');
    } catch {
      notify('Link ready to share.');
    }
  };

  const handleBorrow = () => {
    if (!user) return navigate('/login');
    borrow(book);
  };

  return (
    <div className="page-wrap">
      <div className="detail-grid">
        {/* LEFT COLUMN: Gallery */}
        <div className="gallery-col">
          <div className="gallery-main">
            {activeImg ? <img src={activeImg} alt={book.title} /> : <Cover book={book} />}
            {book.badge && <span className="bestseller-badge">★ {book.badge}</span>}
            {activeImg && (
              <button
                type="button"
                className="zoom-btn"
                onClick={() => setLightbox(true)}
                aria-label="Zoom image"
              >
                <IconZoom size={18} />
              </button>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="thumb-strip">
              <button
                type="button"
                className="thumb-arrow"
                onClick={() => setActiveIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                aria-label="Previous image"
              >
                <IconChevronLeft size={16} />
              </button>

              <div className="thumb-list">
                {gallery.slice(0, 4).map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    className={`thumb-btn ${i === activeIdx ? 'active' : ''}`}
                    onClick={() => setActiveIdx(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt="" />
                    {i === 3 && gallery.length >= 4 && <span className="thumb-more">+1</span>}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="thumb-arrow"
                onClick={() => setActiveIdx((i) => (i + 1) % gallery.length)}
                aria-label="Next image"
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* CENTER COLUMN: Info */}
        <div className="info-col">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/books"><IconHome size={14} /> Books</Link>
            <span>›</span>
            <Link to={`/books?category=${encodeURIComponent(book.category)}`}>{book.category}</Link>
            <span>›</span>
            <span className="current">{book.title}</span>
          </nav>

          <h1 className="detail-title">{book.title}</h1>
          {book.subtitle && <p className="detail-subtitle">{book.subtitle}</p>}

          <div className="rating-row">
            <span className="rating-pill">
              <IconStar size={19} /> {book.rating || 4.7}{' '}
              <span className="reviews">({book.reviews || '12,000+ Reviews'})</span>
            </span>
            <span className="meta-sep" />
            <span className={`stock-inline ${avail > 0 ? '' : 'out'}`}>
              <IconCheckCircle size={17} /> {avail > 0 ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <Link to={`/books?author=${encodeURIComponent(book.author)}`} className="author-line">
            <IconUser size={17} /> {book.author}
          </Link>

          <div className="meta-facts">
            <span className="meta-fact"><IconBook size={16} /> {book.category}</span>
            <span className="meta-sep" />
            <span className="meta-fact"><IconCalendar size={16} /> {book.year || 2020}</span>
            <span className="meta-sep" />
            <span className="meta-fact"><IconGlobe size={16} /> {book.language || 'English'}</span>
          </div>

          <p className="detail-desc">{book.description}</p>

          <div className="perk-badges">
            <span className="perk-badge"><IconBolt size={16} /> Fast Delivery</span>
            <span className="perk-badge"><IconShield size={16} /> Secure Payment</span>
            <span className="perk-badge"><IconRefresh size={16} /> Easy Returns</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Buy Card */}
        <aside className="buy-card">
          <div className="price-row">
            <span className="price-now">₹{book.price || 399}</span>
            {book.mrp && <span className="price-mrp">₹{book.mrp}</span>}
            {discount > 0 && <span className="discount-pill">{discount}% OFF</span>}
          </div>

          <div className={`ship-banner ${avail > 0 ? '' : 'out'}`}>
            <IconCheckCircle size={18} />
            {avail > 0 ? 'In Stock – Ships in 1-2 Days' : 'Currently Out of Stock'}
          </div>

          <div className="qty-row">
            <span>Quantity:</span>
            <div className="qty-stepper">
              <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity">−</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((n) => Math.min(9, n + 1))} aria-label="Increase quantity">+</button>
            </div>
          </div>

          <div className="buy-actions">
            <button type="button" className="btn-orange" onClick={() => addToCart(book.id, qty)}>
              <IconCart size={18} /> Add to Cart
            </button>
            <button type="button" className="btn-outline" onClick={() => toggleWishlist(book.id)}>
              <IconHeart size={17} filled={saved} /> {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
            {(!user || user.role === 'student') && (
              <button type="button" className="borrow-mini" onClick={handleBorrow}>
                Or {avail > 0 ? 'request to borrow from library' : 'reserve at library'}
              </button>
            )}
          </div>

          <div className="share-row">
            <span>Share this book:</span>
            <div className="share-icons">
              <button type="button" className="share-btn share-fb" onClick={copyLink} aria-label="Share on Facebook">f</button>
              <button type="button" className="share-btn share-x" onClick={copyLink} aria-label="Share on X">𝕏</button>
              <button type="button" className="share-btn share-wa" onClick={copyLink} aria-label="Share on WhatsApp">W</button>
              <button type="button" className="share-btn share-copy" onClick={copyLink} aria-label="Copy link">
                <IconLink size={15} />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM: Similar Books You Might Like */}
      <div className="section-head">
        <h2 className="section-title">
          <IconStar size={20} /> Similar Books You Might Like
        </h2>
        <Link to="/books" className="view-all-link">
          View All <IconArrowRight size={15} />
        </Link>
      </div>

      <div className="similar-grid">
        {similar.map((b) => (
          <SimilarBookCard key={b.id} book={b} />
        ))}
      </div>

      {lightbox && activeImg && (
        <div className="lightbox-backdrop" onClick={() => setLightbox(false)}>
          <button
            type="button"
            className="icon-circle"
            style={{ position: 'absolute', top: 24, right: 24 }}
            onClick={() => setLightbox(false)}
            aria-label="Close preview"
          >
            <IconClose size={20} />
          </button>
          <img src={activeImg} alt={book.title} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

/* ===================== STEP 3: BOOKS & PROJECT HUB ===================== */
export function Explore() {
  const { db, user, available, wishlist, toggleWishlist, addToCart, borrow, fine } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const author = params.get('author') || '';
  const category = params.get('category') || '';
  const filter = params.get('filter') || '';
  const key = `${q}|${author}|${category}|${filter}`;

  const totalCopies = db.books.reduce((s, b) => s + available(b), 0);
  const myLoans = user ? db.loans.filter((l) => user.role !== 'student' || l.userId === user.id) : [];
  const activeLoans = myLoans.filter((l) => l.status === 'issued').length;
  const totalFines = myLoans.reduce((s, l) => s + fine(l), 0);
  const spotlight = db.books[0];
  const spotlightSaved = spotlight ? wishlist.includes(spotlight.id) : false;

  const heading =
    filter === 'rare'
      ? 'Rare & Collectible Finds'
      : filter === 'deal'
        ? 'Today’s Best Deals'
        : category
          ? `${category} Books`
          : 'All Books in BookNest';

  return (
    <div className="page-wrap">
      {/* Welcome / Project Overview Banner */}
      <section className="hub-hero">
        <img className="hub-hero-bg" src="/images/hero-books.jpg" alt="" aria-hidden="true" />
        <div className="hub-hero-scrim" aria-hidden="true" />

        <div className="hub-hero-content">
          <span className="eyebrow-pill" style={{ marginBottom: 12 }}>
            <IconSparkle size={14} /> {user ? `${user.role[0].toUpperCase() + user.role.slice(1)} Workspace` : 'BookNest Library'}
          </span>
          <h1 className="hub-hero-title">
            {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Explore Our Book Collection'}
          </h1>
          <p className="hub-hero-sub">
            Browse the full BookNest catalogue, inspect detailed editions, save favorites, add books to your cart, or request a library loan — all in one place.
          </p>
          <div className="hub-hero-actions">
            {user && (
              <Link to={`/${user.role}/dashboard`} className="btn-orange" style={{ padding: '11px 22px', fontSize: '0.92rem' }}>
                Open {user.role[0].toUpperCase() + user.role.slice(1)} Dashboard <IconArrowRight size={16} />
              </Link>
            )}
            <Link to="/wishlist" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.92rem' }}>
              <IconHeart size={16} /> Saved ({wishlist.length})
            </Link>
          </div>
        </div>

        <div className="hub-hero-stats">
          <div className="hub-stats-grid">
            <div className="hub-stat">
              <strong>{db.books.length}</strong>
              <span>Titles in Catalogue</span>
            </div>
            <div className="hub-stat">
              <strong>{totalCopies}</strong>
              <span>Copies Available</span>
            </div>
            <div className="hub-stat">
              <strong>{activeLoans}</strong>
              <span>{user?.role === 'student' ? 'My Borrowed Books' : 'Currently Issued'}</span>
            </div>
            <div className="hub-stat">
              <strong>₹{totalFines}</strong>
              <span>{user?.role === 'student' ? 'My Fines' : 'Tracked Fines'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Book Spotlight */}
      {spotlight && !q && !author && !category && !filter && (
        <div className="spotlight-card">
          <Link to={`/books/${spotlight.id}`} className="spotlight-cover">
            <Cover book={spotlight} />
            {spotlight.badge && <span className="bestseller-badge">★ {spotlight.badge}</span>}
          </Link>

          <div style={{ minWidth: 0 }}>
            <div className="rating-row" style={{ marginBottom: 8 }}>
              <span className="catalog-cat">Featured Pick</span>
              <span className="meta-sep" />
              <span className="rating-pill" style={{ fontSize: '0.88rem' }}>
                <IconStar size={15} /> {spotlight.rating} <span className="reviews">({spotlight.shortReviews})</span>
              </span>
              <span className="meta-sep" />
              <span className="stock-inline" style={{ fontSize: '0.86rem' }}>
                <IconCheckCircle size={15} /> {available(spotlight)} copies available
              </span>
            </div>
            <Link to={`/books/${spotlight.id}`}>
              <h2 style={{ margin: '0 0 4px', fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
                {spotlight.title}
              </h2>
            </Link>
            <p style={{ margin: '0 0 10px', color: 'var(--orange)', fontWeight: 700, fontSize: '0.94rem' }}>
              {spotlight.author} · {spotlight.category}
            </p>
            <p style={{ margin: '0 0 12px', color: '#4b5563', fontSize: '0.93rem', lineHeight: 1.55, maxWidth: 560 }}>
              {spotlight.description}
            </p>
            <div className="book-card-price">
              <strong style={{ fontSize: '1.35rem' }}>₹{spotlight.price}</strong>
              {spotlight.mrp && <s>₹{spotlight.mrp}</s>}
            </div>
          </div>

          <div className="spotlight-actions">
            <Link to={`/books/${spotlight.id}`} className="btn-orange" style={{ padding: '11px 20px', fontSize: '0.9rem' }}>
              View Details <IconArrowRight size={16} />
            </Link>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: '10px 18px', fontSize: '0.88rem' }}
              onClick={() => addToCart(spotlight.id, 1)}
            >
              <IconCart size={16} /> Add to Cart
            </button>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button
                type="button"
                className="borrow-mini"
                onClick={() => toggleWishlist(spotlight.id)}
              >
                {spotlightSaved ? 'Saved ♥' : 'Save to Wishlist'}
              </button>
              {(!user || user.role === 'student') && (
                <button
                  type="button"
                  className="borrow-mini"
                  onClick={() => (user ? borrow(spotlight) : navigate('/login'))}
                >
                  Borrow Copy
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Book Catalogue */}
      <div className="section-head" style={{ marginTop: 12 }}>
        <h2 className="section-title">
          <IconBook size={20} /> {heading}
        </h2>
      </div>
      <Catalogue key={key} initialQuery={q} initialAuthor={author} initialCat={category} initialFilter={filter} />

      {/* Project-Oriented Feature & Portal Cards */}
      <div className="project-strip">
        <div className="project-tile">
          <span className="perk-icon"><IconSearch size={18} /></span>
          <h3>Search &amp; Discover</h3>
          <p>Filter titles by author, category, keyword, or ISBN. Click any book card for full details, reviews, gallery, and borrowing options.</p>
          <Link to="/books/1" className="view-all-link">Open Featured Detail <IconArrowRight size={14} /></Link>
        </div>
        <div className="project-tile">
          <span className="perk-icon"><IconBookmark size={18} /></span>
          <h3>Borrow, Reserve &amp; Track</h3>
          <p>Students can request available copies, reserve checked-out titles, monitor due dates, and check outstanding fines anytime.</p>
          <Link to={user ? `/${user.role}/borrowed` : '/login'} className="view-all-link">
            View Borrowed Books <IconArrowRight size={14} />
          </Link>
        </div>
        <div className="project-tile">
          <span className="perk-icon"><IconShield size={18} /></span>
          <h3>Role-Based Library Portal</h3>
          <p>Dedicated dashboards for Students, Librarians (approvals, inventory, returns), and Admins (users, reports, and library settings).</p>
          <Link to={user ? `/${user.role}/dashboard` : '/login'} className="view-all-link">
            Go to Dashboard <IconArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Wishlist() {
  const { db, wishlist } = useApp();
  const items = db.books.filter((b) => wishlist.includes(b.id));
  return (
    <div className="page-wrap">
      <h1 className="detail-title" style={{ marginBottom: 6 }}>Your Wishlist</h1>
      <p className="detail-subtitle" style={{ marginBottom: 24 }}>Books you saved for later.</p>
      {items.length ? (
        <div className="similar-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {items.map((b) => <SimilarBookCard key={b.id} book={b} />)}
        </div>
      ) : (
        <div className="soft-card" style={{ textAlign: 'center', padding: 48 }}>
          <h3>No saved books yet</h3>
          <p style={{ marginBottom: 18 }}>Tap the heart icon on any book to save it here.</p>
          <Link to="/books" className="btn-orange">Browse Books <IconArrowRight size={16} /></Link>
        </div>
      )}
    </div>
  );
}

export function Sellers() {
  const { db } = useApp();
  const sellers = [...new Set(db.books.map((b) => b.seller || 'BookNest Official'))];
  return (
    <div className="page-wrap">
      <h1 className="detail-title" style={{ marginBottom: 6 }}>Trusted Sellers</h1>
      <p className="detail-subtitle" style={{ marginBottom: 24 }}>Verified independent bookshops partnering with BookNest.</p>
      <div className="info-grid">
        {sellers.map((s) => {
          const count = db.books.filter((b) => (b.seller || 'BookNest Official') === s).length;
          return (
            <div key={s} className="soft-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className="perk-icon"><IconShield size={18} /></span>
                <h3 style={{ margin: 0 }}>{s}</h3>
              </div>
              <p>{count} curated {count === 1 ? 'title' : 'titles'} available · Ships in 1–2 business days.</p>
              <Link to="/books" className="view-all-link" style={{ marginTop: 14 }}>Browse titles <IconArrowRight size={14} /></Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const About = () => (
  <div className="page-wrap">
    <div className="soft-card" style={{ maxWidth: 720 }}>
      <h1 className="detail-title">About BookNest</h1>
      <p style={{ color: 'var(--ink-2)', lineHeight: 1.7 }}>
        BookNest brings together readers, independent bookshops, and campus libraries in one warm, effortless experience.
        Browse editions, save favorites, order copies, or borrow directly through your student portal.
      </p>
    </div>
  </div>
);

export const Contact = () => (
  <div className="page-wrap">
    <div className="soft-card" style={{ maxWidth: 640 }}>
      <h1 className="detail-title">Contact Us</h1>
      <p style={{ color: 'var(--ink-2)', lineHeight: 1.7 }}>
        Visit the library desk or write to <a href="mailto:hello@booknest.test" style={{ color: 'var(--orange)', fontWeight: 700 }}>hello@booknest.test</a>.
      </p>
    </div>
  </div>
);

export const Forgot = () => (
  <div className="page-wrap">
    <div className="soft-card" style={{ maxWidth: 520, margin: '40px auto' }}>
      <h1 className="detail-title" style={{ fontSize: '1.8rem' }}>Forgot Password</h1>
      <p style={{ color: 'var(--ink-2)', lineHeight: 1.6, marginBottom: 20 }}>
        Password reset needs a backend email service. In this demo, you can sign in with password <strong>demo123</strong> using any demo account.
      </p>
      <Link to="/login" className="btn-orange">Back to Sign In <IconArrowRight size={16} /></Link>
    </div>
  </div>
);
