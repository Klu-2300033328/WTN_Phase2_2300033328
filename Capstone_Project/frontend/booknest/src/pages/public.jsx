import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import { Catalogue, Cover, SimilarBookCard, FieldError, AlertBanner } from '../components/ui';
import { EMAIL_RE } from '../services/api';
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

/* ===================== 2. AUTH SPLIT SCREEN ===================== */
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
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [info, setInfo] = useState('');

  useEffect(() => {
    setMode(register ? 'register' : 'login');
    setErr('');
    setFieldErrors({});
    setInfo('');
  }, [register]);

  const switchMode = (next) => {
    setMode(next);
    setErr('');
    setFieldErrors({});
    setInfo('');
    navigate(next === 'register' ? '/register' : '/login', { replace: true });
  };

  const clearField = (key) => {
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    if (err) setErr('');
  };

  const quickFill = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('demo123');
    setErr('');
    setFieldErrors({});
    setInfo('');
  };

  const validate = () => {
    const e = {};
    if (mode === 'register') {
      if (name.trim().length < 2) e.name = 'Full name must be at least 2 characters.';
      if (!studentId.trim()) e.studentId = 'Student ID is required.';
      if (!department.trim()) e.department = 'Department is required.';
    }
    if (!email.trim()) e.email = 'Email address is required.';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    else if (password.length > 72) e.password = 'Password must be 72 characters or fewer.';
    if (mode === 'register' && confirm !== password) e.confirm = 'Passwords do not match.';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setInfo('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setBusy(true);
    try {
      const u =
        mode === 'register'
          ? await signUp(
              {
                name: name.trim(),
                studentId: studentId.trim(),
                department: department.trim(),
                email: email.trim(),
                password,
              },
              remember
            )
          : await login(email.trim(), password, remember);
      notify(`Welcome, ${u.name}!`, 'success');
      navigate(`/${u.role}/dashboard`);
    } catch (error) {
      if (error.fields && Object.keys(error.fields).length) {
        setFieldErrors(error.fields);
      }
      setErr(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const socialClick = (provider) => {
    setInfo(`${provider} sign-in requires an OAuth provider. Use email/password or click a demo account below.`);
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
              Borrow &amp; Reserve Easily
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

          <form className="auth-form" onSubmit={submit} noValidate>
            {isReg && (
              <>
                <div>
                  <div className={`input-group ${fieldErrors.name ? 'has-error' : ''}`}>
                    <span className="leading"><IconUser size={17} /></span>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearField('name');
                      }}
                    />
                  </div>
                  <FieldError message={fieldErrors.name} />
                </div>
                <div className="auth-row-split">
                  <div>
                    <div className={`input-group ${fieldErrors.studentId ? 'has-error' : ''}`}>
                      <span className="leading"><IconBookmark size={16} /></span>
                      <input
                        type="text"
                        placeholder="Student ID"
                        value={studentId}
                        onChange={(e) => {
                          setStudentId(e.target.value);
                          clearField('studentId');
                        }}
                      />
                    </div>
                    <FieldError message={fieldErrors.studentId} />
                  </div>
                  <div>
                    <div className={`input-group ${fieldErrors.department ? 'has-error' : ''}`}>
                      <span className="leading"><IconBook size={16} /></span>
                      <input
                        type="text"
                        placeholder="Department"
                        value={department}
                        onChange={(e) => {
                          setDepartment(e.target.value);
                          clearField('department');
                        }}
                      />
                    </div>
                    <FieldError message={fieldErrors.department} />
                  </div>
                </div>
              </>
            )}

            <div>
              <div className={`input-group ${fieldErrors.email ? 'has-error' : ''}`}>
                <span className="leading"><IconMail size={17} /></span>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearField('email');
                  }}
                />
              </div>
              <FieldError message={fieldErrors.email} />
            </div>

            <div>
              <div className={`input-group ${fieldErrors.password ? 'has-error' : ''}`}>
                <span className="leading"><IconLock size={17} /></span>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearField('password');
                  }}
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
              <FieldError message={fieldErrors.password} />
            </div>

            {isReg && (
              <div>
                <div className={`input-group ${fieldErrors.confirm ? 'has-error' : ''}`}>
                  <span className="leading"><IconLock size={17} /></span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    value={confirm}
                    onChange={(e) => {
                      setConfirm(e.target.value);
                      clearField('confirm');
                    }}
                  />
                </div>
                <FieldError message={fieldErrors.confirm} />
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

            <AlertBanner type="error" message={err} onClose={() => setErr('')} />
            <AlertBanner type="info" message={info} onClose={() => setInfo('')} />

            <button type="submit" className="btn-orange auth-submit" disabled={busy}>
              {busy ? 'Please wait…' : isReg ? 'Create Account' : 'Sign In'} <IconArrowRight size={17} />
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
            <Link
              to={isReg ? '/login' : '/register'}
              onClick={(e) => {
                e.preventDefault();
                switchMode(isReg ? 'login' : 'register');
              }}
            >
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

/* ===================== 3. BOOK DETAIL SHOWCASE ===================== */
export function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { db, user, available, borrow, addToCart, wishlist, toggleWishlist, notify } = useApp();
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const book = db.books.find((x) => String(x.id) === String(id));

  useEffect(() => {
    setActiveIdx(0);
    setQty(1);
  }, [id]);

  if (!book) {
    return (
      <div className="page-wrap">
        <div className="soft-card" style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center' }}>
          <h1 className="detail-title" style={{ fontSize: '1.8rem' }}>Book Not Found</h1>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
            We couldn&apos;t find a book matching ID &ldquo;{id}&rdquo;. It may have been removed from the catalogue.
          </p>
          <Link to="/books" className="btn-orange">
            Browse All Books <IconArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const gallery = book.gallery?.length ? book.gallery : book.cover ? [book.cover] : [];
  const activeImg = gallery[activeIdx] || '';
  const avail = available(book);
  const issuedCount = book.issuedCount ?? Math.max(0, book.copies - avail);
  const reservedCount = book.reservedCount ?? 0;
  const saved = wishlist.includes(book.id);
  const discount = book.mrp && book.mrp > book.price ? Math.round(((book.mrp - book.price) / book.mrp) * 100) : 0;

  const myActiveLoan =
    user?.role === 'student'
      ? db.loans.find((l) => l.bookId === book.id && l.userId === user.id && ['issued', 'requested', 'reserved'].includes(l.status))
      : null;

  const similar = db.books
    .filter((b) => b.id !== book.id)
    .sort((a, b) => Number(b.category === book.category) - Number(a.category === book.category))
    .slice(0, 4);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Book link copied to clipboard!', 'success');
    } catch {
      notify('Link ready to share.', 'info');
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
              <IconCheckCircle size={17} /> {avail > 0 ? `${avail} of ${book.copies} Available` : 'All Copies Issued'}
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
            <span className="meta-sep" />
            <span className="meta-fact">ISBN: {book.isbn}</span>
          </div>

          <div className="availability-box">
            <div>
              <strong>{avail}</strong>
              <span>Available</span>
            </div>
            <div>
              <strong>{book.copies}</strong>
              <span>Total Copies</span>
            </div>
            <div>
              <strong>{issuedCount}</strong>
              <span>Issued</span>
            </div>
            <div>
              <strong>{reservedCount}</strong>
              <span>Reserved</span>
            </div>
          </div>

          <p className="detail-desc">{book.description}</p>

          <div className="perk-badges">
            <span className="perk-badge"><IconBolt size={16} /> {db.settings?.loanDays ?? 14}-Day Loan Period</span>
            <span className="perk-badge"><IconShield size={16} /> ₹{db.settings?.finePerDay ?? 5}/day Late Fine</span>
            <span className="perk-badge"><IconRefresh size={16} /> Easy Returns</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Library & Buy Card */}
        <aside className="buy-card">
          <div className="price-row">
            <span className="price-now">₹{book.price || 399}</span>
            {book.mrp && <span className="price-mrp">₹{book.mrp}</span>}
            {discount > 0 && <span className="discount-pill">{discount}% OFF</span>}
          </div>

          <div className={`ship-banner ${avail > 0 ? '' : 'out'}`}>
            <IconCheckCircle size={18} />
            {avail > 0
              ? `${avail} cop${avail === 1 ? 'y' : 'ies'} ready to borrow or order`
              : `No copies on shelf${reservedCount > 0 ? ` · ${reservedCount} in queue` : ''}`}
          </div>

          <div className="buy-actions">
            {(!user || user.role === 'student') && (
              myActiveLoan ? (
                <Link
                  to={`/student/${myActiveLoan.status === 'reserved' ? 'reservations' : 'borrowed'}`}
                  className="btn-orange"
                  style={{ width: '100%' }}
                >
                  <IconBookmark size={17} />
                  {myActiveLoan.status === 'issued'
                    ? 'Already Borrowed — View'
                    : myActiveLoan.status === 'reserved'
                      ? `Reserved (#${myActiveLoan.queuePosition || 1} in Queue)`
                      : 'Borrow Request Pending'}
                </Link>
              ) : (
                <button type="button" className="btn-orange" onClick={handleBorrow}>
                  <IconBookmark size={17} /> {avail > 0 ? 'Request to Borrow' : 'Reserve This Book'}
                </button>
              )
            )}

            {user && user.role !== 'student' && (
              <>
                <Link to={`/${user.role}/issue?bookId=${book.id}`} className="btn-orange">
                  <IconBookmark size={17} /> Issue to Student
                </Link>
                <Link to={`/${user.role}/books`} className="btn-outline">
                  Manage in Catalogue
                </Link>
              </>
            )}

            <div className="qty-row" style={{ marginTop: 4 }}>
              <span>Buy qty:</span>
              <div className="qty-stepper">
                <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity">−</button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((n) => Math.min(9, n + 1))} aria-label="Increase quantity">+</button>
              </div>
            </div>

            <button type="button" className="btn-outline" onClick={() => addToCart(book.id, qty)}>
              <IconCart size={17} /> Add to Cart
            </button>
            <button type="button" className="btn-outline" onClick={() => toggleWishlist(book.id)}>
              <IconHeart size={17} filled={saved} /> {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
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
  const reservedCount = myLoans.filter((l) => l.status === 'reserved').length;
  const totalFines = myLoans.filter((l) => !l.finePaid).reduce((s, l) => s + fine(l), 0);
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
            Browse the full BookNest catalogue, check real-time copy availability, borrow or reserve titles, and track due dates &amp; fines.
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
              <span>{reservedCount > 0 ? `Fines (${reservedCount} reserved)` : 'Unpaid Fines'}</span>
            </div>
          </div>
        </div>
      </section>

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
              <span className={`stock-inline ${available(spotlight) > 0 ? '' : 'out'}`} style={{ fontSize: '0.86rem' }}>
                <IconCheckCircle size={15} /> {available(spotlight)} / {spotlight.copies} copies available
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
              <button type="button" className="borrow-mini" onClick={() => toggleWishlist(spotlight.id)}>
                {spotlightSaved ? 'Saved ♥' : 'Save to Wishlist'}
              </button>
              {(!user || user.role === 'student') && (
                <button
                  type="button"
                  className="borrow-mini"
                  onClick={() => (user ? borrow(spotlight) : navigate('/login'))}
                >
                  {available(spotlight) > 0 ? 'Borrow Copy' : 'Reserve'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="section-head" style={{ marginTop: 12 }}>
        <h2 className="section-title">
          <IconBook size={20} /> {heading}
        </h2>
      </div>
      <Catalogue key={key} initialQuery={q} initialAuthor={author} initialCat={category} initialFilter={filter} />

      <div className="project-strip">
        <div className="project-tile">
          <span className="perk-icon"><IconSearch size={18} /></span>
          <h3>Search &amp; Filter Availability</h3>
          <p>Filter titles by author, category, keyword, ISBN, availability, or sort order to find the exact book you need.</p>
          <Link to="/books?category=Self%20Help" className="view-all-link">Browse Self Help <IconArrowRight size={14} /></Link>
        </div>
        <div className="project-tile">
          <span className="perk-icon"><IconBookmark size={18} /></span>
          <h3>Borrow, Reserve &amp; Track Fines</h3>
          <p>Borrow available copies, join the reservation queue for checked-out books, track due dates, and view fine breakdowns.</p>
          <Link to={user ? `/${user.role}/reservations` : '/login'} className="view-all-link">
            View Reservations <IconArrowRight size={14} />
          </Link>
        </div>
        <div className="project-tile">
          <span className="perk-icon"><IconShield size={18} /></span>
          <h3>Role-Based Library Portal</h3>
          <p>Dedicated dashboards for Students, Librarians (issue/return, categories, reports), and Admins (users &amp; settings).</p>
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
    <div className="soft-card" style={{ maxWidth: 740 }}>
      <h1 className="detail-title">About BookNest</h1>
      <p style={{ color: 'var(--ink-2)', lineHeight: 1.7, marginBottom: 12 }}>
        BookNest brings together readers, independent bookshops, and campus libraries in one warm, effortless platform.
        Browse editions, check real-time availability, reserve checked-out titles, manage categories, issue and return books,
        track due dates &amp; fines, and generate actionable library reports.
      </p>
      <div className="info-grid" style={{ marginTop: 18 }}>
        <div>
          <h3 style={{ margin: '0 0 4px' }}>For Students</h3>
          <p>Search books, borrow &amp; reserve online, track due dates, and inspect fines.</p>
        </div>
        <div>
          <h3 style={{ margin: '0 0 4px' }}>For Librarians</h3>
          <p>Manage books &amp; categories, issue/return copies, approve requests, and export reports.</p>
        </div>
        <div>
          <h3 style={{ margin: '0 0 4px' }}>For Admins</h3>
          <p>Manage accounts, configure loan periods &amp; fine rates, and oversee library analytics.</p>
        </div>
      </div>
    </div>
  </div>
);

export function Contact() {
  const { notify } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (form.name.trim().length < 2) err.name = 'Enter your name (at least 2 characters).';
    if (!EMAIL_RE.test(form.email.trim())) err.email = 'Enter a valid email address.';
    if (form.subject.trim().length < 3) err.subject = 'Enter a subject.';
    if (form.message.trim().length < 10) err.message = 'Message must be at least 10 characters.';
    if (Object.keys(err).length) {
      setErrors(err);
      return;
    }
    setErrors({});
    setSent(true);
    notify('Message sent to the library desk (demo).', 'success');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
  };

  return (
    <div className="page-wrap">
      <div className="soft-card" style={{ maxWidth: 680 }}>
        <h1 className="detail-title" style={{ marginBottom: 6 }}>Contact Us</h1>
        <p style={{ color: 'var(--ink-2)', lineHeight: 1.6, marginBottom: 18 }}>
          Visit the library desk or write to{' '}
          <a href="mailto:hello@booknest.test" style={{ color: 'var(--orange)', fontWeight: 700 }}>
            hello@booknest.test
          </a>
          . You can also send a quick message below.
        </p>

        {sent && (
          <AlertBanner
            type="success"
            message="Thank you! Your message has been received by the library desk (demo confirmation)."
            onClose={() => setSent(false)}
          />
        )}

        <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: 12 }}>
          <div className="form-row-2">
            <label className="form-field">
              <span>Name *</span>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your full name" />
              <FieldError message={errors.name} />
            </label>
            <label className="form-field">
              <span>Email *</span>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
              <FieldError message={errors.email} />
            </label>
          </div>
          <label className="form-field">
            <span>Subject *</span>
            <input value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="How can we help?" />
            <FieldError message={errors.subject} />
          </label>
          <label className="form-field">
            <span>Message *</span>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => set('message', e.target.value)}
              placeholder="Write your message..."
            />
            <FieldError message={errors.message} />
          </label>
          <div>
            <button type="submit" className="btn-orange">
              Send Message <IconArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Forgot() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setInfo(
      `Password reset email delivery is not configured in this local environment. Use password "demo123" for demo accounts, or ask an admin to manage your account.`
    );
  };

  return (
    <div className="page-wrap">
      <div className="soft-card" style={{ maxWidth: 520, margin: '40px auto' }}>
        <h1 className="detail-title" style={{ fontSize: '1.8rem', marginBottom: 8 }}>Forgot Password</h1>
        <p style={{ color: 'var(--ink-2)', lineHeight: 1.6, marginBottom: 16 }}>
          Enter the email linked to your BookNest account.
        </p>
        <form onSubmit={submit} className="form-grid" noValidate>
          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="student@booknest.test"
            />
            <FieldError message={error} />
          </label>
          <AlertBanner type="info" message={info} onClose={() => setInfo('')} />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" className="btn-orange">Request Reset Link</button>
            <Link to="/login" className="btn-outline">Back to Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NotFound() {
  const { user } = useApp();
  return (
    <div className="page-wrap">
      <div className="soft-card" style={{ maxWidth: 520, margin: '56px auto', textAlign: 'center' }}>
        <span className="eyebrow-pill" style={{ marginBottom: 12 }}>404 Error</span>
        <h1 className="detail-title" style={{ fontSize: '2.1rem', marginBottom: 8 }}>Page Not Found</h1>
        <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginBottom: 22 }}>
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={user ? `/${user.role}/dashboard` : '/'} className="btn-orange">
            {user ? 'Go to Dashboard' : 'Go Home'} <IconArrowRight size={16} />
          </Link>
          <Link to="/books" className="btn-outline">Browse Books</Link>
        </div>
      </div>
    </div>
  );
}
