import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AuthContext';
import { Stats, Table, AlertBanner, StatusBadge, DueBadge } from '../components/ui';
import { exportCsv } from '../services/api';

export default function LibraryReports() {
  const { db, fetchReports, fine, available, notify } = useApp();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchReports();
      setReport(data);
    } catch (e) {
      setError(e.message || 'Could not load library reports.');
    } finally {
      setLoading(false);
    }
  }, [fetchReports]);

  useEffect(() => {
    load();
  }, [load, db.loans.length, db.books.length]);

  const titleOf = (id) => db.books.find((b) => b.id === id)?.title || 'Removed book';
  const userOf = (id) => db.users.find((u) => u.id === id);

  const exportInventory = () => {
    exportCsv(
      'booknest-inventory-report.csv',
      ['ID', 'Title', 'Author', 'Category', 'ISBN', 'Total Copies', 'Available', 'Issued', 'Reserved', 'Price'],
      db.books.map((b) => [
        b.id,
        b.title,
        b.author,
        b.category,
        b.isbn,
        b.copies,
        available(b),
        b.issuedCount ?? Math.max(0, b.copies - available(b)),
        b.reservedCount ?? 0,
        b.price,
      ])
    );
    notify('Inventory report exported as CSV.', 'success');
  };

  const exportLoans = () => {
    exportCsv(
      'booknest-loans-report.csv',
      ['Loan ID', 'Book', 'Student', 'Email', 'Status', 'Issued Date', 'Due Date', 'Returned Date', 'Days Overdue', 'Fine', 'Fine Paid'],
      db.loans.map((l) => {
        const u = userOf(l.userId);
        return [
          l.id,
          titleOf(l.bookId),
          u?.name || '',
          u?.email || '',
          l.status,
          l.date || '',
          l.due || '',
          l.returned || '',
          l.daysOverdue || 0,
          fine(l),
          l.finePaid ? 'Yes' : 'No',
        ];
      })
    );
    notify('All loans report exported as CSV.', 'success');
  };

  const exportOverdue = () => {
    const overdue = report?.overdueLoans || [];
    exportCsv(
      'booknest-overdue-report.csv',
      ['Loan ID', 'Book', 'Student', 'Email', 'Due Date', 'Days Overdue', 'Accrued Fine'],
      overdue.map((l) => {
        const u = userOf(l.userId);
        return [l.id, titleOf(l.bookId), u?.name || '', u?.email || '', l.due || '', l.daysOverdue || 0, fine(l)];
      })
    );
    notify('Overdue report exported as CSV.', 'success');
  };

  const exportFines = () => {
    const fined = db.loans.filter((l) => fine(l) > 0);
    exportCsv(
      'booknest-fines-report.csv',
      ['Loan ID', 'Book', 'Student', 'Status', 'Due Date', 'Returned Date', 'Days Overdue', 'Fine Amount', 'Payment Status'],
      fined.map((l) => [
        l.id,
        titleOf(l.bookId),
        userOf(l.userId)?.name || '',
        l.status,
        l.due || '',
        l.returned || '',
        l.daysOverdue || 0,
        fine(l),
        l.finePaid ? 'Paid' : 'Unpaid',
      ])
    );
    notify('Fines report exported as CSV.', 'success');
  };

  if (loading && !report) {
    return <div className="soft-card">Generating library reports…</div>;
  }

  if (error && !report) {
    return (
      <div className="soft-card">
        <AlertBanner type="error" message={error} />
        <button type="button" className="btn-orange" style={{ marginTop: 12 }} onClick={load}>
          Retry
        </button>
      </div>
    );
  }

  const s = report?.summary || {};
  const cats = report?.categoryBreakdown || [];
  const popular = report?.popularBooks || [];
  const overdueLoans = report?.overdueLoans || [];
  const maxLoans = Math.max(1, ...popular.map((p) => p.loanCount || 0));
  const statusTotal = Math.max(
    1,
    (s.issuedCount || 0) + (s.returnedCount || 0) + (s.requestedCount || 0) + (s.reservedCount || 0) + (s.rejectedCount || 0)
  );
  const statusRows = [
    ['Issued', s.issuedCount || 0, 'issued'],
    ['Returned', s.returnedCount || 0, 'returned'],
    ['Requested', s.requestedCount || 0, 'requested'],
    ['Reserved', s.reservedCount || 0, 'reserved'],
    ['Rejected', s.rejectedCount || 0, 'rejected'],
  ];

  return (
    <div className="reports-page">
      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}

      <div className="toolbar-row no-print">
        <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          Generated on <strong>{s.generatedAt || 'today'}</strong> · Loan period: {db.settings?.loanDays}d · Fine rate: ₹{db.settings?.finePerDay}/day
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="portal-btn portal-btn-soft" onClick={load}>Refresh</button>
          <button type="button" className="portal-btn portal-btn-soft" onClick={exportInventory}>Export Inventory CSV</button>
          <button type="button" className="portal-btn portal-btn-soft" onClick={exportLoans}>Export Loans CSV</button>
          <button type="button" className="portal-btn portal-btn-soft" onClick={exportOverdue}>Export Overdue CSV</button>
          <button type="button" className="portal-btn portal-btn-soft" onClick={exportFines}>Export Fines CSV</button>
          <button type="button" className="portal-btn" onClick={() => window.print()}>Print Report</button>
        </div>
      </div>

      <Stats
        items={[
          ['Total Titles', s.totalTitles ?? 0, `${s.totalCopies ?? 0} total copies`],
          ['Available Copies', s.availableCopies ?? 0, `${s.issuedCount ?? 0} currently issued`, 'success'],
          ['Pending Queue', (s.requestedCount ?? 0) + (s.reservedCount ?? 0), `${s.requestedCount ?? 0} req · ${s.reservedCount ?? 0} res`, 'warning'],
          ['Overdue Loans', s.overdueCount ?? 0, `${s.returnedCount ?? 0} returned total`, s.overdueCount > 0 ? 'danger' : 'success'],
          ['Outstanding Fines', `₹${s.finesOutstanding ?? 0}`, `₹${s.finesCollected ?? 0} collected`, s.finesOutstanding > 0 ? 'danger' : 'success'],
          ['Members', s.studentCount ?? 0, `${s.activeStudentCount ?? 0} active · ${s.librarianCount ?? 0} staff`],
        ]}
      />

      <div className="report-grid">
        <div className="soft-card">
          <h3 style={{ margin: '0 0 14px' }}>Loan Status Distribution</h3>
          <div className="bar-list">
            {statusRows.map(([label, count, tone]) => (
              <div key={label} className="bar-item">
                <div className="bar-head">
                  <StatusBadge status={tone} label={label} />
                  <strong>{count}</strong>
                </div>
                <div className="bar-track">
                  <div className={`bar-fill tone-${tone}`} style={{ width: `${Math.round((count / statusTotal) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="soft-card">
          <h3 style={{ margin: '0 0 14px' }}>Most Borrowed Books</h3>
          {popular.length ? (
            <div className="bar-list">
              {popular.map((b) => (
                <div key={b.bookId} className="bar-item">
                  <div className="bar-head">
                    <span className="bar-title">{b.title}</span>
                    <strong>{b.loanCount} loans</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill tone-orange"
                      style={{ width: `${Math.round(((b.loanCount || 0) / maxLoans) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--muted)' }}>No loan activity recorded yet.</p>
          )}
        </div>
      </div>

      <h2 className="subhead">Category Utilization Report</h2>
      <Table
        head={['Category', 'Titles', 'Total Copies', 'Available', 'Issued', 'Utilization']}
        rows={cats.map((c) => [
          <strong>{c.category}</strong>,
          c.titles,
          c.copies,
          c.available,
          c.issued,
          <div key={c.category} style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 140 }}>
            <div className="bar-track" style={{ flex: 1 }}>
              <div className="bar-fill tone-orange" style={{ width: `${c.utilization}%` }} />
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, minWidth: 34 }}>{c.utilization}%</span>
          </div>,
        ])}
        emptyMessage="No categories available yet."
      />

      <h2 className="subhead">Overdue &amp; Defaulters Report</h2>
      <Table
        head={['Book', 'Student', 'Email', 'Due Date', 'Status', 'Accrued Fine']}
        rows={overdueLoans.map((l) => {
          const u = userOf(l.userId);
          return [
            <strong>{titleOf(l.bookId)}</strong>,
            u?.name || '—',
            u?.email || '—',
            l.due || '—',
            <DueBadge key={`due-${l.id}`} loan={l} />,
            <strong key={`fine-${l.id}`} style={{ color: '#dc2626' }}>₹{fine(l)}</strong>,
          ];
        })}
        emptyMessage="Great news! There are no overdue books right now."
      />
    </div>
  );
}
