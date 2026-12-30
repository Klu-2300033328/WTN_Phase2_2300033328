import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AuthContext';
import { Stats, Table, Catalogue } from '../components/ui';
import { day } from '../services/api';

export default function PortalPage({ role }) {
  const { page } = useParams();
  const app = useApp();
  const { db, user, fine, move, available } = app;
  const mine = role === 'student';
  const loans = db.loans.filter((l) => !mine || l.userId === user.id);
  const issued = loans.filter((l) => l.status === 'issued');
  const title = (id) => db.books.find((b) => b.id === id)?.title || 'Removed book';
  const name = (id) => db.users.find((u) => u.id === id)?.name;
  const act = (l, s, text) => (
    <button className="portal-btn" onClick={() => move(l, s)}>{text}</button>
  );
  const table = (list) => (
    <Table
      head={['Book', 'Student', 'Status', 'Due', 'Fine', 'Action']}
      rows={list.map((l) => [
        title(l.bookId),
        name(l.userId),
        l.status,
        l.due || '-',
        `₹${fine(l)}`,
        mine
          ? '-'
          : l.status === 'requested' || l.status === 'reserved'
            ? <span style={{ display: 'inline-flex', gap: 6 }}>{act(l, 'issued', 'Approve')} {act(l, 'rejected', 'Reject')}</span>
            : l.status === 'issued'
              ? act(l, 'returned', 'Mark returned')
              : '-',
      ])}
    />
  );
  const total = loans.reduce((s, l) => s + fine(l), 0);
  const by = (s) => loans.filter((l) => l.status === s);
  const soon = issued.filter((l) => l.due <= day(3));
  const notes = soon.map((l) => (
    <div key={l.id} className="soft-card" style={{ marginBottom: 10, padding: 14 }}>
      <strong>{title(l.bookId)}</strong> {l.due < day() ? 'was' : 'is'} due on {l.due}.
    </div>
  ));

  let body;
  if (page === 'dashboard' || page === 'analytics') {
    body = (
      <>
        <Stats
          items={
            mine
              ? [
                  ['Currently borrowed', issued.length],
                  ['Due soon or overdue', soon.length],
                  ['Books returned', by('returned').length],
                  ['Outstanding fine', '₹' + total],
                ]
              : [
                  ['Total books', db.books.length],
                  ['Available copies', db.books.reduce((s, b) => s + available(b), 0)],
                  ['Issued', issued.length],
                  ['Pending requests', by('requested').length],
                  ['Overdue', issued.filter((l) => l.due < day()).length],
                ]
          }
        />
        {mine && (
          <>
            {notes}
            <h2 style={{ margin: '26px 0 14px' }}>Recommended books</h2>
            <Catalogue base="/books" limit={3} />
          </>
        )}
        <h2 style={{ margin: '26px 0 14px' }}>Recent transactions</h2>
        {table(loans.slice(-5).reverse())}
      </>
    );
  } else if (mine && page === 'books') body = <Catalogue />;
  else if (page === 'books') body = <Books />;
  else if (page === 'borrowed') body = table([...issued, ...by('requested')]);
  else if (page === 'reservations') body = table(by('reserved'));
  else if (page === 'history') body = table(by('returned'));
  else if (page === 'requests') body = table(by('requested'));
  else if (page === 'transactions') body = table(issued);
  else if (page === 'records') body = table(loans);
  else if (page === 'fines' || page === 'reports') {
    body = (
      <>
        <p style={{ fontWeight: 700 }}>Total fines: ₹{total}</p>
        {table(loans.filter((l) => fine(l) > 0))}
      </>
    );
  } else if (page === 'notifications') body = notes.length ? notes : <p style={{ color: 'var(--muted)' }}>No due date reminders.</p>;
  else if (page === 'categories') body = <Groups field="category" />;
  else if (page === 'authors') body = <Groups field="author" />;
  else if (['users', 'librarians', 'students'].includes(page)) body = <Users only={page === 'users' ? null : page.slice(0, -1)} />;
  else if (page === 'profile') {
    body = (
      <Editor
        key="p"
        fields={['name', 'department']}
        value={user}
        label="Save profile"
        onSave={app.saveProfile}
      />
    );
  } else if (page === 'settings') {
    body = (
      <Editor
        key="s"
        fields={['loanDays', 'finePerDay']}
        value={db.settings}
        label="Save settings"
        onSave={(v) => app.saveSettings({ loanDays: +v.loanDays, finePerDay: +v.finePerDay })}
      />
    );
  } else body = <p>Page not found.</p>;

  return (
    <>
      <h1 className="detail-title" style={{ marginBottom: 20 }}>{page[0].toUpperCase() + page.slice(1)}</h1>
      {body}
    </>
  );
}

function Editor({ fields, value = {}, label, onSave }) {
  return (
    <form
      className="filter-bar"
      onSubmit={async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        const ok = await onSave(Object.fromEntries(new FormData(e.target)));
        if (ok && btn) btn.textContent = 'Saved ✓';
      }}
    >
      {fields.map((f) => (
        <label key={f} style={{ display: 'grid', gap: 4, fontSize: '0.84rem', fontWeight: 700, textTransform: 'capitalize' }}>
          {f}
          <input name={f} defaultValue={value[f]} required />
        </label>
      ))}
      <button className="btn-orange" style={{ alignSelf: 'end', padding: '11px 22px' }}>{label}</button>
    </form>
  );
}

function Books() {
  const { db, saveBook, deleteBook } = useApp();
  const [edit, setEdit] = useState(null);
  const store = async (v) => {
    const ok = await saveBook(edit?.id, { ...edit, ...v, copies: Math.max(0, +v.copies || 0) });
    if (ok) setEdit(null);
    return ok;
  };
  const remove = (b) => {
    if (confirm(`Delete ${b.title}?`)) deleteBook(b.id);
  };
  return (
    <>
      <Editor
        key={edit?.id || db.books.length}
        fields={['title', 'author', 'category', 'isbn', 'copies', 'description']}
        value={edit || {}}
        label={edit ? 'Save changes' : 'Add book'}
        onSave={store}
      />
      <Table
        head={['Title', 'Author', 'Copies', 'Action']}
        rows={db.books.map((b) => [
          b.title,
          b.author,
          b.copies,
          <span style={{ display: 'inline-flex', gap: 6 }}>
            <button className="portal-btn" onClick={() => setEdit(b)}>Edit</button>
            <button className="portal-btn" style={{ background: '#dc2626' }} onClick={() => remove(b)}>Delete</button>
          </span>,
        ])}
      />
    </>
  );
}

function Groups({ field }) {
  const { db, renameBooks } = useApp();
  const rename = (old) => {
    const v = prompt('New name', old)?.trim();
    if (v) renameBooks(field, old, v);
  };
  return (
    <Table
      head={[field, 'Books', 'Action']}
      rows={[...new Set(db.books.map((b) => b[field]))].map((n) => [
        n,
        db.books.filter((b) => b[field] === n).length,
        <button className="portal-btn" onClick={() => rename(n)}>Rename</button>,
      ])}
    />
  );
}

function Users({ only }) {
  const { db, user, addUser, setActive } = useApp();
  const admin = user.role === 'admin';
  const add = (v) => addUser({ ...v, role: only || 'student' });
  return (
    <>
      {admin && (
        <>
          <p style={{ fontWeight: 700 }}>Add a {only || 'student'}</p>
          <Editor key={db.users.length + String(only)} fields={['name', 'email', 'password']} label="Add account" onSave={add} />
        </>
      )}
      <Table
        head={['Name', 'Email', 'Role', 'Action']}
        rows={db.users
          .filter((u) => !only || u.role === only)
          .map((u) => [
            u.name,
            u.email,
            u.role,
            admin && u.id !== user.id ? (
              <button
                className="portal-btn"
                onClick={() => setActive(u.id, !u.active)}
              >
                {u.active ? 'Deactivate' : 'Activate'}
              </button>
            ) : '-',
          ])}
      />
    </>
  );
}
