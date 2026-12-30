import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import {
  Stats,
  Table,
  Catalogue,
  StatusBadge,
  DueBadge,
  FieldError,
  AlertBanner,
  ConfirmDialog,
} from '../components/ui';
import LibraryReports from './reports';
import { day, EMAIL_RE, ISBN_RE, cleanIsbn, dueMeta } from '../services/api';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  books: 'Book Management',
  categories: 'Category Management',
  authors: 'Author Management',
  issue: 'Issue Books',
  requests: 'Loan Requests',
  transactions: 'Return Books & Active Loans',
  borrowed: 'My Borrowed Books',
  reservations: 'Book Reservations',
  history: 'Borrowing History',
  records: 'All Library Records',
  fines: 'Fines & Penalties',
  reports: 'Library Reports',
  analytics: 'Library Analytics',
  notifications: 'Due Date Notifications',
  users: 'User Management',
  librarians: 'Librarians',
  students: 'Students',
  settings: 'Library Settings',
  profile: 'My Profile',
};

export default function PortalPage({ role }) {
  const { page } = useParams();
  const app = useApp();
  const { db, user, fine, move, available, payFine, cancelLoan, updateDueDate } = app;
  const mine = role === 'student';
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [dueEdit, setDueEdit] = useState(null);
  const [dueValue, setDueValue] = useState('');
  const [dueErr, setDueErr] = useState('');

  const loans = db.loans.filter((l) => !mine || l.userId === user.id);
  const issued = loans.filter((l) => l.status === 'issued');
  const requested = loans.filter((l) => l.status === 'requested');
  const reserved = loans.filter((l) => l.status === 'reserved');
  const returned = loans.filter((l) => l.status === 'returned');
  const overdue = issued.filter((l) => l.due && l.due < day());
  const dueSoon = issued.filter((l) => l.due && l.due >= day() && l.due <= day(3));
  const unpaidFinesTotal = loans.filter((l) => fine(l) > 0 && !l.finePaid).reduce((s, l) => s + fine(l), 0);

  const bookOf = (id) => db.books.find((b) => b.id === id);
  const title = (id) => bookOf(id)?.title || 'Removed book';
  const name = (id) => db.users.find((u) => u.id === id)?.name || '—';

  const openConfirm = (cfg) => setConfirmState(cfg);
  const closeConfirm = () => {
    if (!confirmBusy) setConfirmState(null);
  };
  const runConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.action();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  const renderLoanTable = (list, { showStudent = !mine, showQueue = false, emptyMessage = 'No records found.' } = {}) => {
    const head = ['Book'];
    if (showStudent) head.push('Student');
    head.push('Status');
    if (showQueue) head.push('Queue / Availability');
    head.push('Issued', 'Due Date', 'Returned', 'Fine', 'Action');

    return (
      <Table
        head={head}
        emptyMessage={emptyMessage}
        rows={list.map((l) => {
          const bk = bookOf(l.bookId);
          const avail = bk ? available(bk) : 0;
          const f = fine(l);
          const isPending = l.status === 'requested' || l.status === 'reserved';
          const waitingRes = bk ? db.loans.filter((x) => x.bookId === bk.id && x.status === 'reserved').length : 0;

          const row = [
            <div key={`b-${l.id}`}>
              <strong>{title(l.bookId)}</strong>
              {bk && (
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{bk.author}</div>
              )}
            </div>,
          ];
          if (showStudent) {
            const u = db.users.find((x) => x.id === l.userId);
            row.push(
              <div key={`u-${l.id}`}>
                <div>{u?.name || '—'}</div>
                {u?.studentId && <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{u.studentId}</div>}
              </div>
            );
          }
          row.push(<StatusBadge key={`st-${l.id}`} status={l.status} />);
          if (showQueue) {
            row.push(
              <div key={`q-${l.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {l.status === 'reserved' && (
                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    #{l.queuePosition || 1} in queue
                  </span>
                )}
                <span className={`avail-pill avail-${avail > 0 ? 'available' : 'out'}`}>
                  {avail > 0 ? `${avail}/${bk?.copies ?? 0} ready` : 'Waiting for return'}
                </span>
              </div>
            );
          }
          row.push(
            l.date || '—',
            <div key={`d-${l.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span>{l.due || '—'}</span>
              {(l.status === 'issued' || l.status === 'returned') && l.due && <DueBadge loan={l} />}
            </div>,
            l.returned || '—',
            <div key={`f-${l.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <strong style={{ color: f > 0 && !l.finePaid ? '#dc2626' : 'var(--ink)' }}>₹{f}</strong>
              {f > 0 && (
                <StatusBadge
                  status={l.finePaid ? 'paid' : l.status === 'issued' ? 'accruing' : 'unpaid'}
                  label={l.finePaid ? 'Paid' : l.status === 'issued' ? 'Accruing' : 'Unpaid'}
                />
              )}
            </div>,
            mine ? (
              isPending ? (
                <button
                  type="button"
                  className="portal-btn portal-btn-danger"
                  onClick={() =>
                    openConfirm({
                      title: 'Cancel Request',
                      message: `Cancel your ${l.status} for "${title(l.bookId)}"?`,
                      confirmLabel: 'Yes, cancel',
                      danger: true,
                      action: () => cancelLoan(l.id),
                    })
                  }
                >
                  Cancel
                </button>
              ) : (
                '—'
              )
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {isPending && (
                  <>
                    <button
                      type="button"
                      className="portal-btn"
                      disabled={avail <= 0}
                      title={avail <= 0 ? 'No copies available yet' : 'Approve & issue copy'}
                      onClick={() => move(l, 'issued')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-danger"
                      onClick={() =>
                        openConfirm({
                          title: 'Reject Request',
                          message: `Reject ${name(l.userId)}'s ${l.status} for "${title(l.bookId)}"?`,
                          confirmLabel: 'Reject',
                          danger: true,
                          action: () => move(l, 'rejected'),
                        })
                      }
                    >
                      Reject
                    </button>
                  </>
                )}
                {l.status === 'issued' && (
                  <>
                    <button
                      type="button"
                      className="portal-btn"
                      onClick={() =>
                        openConfirm({
                          title: 'Mark Book Returned',
                          message: (
                            <div>
                              <p style={{ margin: '0 0 8px' }}>
                                Confirm return of <strong>{title(l.bookId)}</strong> from <strong>{name(l.userId)}</strong>?
                              </p>
                              {f > 0 && (
                                <p style={{ margin: '0 0 6px', color: '#dc2626', fontWeight: 600 }}>
                                  Late fine accrued: ₹{f} ({l.daysOverdue || Math.max(0, -dueMeta(l).days)} day(s) overdue).
                                </p>
                              )}
                              {waitingRes > 0 && (
                                <p style={{ margin: 0, color: '#b45309', fontWeight: 600 }}>
                                  Note: {waitingRes} student(s) currently have a reservation waiting for this title.
                                </p>
                              )}
                            </div>
                          ),
                          confirmLabel: 'Mark Returned',
                          action: () => move(l, 'returned'),
                        })
                      }
                    >
                      Return
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-soft"
                      onClick={() => {
                        setDueEdit(l);
                        setDueValue(l.due && l.due >= day() ? l.due : day(db.settings?.loanDays ?? 14));
                        setDueErr('');
                      }}
                    >
                      Extend Due
                    </button>
                  </>
                )}
                {f > 0 && !l.finePaid && (
                  <button
                    type="button"
                    className="portal-btn portal-btn-green"
                    onClick={() =>
                      openConfirm({
                        title: 'Mark Fine as Paid',
                        message: `Record payment of ₹${f} from ${name(l.userId)} for "${title(l.bookId)}"?`,
                        confirmLabel: `Mark ₹${f} Paid`,
                        action: () => payFine(l.id),
                      })
                    }
                  >
                    Mark Paid
                  </button>
                )}
                {!isPending && l.status !== 'issued' && !(f > 0 && !l.finePaid) && '—'}
              </div>
            )
          );
          return row;
        })}
      />
    );
  };

  const readyReservations = reserved.filter((l) => available(bookOf(l.bookId)) > 0);
  const reminderItems = [
    ...overdue.map((l) => ({
      id: `o-${l.id}`,
      tone: 'error',
      text: (
        <>
          <strong>{title(l.bookId)}</strong> {!mine && `(${name(l.userId)}) `}is overdue since <strong>{l.due}</strong>.
          {fine(l) > 0 && <> Current fine: <strong>₹{fine(l)}</strong>.</>}
        </>
      ),
    })),
    ...dueSoon.map((l) => ({
      id: `s-${l.id}`,
      tone: 'warning',
      text: (
        <>
          <strong>{title(l.bookId)}</strong> {!mine && `(${name(l.userId)}) `}is due on <strong>{l.due}</strong> ({dueMeta(l).label}).
        </>
      ),
    })),
    ...readyReservations.map((l) => ({
      id: `r-${l.id}`,
      tone: 'success',
      text: (
        <>
          Reserved copy ready: <strong>{title(l.bookId)}</strong> {!mine && `for ${name(l.userId)} `}now has{' '}
          <strong>{available(bookOf(l.bookId))}</strong> copy available!
        </>
      ),
    })),
  ];

  let body;
  if (page === 'dashboard') {
    body = mine ? (
      <>
        <Stats
          items={[
            ['Currently Borrowed', issued.length, `${overdue.length} overdue`, overdue.length > 0 ? 'danger' : ''],
            ['Active Reservations', reserved.length, `${requested.length} request(s) pending`, reserved.length > 0 ? 'warning' : ''],
            ['Due Soon / Overdue', dueSoon.length + overdue.length, 'Next 3 days window', dueSoon.length + overdue.length > 0 ? 'warning' : 'success'],
            ['Books Returned', returned.length, 'Lifetime history', 'success'],
            ['Unpaid Fines', `₹${unpaidFinesTotal}`, `₹${db.settings?.finePerDay ?? 5}/day late rate`, unpaidFinesTotal > 0 ? 'danger' : 'success'],
          ]}
        />
        <div className="quick-actions-row">
          <Link to="/student/books" className="btn-orange">Browse &amp; Borrow Books</Link>
          <Link to="/student/borrowed" className="btn-outline">My Borrowed ({issued.length})</Link>
          <Link to="/student/reservations" className="btn-outline">Reservations ({reserved.length})</Link>
          <Link to="/student/fines" className="btn-outline">Fines (₹{unpaidFinesTotal})</Link>
          <Link to="/student/notifications" className="btn-outline">Reminders ({reminderItems.length})</Link>
        </div>
        {reminderItems.slice(0, 4).map((n) => (
          <AlertBanner key={n.id} type={n.tone} message={n.text} />
        ))}
        <h2 className="subhead">My Active &amp; Recent Loans</h2>
        {renderLoanTable(loans.slice(-6).reverse(), { showStudent: false, emptyMessage: 'You have not borrowed any books yet. Browse the catalogue to get started!' })}
        <h2 className="subhead">Recommended Available Books</h2>
        <Catalogue base="/books" limit={3} />
      </>
    ) : (
      <>
        <Stats
          items={[
            ['Total Titles', db.books.length, `${db.books.reduce((s, b) => s + b.copies, 0)} total copies`],
            ['Available Copies', db.books.reduce((s, b) => s + available(b), 0), `${issued.length} currently issued`, 'success'],
            ['Pending Requests', requested.length, `${reserved.length} reserved in queue`, requested.length > 0 ? 'warning' : ''],
            ['Overdue Books', overdue.length, `${dueSoon.length} due within 3 days`, overdue.length > 0 ? 'danger' : 'success'],
            ['Unpaid Fines', `₹${unpaidFinesTotal}`, `₹${db.settings?.finePerDay ?? 5}/day policy`, unpaidFinesTotal > 0 ? 'danger' : 'success'],
            ['Active Students', db.users.filter((u) => u.role === 'student' && u.active).length, `${db.categories?.length || 0} categories`],
          ]}
        />
        <div className="quick-actions-row">
          <Link to={`/${role}/issue`} className="btn-orange">+ Issue Book</Link>
          <Link to={`/${role}/books`} className="btn-outline">Manage Books</Link>
          <Link to={`/${role}/categories`} className="btn-outline">Categories</Link>
          <Link to={`/${role}/requests`} className="btn-outline">Requests ({requested.length})</Link>
          <Link to={`/${role}/transactions`} className="btn-outline">Return Books ({issued.length})</Link>
          <Link to={`/${role}/reports`} className="btn-outline">Library Reports</Link>
        </div>
        {reminderItems.slice(0, 4).map((n) => (
          <AlertBanner key={n.id} type={n.tone} message={n.text} />
        ))}
        <h2 className="subhead">Recent Transactions</h2>
        {renderLoanTable(loans.slice(-8).reverse(), { emptyMessage: 'No library transactions yet.' })}
      </>
    );
  } else if (page === 'analytics') {
    body = !mine ? <LibraryReports /> : <AlertBanner type="error" message="You do not have access to analytics." />;
  } else if (page === 'reports') {
    body = !mine ? <LibraryReports /> : <AlertBanner type="error" message="You do not have access to library reports." />;
  } else if (mine && page === 'books') {
    body = <Catalogue />;
  } else if (!mine && page === 'books') {
    body = <BooksManager openConfirm={openConfirm} />;
  } else if (!mine && page === 'categories') {
    body = <CategoryManager openConfirm={openConfirm} />;
  } else if (!mine && page === 'authors') {
    body = <AuthorManager />;
  } else if (!mine && page === 'issue') {
    body = <IssueBooksPage renderLoanTable={renderLoanTable} />;
  } else if (page === 'borrowed') {
    body = renderLoanTable([...issued, ...requested], { emptyMessage: 'You have no currently borrowed books or pending requests.' });
  } else if (page === 'reservations') {
    body = (
      <>
        <p style={{ color: 'var(--muted)', margin: '0 0 14px' }}>
          Reservations are processed in first-come, first-served queue order as copies become available.
        </p>
        {renderLoanTable(reserved, { showQueue: true, emptyMessage: 'No active book reservations.' })}
      </>
    );
  } else if (page === 'history') {
    body = renderLoanTable(returned, { emptyMessage: 'No returned books in your history yet.' });
  } else if (!mine && page === 'requests') {
    body = renderLoanTable(requested, { emptyMessage: 'No pending borrow requests right now.' });
  } else if (!mine && page === 'transactions') {
    body = <TransactionsPage renderLoanTable={renderLoanTable} />;
  } else if (!mine && page === 'records') {
    body = <TransactionsPage renderLoanTable={renderLoanTable} showAllDefault />;
  } else if (page === 'fines') {
    body = <FinesPage loans={loans} mine={mine} openConfirm={openConfirm} />;
  } else if (page === 'notifications') {
    body = reminderItems.length ? (
      <div style={{ display: 'grid', gap: 10 }}>
        {reminderItems.map((n) => (
          <AlertBanner key={n.id} type={n.tone} message={n.text} />
        ))}
      </div>
    ) : (
      <div className="empty-state">All clear! You have no overdue books, upcoming due dates, or pending alerts.</div>
    );
  } else if (!mine && ['users', 'librarians', 'students'].includes(page)) {
    body = <UsersManager only={page === 'users' ? null : page.slice(0, -1)} openConfirm={openConfirm} />;
  } else if (page === 'profile') {
    body = <ProfilePage />;
  } else if (role === 'admin' && page === 'settings') {
    body = <SettingsPage />;
  } else {
    body = (
      <div className="soft-card" style={{ maxWidth: 480 }}>
        <h3 style={{ margin: '0 0 8px' }}>Page Not Found</h3>
        <p style={{ margin: '0 0 16px' }}>
          The page &ldquo;{page}&rdquo; is not available for the {role} portal.
        </p>
        <Link to={`/${role}/dashboard`} className="btn-orange">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <>
      <div className="portal-page-head">
        <h1 className="detail-title" style={{ margin: 0, fontSize: '1.9rem' }}>
          {PAGE_TITLES[page] || page}
        </h1>
      </div>
      {body}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        busy={confirmBusy}
        onConfirm={runConfirm}
        onCancel={closeConfirm}
      />

      {dueEdit && (
        <div className="modal-backdrop" onClick={() => setDueEdit(null)}>
          <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Extend Due Date</h3>
            </div>
            <form
              className="form-grid"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setDueErr('');
                if (!dueValue) return setDueErr('Please choose a due date.');
                if (dueValue < day()) return setDueErr('Due date cannot be in the past.');
                const res = await updateDueDate(dueEdit.id, dueValue);
                if (res.ok) setDueEdit(null);
                else setDueErr(res.error.message);
              }}
            >
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                Book: <strong>{title(dueEdit.bookId)}</strong> · Borrower: <strong>{name(dueEdit.userId)}</strong>
              </p>
              <label className="form-field">
                <span>New Due Date</span>
                <input
                  type="date"
                  min={day()}
                  value={dueValue}
                  onChange={(e) => {
                    setDueValue(e.target.value);
                    setDueErr('');
                  }}
                />
                <FieldError message={dueErr} />
              </label>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setDueEdit(null)}>Cancel</button>
                <button type="submit" className="btn-orange">Save Due Date</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ===================== BOOK MANAGEMENT ===================== */
function BooksManager({ openConfirm }) {
  const { db, available, saveBook, deleteBook } = useApp();
  const emptyForm = {
    title: '',
    subtitle: '',
    author: '',
    category: '',
    isbn: '',
    copies: '1',
    price: '399',
    mrp: '',
    year: '',
    language: 'English',
    seller: 'BookNest Official',
    description: '',
  };
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [availFilter, setAvailFilter] = useState('all');

  const categoryNames = useMemo(() => {
    const set = new Set([
      ...(db.categories || []).map((c) => c.name),
      ...db.books.map((b) => b.category).filter(Boolean),
    ]);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [db.categories, db.books]);

  const startEdit = (b) => {
    setEditId(b.id);
    setForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      author: b.author || '',
      category: b.category || '',
      isbn: b.isbn || '',
      copies: String(b.copies ?? 0),
      price: String(b.price ?? 0),
      mrp: b.mrp != null ? String(b.mrp) : '',
      year: b.year != null ? String(b.year) : '',
      language: b.language || 'English',
      seller: b.seller || 'BookNest Official',
      description: b.description || '',
    });
    setErrors({});
    setApiErr('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setEditId(null);
    setForm(emptyForm);
    setErrors({});
    setApiErr('');
  };

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
    if (apiErr) setApiErr('');
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 2) e.title = 'Title is required (min 2 characters).';
    if (form.author.trim().length < 2) e.author = 'Author name is required.';
    if (form.category.trim().length < 2) e.category = 'Category is required.';
    const isbnClean = cleanIsbn(form.isbn);
    if (!isbnClean) e.isbn = 'ISBN is required.';
    else if (!ISBN_RE.test(isbnClean)) e.isbn = 'Enter a valid 10- or 13-digit ISBN (hyphens allowed).';
    const copiesNum = Number(form.copies);
    if (form.copies === '' || !Number.isInteger(copiesNum) || copiesNum < 0)
      e.copies = 'Copies must be a whole number (0 or more).';
    const priceNum = Number(form.price);
    if (form.price === '' || !Number.isFinite(priceNum) || priceNum < 0)
      e.price = 'Price must be 0 or greater.';
    if (form.mrp !== '') {
      const mrpNum = Number(form.mrp);
      if (!Number.isFinite(mrpNum) || mrpNum < 0) e.mrp = 'MRP must be 0 or greater.';
      else if (Number.isFinite(priceNum) && mrpNum < priceNum) e.mrp = 'MRP cannot be less than price.';
    }
    if (form.year !== '') {
      const y = Number(form.year);
      if (!Number.isInteger(y) || y < 1000 || y > 2100) e.year = 'Enter a valid year (1000–2100).';
    }
    if (form.description.trim().length < 5) e.description = 'Description must be at least 5 characters.';
    if (editId) {
      const issuedCount = db.books.find((b) => b.id === editId)?.issuedCount || 0;
      if (Number.isInteger(copiesNum) && copiesNum < issuedCount)
        e.copies = `Cannot be less than ${issuedCount} currently issued copy/copies.`;
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setApiErr('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy(true);
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      isbn: form.isbn.trim(),
      copies: parseInt(form.copies, 10),
      price: Math.round(Number(form.price)),
      mrp: form.mrp !== '' ? Math.round(Number(form.mrp)) : null,
      year: form.year !== '' ? parseInt(form.year, 10) : null,
      language: form.language.trim() || 'English',
      seller: form.seller.trim() || 'BookNest Official',
      description: form.description.trim(),
    };
    const res = await saveBook(editId, payload);
    setBusy(false);
    if (res.ok) {
      reset();
    } else {
      if (res.error.fields && Object.keys(res.error.fields).length) setErrors(res.error.fields);
      setApiErr(res.error.message);
    }
  };

  const filtered = db.books.filter((b) => {
    const hay = `${b.title} ${b.author} ${b.isbn} ${b.category}`.toLowerCase();
    const matchQ = !q.trim() || hay.includes(q.trim().toLowerCase());
    const matchCat = !catFilter || b.category === catFilter;
    const avail = available(b);
    const matchAvail =
      availFilter === 'all' ||
      (availFilter === 'available' && avail > 0) ||
      (availFilter === 'low' && avail > 0 && avail <= 1) ||
      (availFilter === 'out' && avail === 0);
    return matchQ && matchCat && matchAvail;
  });

  return (
    <>
      <div className="soft-card" style={{ marginBottom: 22 }}>
        <h3 style={{ margin: '0 0 14px' }}>{editId ? 'Edit Book Details' : 'Add a New Book'}</h3>
        <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
        <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: apiErr ? 10 : 0 }}>
          <div className="form-row-3">
            <label className="form-field">
              <span>Title *</span>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Clean Architecture" />
              <FieldError message={errors.title} />
            </label>
            <label className="form-field">
              <span>Author *</span>
              <input value={form.author} onChange={(e) => set('author', e.target.value)} placeholder="e.g. Robert C. Martin" />
              <FieldError message={errors.author} />
            </label>
            <label className="form-field">
              <span>Category *</span>
              <input
                list="booknest-categories"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                placeholder="Select or type category"
              />
              <datalist id="booknest-categories">
                {categoryNames.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <FieldError message={errors.category} />
            </label>
          </div>
          <div className="form-row-4">
            <label className="form-field">
              <span>ISBN *</span>
              <input value={form.isbn} onChange={(e) => set('isbn', e.target.value)} placeholder="978-0132350884" />
              <FieldError message={errors.isbn} />
            </label>
            <label className="form-field">
              <span>Total Copies *</span>
              <input type="number" min="0" step="1" value={form.copies} onChange={(e) => set('copies', e.target.value)} />
              <FieldError message={errors.copies} />
            </label>
            <label className="form-field">
              <span>Price (₹) *</span>
              <input type="number" min="0" step="1" value={form.price} onChange={(e) => set('price', e.target.value)} />
              <FieldError message={errors.price} />
            </label>
            <label className="form-field">
              <span>MRP (₹)</span>
              <input type="number" min="0" step="1" value={form.mrp} onChange={(e) => set('mrp', e.target.value)} placeholder="Optional" />
              <FieldError message={errors.mrp} />
            </label>
          </div>
          <div className="form-row-3">
            <label className="form-field">
              <span>Publication Year</span>
              <input type="number" min="1000" max="2100" value={form.year} onChange={(e) => set('year', e.target.value)} placeholder="e.g. 2022" />
              <FieldError message={errors.year} />
            </label>
            <label className="form-field">
              <span>Language</span>
              <input value={form.language} onChange={(e) => set('language', e.target.value)} />
            </label>
            <label className="form-field">
              <span>Subtitle / Edition</span>
              <input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} placeholder="Optional" />
            </label>
          </div>
          <label className="form-field">
            <span>Description *</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Short summary of the book..."
            />
            <FieldError message={errors.description} />
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" className="btn-orange" disabled={busy}>
              {busy ? 'Saving…' : editId ? 'Save Changes' : 'Add Book'}
            </button>
            {editId && (
              <button type="button" className="btn-outline" onClick={reset}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search catalogue by title, author, or ISBN..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="">All categories</option>
          {categoryNames.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={availFilter} onChange={(e) => setAvailFilter(e.target.value)}>
          <option value="all">All stock</option>
          <option value="available">Available</option>
          <option value="low">Low stock (1 left)</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <Table
        head={['Book', 'Category', 'ISBN', 'Price', 'Availability', 'Action']}
        emptyMessage="No books match your filter."
        rows={filtered.map((b) => {
          const avail = available(b);
          const tone = avail === 0 ? 'out' : avail <= 1 ? 'low' : 'available';
          return [
            <div key={`t-${b.id}`}>
              <Link to={`/books/${b.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>
                {b.title}
              </Link>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{b.author}</div>
            </div>,
            b.category,
            <span key={`i-${b.id}`} style={{ fontSize: '0.83rem', fontFamily: 'monospace' }}>{b.isbn}</span>,
            `₹${b.price}`,
            <div key={`a-${b.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <strong>{avail} / {b.copies} available</strong>
              <StatusBadge status={tone} label={avail === 0 ? 'Out of stock' : avail <= 1 ? 'Low stock' : 'Available'} />
            </div>,
            <span key={`act-${b.id}`} style={{ display: 'inline-flex', gap: 6 }}>
              <button type="button" className="portal-btn" onClick={() => startEdit(b)}>Edit</button>
              <button
                type="button"
                className="portal-btn portal-btn-danger"
                onClick={() =>
                  openConfirm({
                    title: 'Delete Book',
                    message: `Permanently delete "${b.title}"? This also clears wishlist/cart entries for this book.`,
                    confirmLabel: 'Delete Book',
                    danger: true,
                    action: () => deleteBook(b.id),
                  })
                }
              >
                Delete
              </button>
            </span>,
          ];
        })}
      />
    </>
  );
}

/* ===================== CATEGORY MANAGEMENT ===================== */
function CategoryManager({ openConfirm }) {
  const { db, available, saveCategory, deleteCategory } = useApp();
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [busy, setBusy] = useState(false);

  const cats = useMemo(() => {
    const base = db.categories || [];
    const seen = new Set(base.map((c) => c.name.toLowerCase()));
    const extra = [...new Set(db.books.map((b) => b.category).filter((c) => c && !seen.has(c.toLowerCase())))].map(
      (n, idx) => ({ id: null, tempKey: `extra-${idx}`, name: n, description: '' })
    );
    return [...base, ...extra].sort((a, b) => a.name.localeCompare(b.name));
  }, [db.categories, db.books]);

  const reset = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setErrors({});
    setApiErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    const err = {};
    const trimmed = name.trim();
    if (trimmed.length < 2) err.name = 'Category name must be at least 2 characters.';
    else if (trimmed.length > 80) err.name = 'Category name must be 80 characters or fewer.';
    if (description.trim().length > 300) err.description = 'Description must be 300 characters or fewer.';
    const dup = cats.find((c) => c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== editId);
    if (dup) err.name = `Category "${trimmed}" already exists.`;
    if (Object.keys(err).length) return setErrors(err);

    setBusy(true);
    const res = await saveCategory(editId, { name: trimmed, description: description.trim() });
    setBusy(false);
    if (res.ok) reset();
    else {
      if (res.error.fields && Object.keys(res.error.fields).length) setErrors(res.error.fields);
      setApiErr(res.error.message);
    }
  };

  return (
    <>
      <div className="soft-card" style={{ marginBottom: 22 }}>
        <h3 style={{ margin: '0 0 12px' }}>{editId ? 'Edit Category' : 'Add New Category'}</h3>
        <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
        <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: apiErr ? 10 : 0 }}>
          <div className="form-row-2">
            <label className="form-field">
              <span>Category Name *</span>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
                placeholder="e.g. Data Science"
              />
              <FieldError message={errors.name} />
            </label>
            <label className="form-field">
              <span>Description</span>
              <input
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((p) => ({ ...p, description: '' }));
                }}
                placeholder="Short description (optional)"
              />
              <FieldError message={errors.description} />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn-orange" disabled={busy}>
              {busy ? 'Saving…' : editId ? 'Save Category' : 'Add Category'}
            </button>
            {editId && (
              <button type="button" className="btn-outline" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <Table
        head={['Category', 'Description', 'Titles', 'Copies (Avail / Total)', 'Action']}
        emptyMessage="No categories created yet."
        rows={cats.map((c) => {
          const matching = db.books.filter((b) => (b.category || '').toLowerCase() === c.name.toLowerCase());
          const totalCopies = matching.reduce((s, b) => s + b.copies, 0);
          const availCopies = matching.reduce((s, b) => s + available(b), 0);
          return [
            <strong>{c.name}</strong>,
            <span key={`d-${c.id || c.tempKey}`} style={{ color: 'var(--muted)' }}>{c.description || '—'}</span>,
            matching.length,
            `${availCopies} / ${totalCopies}`,
            c.id ? (
              <span key={`a-${c.id}`} style={{ display: 'inline-flex', gap: 6 }}>
                <button
                  type="button"
                  className="portal-btn"
                  onClick={() => {
                    setEditId(c.id);
                    setName(c.name);
                    setDescription(c.description || '');
                    setErrors({});
                    setApiErr('');
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-danger"
                  disabled={matching.length > 0}
                  title={matching.length > 0 ? 'Remove or reassign books in this category first' : 'Delete category'}
                  onClick={() =>
                    openConfirm({
                      title: 'Delete Category',
                      message: `Delete empty category "${c.name}"?`,
                      confirmLabel: 'Delete',
                      danger: true,
                      action: () => deleteCategory(c.id),
                    })
                  }
                >
                  Delete
                </button>
              </span>
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Derived from books</span>
            ),
          ];
        })}
      />
    </>
  );
}

/* ===================== AUTHOR MANAGEMENT ===================== */
function AuthorManager() {
  const { db, renameBooks } = useApp();
  const [editing, setEditing] = useState(null);
  const [newName, setNewName] = useState('');
  const [err, setErr] = useState('');

  const authors = [...new Set(db.books.map((b) => b.author))].sort((a, b) => a.localeCompare(b));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (newName.trim().length < 2) return setErr('Enter a valid author name (at least 2 characters).');
    if (newName.trim() === editing) return setEditing(null);
    const res = await renameBooks('author', editing, newName.trim());
    if (res.ok) {
      setEditing(null);
      setNewName('');
    } else {
      setErr(res.error.message);
    }
  };

  return (
    <>
      {editing && (
        <div className="soft-card" style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 10px' }}>Rename Author: {editing}</h3>
          <form onSubmit={submit} className="filter-bar" style={{ margin: 0, boxShadow: 'none', padding: 0, border: 0 }} noValidate>
            <input
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setErr('');
              }}
              placeholder="New author name"
            />
            <button type="submit" className="btn-orange">Save Name</button>
            <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </form>
          <FieldError message={err} />
        </div>
      )}
      <Table
        head={['Author', 'Titles', 'Total Copies', 'Action']}
        rows={authors.map((a) => {
          const list = db.books.filter((b) => b.author === a);
          return [
            <strong>{a}</strong>,
            list.length,
            list.reduce((s, b) => s + b.copies, 0),
            <button
              key={a}
              type="button"
              className="portal-btn"
              onClick={() => {
                setEditing(a);
                setNewName(a);
                setErr('');
              }}
            >
              Rename
            </button>,
          ];
        })}
      />
    </>
  );
}

/* ===================== ISSUE BOOKS ===================== */
function IssueBooksPage({ renderLoanTable }) {
  const { db, available, issueBook } = useApp();
  const [params] = useSearchParams();
  const defaultDue = day(db.settings?.loanDays ?? 14);

  const students = db.users.filter((u) => u.role === 'student' && u.active);
  const [userId, setUserId] = useState(students[0]?.id ? String(students[0].id) : '');
  const [bookId, setBookId] = useState(params.get('bookId') || '');
  const [due, setDue] = useState(defaultDue);
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!bookId && db.books.length) {
      const firstAvail = db.books.find((b) => available(b) > 0);
      if (firstAvail) setBookId(String(firstAvail.id));
    }
  }, [db.books, bookId, available]);

  const selectedBook = db.books.find((b) => String(b.id) === String(bookId));
  const selectedStudent = students.find((u) => String(u.id) === String(userId));
  const pendingRequests = db.loans.filter((l) => l.status === 'requested' || l.status === 'reserved');

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    const err = {};
    if (!userId) err.userId = 'Select a student.';
    if (!bookId) err.bookId = 'Select a book.';
    if (selectedBook && available(selectedBook) <= 0) err.bookId = 'Selected book has no copies available.';
    if (!due) err.due = 'Select a due date.';
    else if (due < day()) err.due = 'Due date cannot be in the past.';
    if (selectedBook && selectedStudent) {
      const already = db.loans.find(
        (l) => l.bookId === selectedBook.id && l.userId === selectedStudent.id && l.status === 'issued'
      );
      if (already) err.bookId = `${selectedStudent.name} already has a copy of "${selectedBook.title}" issued.`;
    }
    if (Object.keys(err).length) return setErrors(err);
    setErrors({});
    setBusy(true);
    const res = await issueBook({ bookId: Number(bookId), userId: Number(userId), due });
    setBusy(false);
    if (!res.ok) setApiErr(res.error.message);
  };

  return (
    <>
      <div className="soft-card" style={{ marginBottom: 24 }}>
        <h3 style={{ margin: '0 0 6px' }}>Issue a Book at the Library Desk</h3>
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem' }}>
          Assign an available copy directly to an active student. Default loan period is{' '}
          <strong>{db.settings?.loanDays ?? 14} days</strong> (late fine ₹{db.settings?.finePerDay ?? 5}/day).
        </p>
        <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
        <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: apiErr ? 10 : 0 }}>
          <div className="form-row-3">
            <label className="form-field">
              <span>Student *</span>
              <select
                value={userId}
                onChange={(e) => {
                  setUserId(e.target.value);
                  setErrors((p) => ({ ...p, userId: '' }));
                }}
              >
                <option value="">— Select Student —</option>
                {students.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.studentId || u.email})
                  </option>
                ))}
              </select>
              <FieldError message={errors.userId} />
            </label>
            <label className="form-field">
              <span>Book *</span>
              <select
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  setErrors((p) => ({ ...p, bookId: '' }));
                }}
              >
                <option value="">— Select Book —</option>
                {db.books.map((b) => {
                  const avail = available(b);
                  return (
                    <option key={b.id} value={b.id} disabled={avail <= 0}>
                      {b.title} — {avail}/{b.copies} avail {avail <= 0 ? '(Out of stock)' : ''}
                    </option>
                  );
                })}
              </select>
              <FieldError message={errors.bookId} />
            </label>
            <label className="form-field">
              <span>Due Date *</span>
              <input
                type="date"
                min={day()}
                value={due}
                onChange={(e) => {
                  setDue(e.target.value);
                  setErrors((p) => ({ ...p, due: '' }));
                }}
              />
              <FieldError message={errors.due} />
            </label>
          </div>
          {selectedBook && selectedStudent && (
            <div className="issue-preview">
              Issuing <strong>{selectedBook.title}</strong> ({available(selectedBook)} of {selectedBook.copies} avail) to{' '}
              <strong>{selectedStudent.name}</strong> · Due <strong>{due}</strong>
            </div>
          )}
          <div>
            <button type="submit" className="btn-orange" disabled={busy || !students.length}>
              {busy ? 'Issuing…' : 'Issue Book Now'}
            </button>
          </div>
        </form>
      </div>

      <h2 className="subhead">Pending Requests &amp; Reservations ({pendingRequests.length})</h2>
      {renderLoanTable(pendingRequests, { showQueue: true, emptyMessage: 'No pending requests or reservations.' })}
    </>
  );
}

/* ===================== RETURN BOOKS / TRANSACTIONS ===================== */
function TransactionsPage({ renderLoanTable, showAllDefault = false }) {
  const { db } = useApp();
  const [tab, setTab] = useState(showAllDefault ? 'all' : 'issued');
  const [q, setQ] = useState('');

  const filtered = db.loans.filter((l) => {
    const bk = db.books.find((b) => b.id === l.bookId);
    const u = db.users.find((x) => x.id === l.userId);
    const hay = `${bk?.title || ''} ${bk?.author || ''} ${u?.name || ''} ${u?.email || ''} ${u?.studentId || ''}`.toLowerCase();
    const matchQ = !q.trim() || hay.includes(q.trim().toLowerCase());
    if (!matchQ) return false;
    if (tab === 'all') return true;
    if (tab === 'issued') return l.status === 'issued';
    if (tab === 'overdue') return l.status === 'issued' && l.due && l.due < day();
    if (tab === 'due-soon') return l.status === 'issued' && l.due && l.due >= day() && l.due <= day(3);
    if (tab === 'returned') return l.status === 'returned';
    return true;
  });

  const tabs = [
    ['issued', `Active Issued (${db.loans.filter((l) => l.status === 'issued').length})`],
    ['overdue', `Overdue (${db.loans.filter((l) => l.status === 'issued' && l.due && l.due < day()).length})`],
    ['due-soon', `Due Soon (${db.loans.filter((l) => l.status === 'issued' && l.due && l.due >= day() && l.due <= day(3)).length})`],
    ['returned', `Returned (${db.loans.filter((l) => l.status === 'returned').length})`],
    ['all', `All Records (${db.loans.length})`],
  ];

  return (
    <>
      <div className="tab-chips">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`tab-chip ${tab === k ? 'active' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="filter-bar">
        <input
          placeholder="Search by book title, author, student name, email, or ID..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {renderLoanTable(filtered, { emptyMessage: 'No loan records match the selected view.' })}
    </>
  );
}

/* ===================== FINES DISPLAY ===================== */
function FinesPage({ loans, mine, openConfirm }) {
  const { db, fine, payFine } = useApp();
  const [filter, setFilter] = useState('all');
  const titleOf = (id) => db.books.find((b) => b.id === id)?.title || 'Removed book';
  const nameOf = (id) => db.users.find((u) => u.id === id)?.name || '—';

  const fined = loans.filter((l) => fine(l) > 0);
  const totalFines = fined.reduce((s, l) => s + fine(l), 0);
  const unpaidFines = fined.filter((l) => !l.finePaid).reduce((s, l) => s + fine(l), 0);
  const paidFines = fined.filter((l) => l.finePaid).reduce((s, l) => s + fine(l), 0);

  const visible = fined.filter((l) => {
    if (filter === 'unpaid') return !l.finePaid;
    if (filter === 'paid') return Boolean(l.finePaid);
    return true;
  });

  return (
    <>
      <Stats
        items={[
          ['Total Fines', `₹${totalFines}`, `${fined.length} record(s)`],
          ['Unpaid / Accruing', `₹${unpaidFines}`, `${fined.filter((l) => !l.finePaid).length} pending`, unpaidFines > 0 ? 'danger' : 'success'],
          ['Collected / Paid', `₹${paidFines}`, `${fined.filter((l) => l.finePaid).length} settled`, 'success'],
          ['Fine Rate', `₹${db.settings?.finePerDay ?? 5}/day`, `After ${db.settings?.loanDays ?? 14}-day loan`],
        ]}
      />

      <div className="tab-chips">
        <button type="button" className={`tab-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All Fines ({fined.length})
        </button>
        <button type="button" className={`tab-chip ${filter === 'unpaid' ? 'active' : ''}`} onClick={() => setFilter('unpaid')}>
          Unpaid ({fined.filter((l) => !l.finePaid).length})
        </button>
        <button type="button" className={`tab-chip ${filter === 'paid' ? 'active' : ''}`} onClick={() => setFilter('paid')}>
          Paid ({fined.filter((l) => l.finePaid).length})
        </button>
      </div>

      <Table
        head={mine ? ['Book', 'Status', 'Due Date', 'Returned', 'Days Late', 'Fine', 'Payment'] : ['Book', 'Student', 'Status', 'Due Date', 'Returned', 'Days Late', 'Fine', 'Payment', 'Action']}
        emptyMessage="No fines recorded. Keep returning books on time!"
        rows={visible.map((l) => {
          const f = fine(l);
          const daysLate = l.daysOverdue ?? 0;
          const row = [
            <strong>{titleOf(l.bookId)}</strong>,
          ];
          if (!mine) row.push(nameOf(l.userId));
          row.push(
            <StatusBadge key={`s-${l.id}`} status={l.status} />,
            l.due || '—',
            l.returned || 'Not yet',
            daysLate > 0 ? `${daysLate} day(s)` : '—',
            <strong key={`a-${l.id}`} style={{ color: l.finePaid ? '#16a34a' : '#dc2626' }}>₹{f}</strong>,
            <div key={`p-${l.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <StatusBadge
                status={l.finePaid ? 'paid' : l.status === 'issued' ? 'accruing' : 'unpaid'}
                label={l.finePaid ? 'Paid' : l.status === 'issued' ? 'Accruing' : 'Unpaid'}
              />
              {l.finePaidDate && <small style={{ color: 'var(--muted)', fontSize: '0.74rem' }}>{l.finePaidDate}</small>}
            </div>
          );
          if (!mine) {
            row.push(
              !l.finePaid ? (
                <button
                  type="button"
                  className="portal-btn portal-btn-green"
                  onClick={() =>
                    openConfirm({
                      title: 'Confirm Fine Payment',
                      message: `Mark ₹${f} fine for "${titleOf(l.bookId)}" (${nameOf(l.userId)}) as paid?`,
                      confirmLabel: 'Mark Paid',
                      action: () => payFine(l.id),
                    })
                  }
                >
                  Mark Paid
                </button>
              ) : (
                '—'
              )
            );
          }
          return row;
        })}
      />
    </>
  );
}

/* ===================== USERS MANAGEMENT ===================== */
function UsersManager({ only, openConfirm }) {
  const { db, user, addUser, setActive } = useApp();
  const isAdmin = user.role === 'admin';
  const [form, setForm] = useState({ name: '', email: '', password: '', role: only || 'student', studentId: '', department: '' });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    setForm((f) => ({ ...f, role: only || 'student' }));
  }, [only]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
    if (apiErr) setApiErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    const err = {};
    if (form.name.trim().length < 2) err.name = 'Name must be at least 2 characters.';
    if (!EMAIL_RE.test(form.email.trim())) err.email = 'Enter a valid email address.';
    if (form.password.length < 6 || form.password.length > 72) err.password = 'Password must be 6–72 characters.';
    if (Object.keys(err).length) return setErrors(err);

    setBusy(true);
    const res = await addUser({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: only || form.role,
      studentId: form.studentId.trim(),
      department: form.department.trim(),
    });
    setBusy(false);
    if (res.ok) {
      setForm({ name: '', email: '', password: '', role: only || 'student', studentId: '', department: '' });
      setErrors({});
    } else {
      if (res.error.fields && Object.keys(res.error.fields).length) setErrors(res.error.fields);
      setApiErr(res.error.message);
    }
  };

  const filtered = db.users
    .filter((u) => !only || u.role === only)
    .filter((u) => {
      const hay = `${u.name} ${u.email} ${u.studentId || ''} ${u.department || ''} ${u.role}`.toLowerCase();
      return !q.trim() || hay.includes(q.trim().toLowerCase());
    });

  return (
    <>
      {isAdmin && (
        <div className="soft-card" style={{ marginBottom: 22 }}>
          <h3 style={{ margin: '0 0 12px' }}>Add a New {only ? only[0].toUpperCase() + only.slice(1) : 'Account'}</h3>
          <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
          <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: apiErr ? 10 : 0 }}>
            <div className="form-row-3">
              <label className="form-field">
                <span>Full Name *</span>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Full name" />
                <FieldError message={errors.name} />
              </label>
              <label className="form-field">
                <span>Email *</span>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="user@booknest.test" />
                <FieldError message={errors.email} />
              </label>
              <label className="form-field">
                <span>Password *</span>
                <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Min 6 characters" />
                <FieldError message={errors.password} />
              </label>
            </div>
            <div className="form-row-3">
              {!only && (
                <label className="form-field">
                  <span>Role</span>
                  <select value={form.role} onChange={(e) => set('role', e.target.value)}>
                    <option value="student">Student</option>
                    <option value="librarian">Librarian</option>
                  </select>
                </label>
              )}
              <label className="form-field">
                <span>Student / Staff ID</span>
                <input value={form.studentId} onChange={(e) => set('studentId', e.target.value)} placeholder="Optional" />
              </label>
              <label className="form-field">
                <span>Department</span>
                <input value={form.department} onChange={(e) => set('department', e.target.value)} placeholder="Optional" />
              </label>
            </div>
            <div>
              <button type="submit" className="btn-orange" disabled={busy}>
                {busy ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <input placeholder="Search users by name, email, ID, or department..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <Table
        head={['Name', 'Email', 'Department / ID', 'Role', 'Status', 'Active Loans', 'Action']}
        emptyMessage="No users match your search."
        rows={filtered.map((u) => {
          const activeLoans = db.loans.filter((l) => l.userId === u.id && l.status === 'issued').length;
          return [
            <strong>{u.name}</strong>,
            u.email,
            <div key={`d-${u.id}`}>
              <div>{u.department || '—'}</div>
              {u.studentId && <small style={{ color: 'var(--muted)' }}>{u.studentId}</small>}
            </div>,
            <StatusBadge key={`r-${u.id}`} status={u.role} />,
            <StatusBadge key={`s-${u.id}`} status={u.active ? 'active' : 'inactive'} />,
            activeLoans,
            isAdmin && u.id !== user.id ? (
              <button
                type="button"
                className={`portal-btn ${u.active ? 'portal-btn-danger' : 'portal-btn-green'}`}
                onClick={() =>
                  openConfirm({
                    title: u.active ? 'Deactivate Account' : 'Activate Account',
                    message: `${u.active ? 'Deactivate' : 'Reactivate'} ${u.name}'s account (${u.email})?`,
                    confirmLabel: u.active ? 'Deactivate' : 'Activate',
                    danger: u.active,
                    action: () => setActive(u.id, !u.active),
                  })
                }
              >
                {u.active ? 'Deactivate' : 'Activate'}
              </button>
            ) : (
              '—'
            ),
          ];
        })}
      />
    </>
  );
}

/* ===================== PROFILE ===================== */
function ProfilePage() {
  const { user, saveProfile } = useApp();
  const [name, setName] = useState(user.name || '');
  const [department, setDepartment] = useState(user.department || '');
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    setSaved(false);
    const err = {};
    if (name.trim().length < 2) err.name = 'Full name must be at least 2 characters.';
    if (department.trim().length > 100) err.department = 'Department must be 100 characters or fewer.';
    if (Object.keys(err).length) return setErrors(err);
    setBusy(true);
    const res = await saveProfile({ name: name.trim(), department: department.trim() });
    setBusy(false);
    if (res.ok) setSaved(true);
    else {
      if (res.error.fields && Object.keys(res.error.fields).length) setErrors(res.error.fields);
      setApiErr(res.error.message);
    }
  };

  return (
    <div className="soft-card" style={{ maxWidth: 620 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
        <div>
          <small style={{ color: 'var(--muted)', display: 'block' }}>Email</small>
          <strong>{user.email}</strong>
        </div>
        <div style={{ marginLeft: 18 }}>
          <small style={{ color: 'var(--muted)', display: 'block' }}>Role</small>
          <StatusBadge status={user.role} />
        </div>
        {user.studentId && (
          <div style={{ marginLeft: 18 }}>
            <small style={{ color: 'var(--muted)', display: 'block' }}>Student ID</small>
            <strong>{user.studentId}</strong>
          </div>
        )}
      </div>

      <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
      {saved && <AlertBanner type="success" message="Profile updated successfully." onClose={() => setSaved(false)} />}

      <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: 12 }}>
        <label className="form-field">
          <span>Full Name *</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: '' }));
              setSaved(false);
            }}
          />
          <FieldError message={errors.name} />
        </label>
        <label className="form-field">
          <span>Department</span>
          <input
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setErrors((p) => ({ ...p, department: '' }));
              setSaved(false);
            }}
            placeholder="e.g. Computer Science"
          />
          <FieldError message={errors.department} />
        </label>
        <div>
          <button type="submit" className="btn-orange" disabled={busy}>
            {busy ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ===================== LIBRARY SETTINGS ===================== */
function SettingsPage() {
  const { db, saveSettings } = useApp();
  const [loanDays, setLoanDays] = useState(String(db.settings?.loanDays ?? 14));
  const [finePerDay, setFinePerDay] = useState(String(db.settings?.finePerDay ?? 5));
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setApiErr('');
    setSaved(false);
    const err = {};
    const ld = Number(loanDays);
    const fd = Number(finePerDay);
    if (loanDays === '' || !Number.isInteger(ld) || ld < 1 || ld > 180) err.loanDays = 'Loan period must be a whole number between 1 and 180 days.';
    if (finePerDay === '' || !Number.isInteger(fd) || fd < 0 || fd > 1000) err.finePerDay = 'Fine rate must be a whole number between ₹0 and ₹1000.';
    if (Object.keys(err).length) return setErrors(err);
    setBusy(true);
    const res = await saveSettings({ loanDays: ld, finePerDay: fd });
    setBusy(false);
    if (res.ok) setSaved(true);
    else {
      if (res.error.fields && Object.keys(res.error.fields).length) setErrors(res.error.fields);
      setApiErr(res.error.message);
    }
  };

  return (
    <div className="soft-card" style={{ maxWidth: 620 }}>
      <h3 style={{ margin: '0 0 6px' }}>Circulation &amp; Fine Rules</h3>
      <p style={{ margin: '0 0 16px', fontSize: '0.9rem' }}>
        Configure default due dates and daily overdue fines applied across the entire library.
      </p>
      <AlertBanner type="error" message={apiErr} onClose={() => setApiErr('')} />
      {saved && <AlertBanner type="success" message="Library settings saved." onClose={() => setSaved(false)} />}

      <form className="form-grid" onSubmit={submit} noValidate style={{ marginTop: 12 }}>
        <div className="form-row-2">
          <label className="form-field">
            <span>Default Loan Period (days) *</span>
            <input
              type="number"
              min="1"
              max="180"
              value={loanDays}
              onChange={(e) => {
                setLoanDays(e.target.value);
                setErrors((p) => ({ ...p, loanDays: '' }));
                setSaved(false);
              }}
            />
            <FieldError message={errors.loanDays} />
          </label>
          <label className="form-field">
            <span>Overdue Fine per Day (₹) *</span>
            <input
              type="number"
              min="0"
              max="1000"
              value={finePerDay}
              onChange={(e) => {
                setFinePerDay(e.target.value);
                setErrors((p) => ({ ...p, finePerDay: '' }));
                setSaved(false);
              }}
            />
            <FieldError message={errors.finePerDay} />
          </label>
        </div>
        <div className="issue-preview">
          Example: A book borrowed today will be due on <strong>{day(Math.max(1, parseInt(loanDays, 10) || 14))}</strong>. Returning 5 days late will accrue{' '}
          <strong>₹{5 * Math.max(0, parseInt(finePerDay, 10) || 0)}</strong>.
        </div>
        <div>
          <button type="submit" className="btn-orange" disabled={busy}>
            {busy ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
