import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, setToken, clearToken } from '../services/api';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [db, setDb] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const latest = useRef(0);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now() + Math.random(), message, type });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.type === 'error' ? 4500 : 3000;
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast]);

  const refresh = useCallback(async () => {
    const n = ++latest.current;
    let data;
    try {
      data = await api('/state');
    } catch (e) {
      if (e.status !== 401) throw e;
      clearToken();
      data = await api('/state');
    }
    if (n === latest.current) {
      setLoadError('');
      setDb({ ...data, categories: data.categories || [] });
    }
    return data;
  }, []);

  useEffect(() => {
    refresh().catch((e) => setLoadError(e.message));
  }, [refresh]);

  if (!db) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 32,
          background: 'var(--bg)',
          color: 'var(--ink)',
          textAlign: 'center',
        }}
      >
        <div className="soft-card" style={{ maxWidth: 460 }}>
          <h2 style={{ margin: '0 0 8px' }}>
            {loadError ? 'Unable to Connect to BookNest' : 'Loading BookNest…'}
          </h2>
          <p style={{ margin: '0 0 18px', color: 'var(--muted)' }}>
            {loadError
              ? `${loadError} Please make sure the Spring Boot server is running on http://localhost:8080.`
              : 'Connecting to the backend server…'}
          </p>
          {loadError && (
            <button
              type="button"
              className="btn-orange"
              onClick={() => {
                setLoadError('');
                refresh().catch((e) => setLoadError(e.message));
              }}
            >
              Retry Connection
            </button>
          )}
        </div>
      </div>
    );
  }

  // Call the server, then reload state. Returns { ok, data, error } and shows a toast.
  const run = async (path, method, body, successMessage, { silentError = false } = {}) => {
    try {
      const data = await api(path, method, body);
      await refresh();
      if (successMessage) {
        const msg = typeof successMessage === 'function' ? successMessage(data) : successMessage;
        if (msg) notify(msg, 'success');
      }
      return { ok: true, data };
    } catch (e) {
      if (e.status === 401) await refresh().catch(() => {});
      if (!silentError) notify(e.message || 'Operation failed.', 'error');
      return { ok: false, error: e };
    }
  };

  const signIn = async (path, body, remember) => {
    const { token, user } = await api(path, 'POST', body);
    setToken(token, remember);
    await refresh();
    return user;
  };

  const { wishlist, cart } = db;
  const titleOf = (id) => db.books.find((b) => b.id === id)?.title || 'Book';

  return (
    <Ctx.Provider
      value={{
        db,
        user: db.user,
        refresh,
        login: (email, password, remember) => signIn('/auth/login', { email, password, remember }, remember),
        register: (data, remember) => signIn('/auth/register', data, remember),
        logout: () => {
          clearToken();
          refresh().catch(() => {});
          notify('Signed out successfully.', 'info');
        },
        available: (b) => Math.max(0, b?.available ?? b?.copies ?? 0),
        fine: (l) => l?.fine || 0,
        borrow: (b) =>
          run(
            '/loans',
            'POST',
            { bookId: b.id },
            b.available > 0
              ? `Borrow request sent for "${b.title}".`
              : `Reservation placed for "${b.title}".`
          ),
        issueBook: (data) => run('/loans/issue', 'POST', data, 'Book issued successfully.'),
        move: (loan, status, due) =>
          run(
            `/loans/${loan.id}`,
            'PUT',
            due ? { status, due } : { status },
            status === 'issued'
              ? 'Loan approved & book issued.'
              : status === 'returned'
                ? (data) =>
                    data?.fine > 0 && !data.finePaid
                      ? `Book marked returned. Fine due: ₹${data.fine}.`
                      : 'Book marked returned.'
                : 'Request rejected.'
          ),
        updateDueDate: (loanId, due) => run(`/loans/${loanId}/due`, 'PUT', { due }, `Due date updated to ${due}.`),
        payFine: (loanId) => run(`/loans/${loanId}/pay-fine`, 'PUT', undefined, 'Fine marked as paid.'),
        cancelLoan: (loanId) => run(`/loans/${loanId}`, 'DELETE', undefined, 'Request/reservation cancelled.'),
        fetchReports: () => api('/reports'),
        addUser: (data) => run('/users', 'POST', data, 'Account created.', { silentError: true }),
        setActive: (id, active) =>
          run(`/users/${id}/active`, 'PUT', { active }, active ? 'Account activated.' : 'Account deactivated.'),
        saveProfile: (data) => run('/me', 'PUT', data, 'Profile updated.', { silentError: true }),
        saveSettings: (data) => run('/settings', 'PUT', data, 'Library settings saved.', { silentError: true }),
        saveBook: (id, data) =>
          run(id ? `/books/${id}` : '/books', id ? 'PUT' : 'POST', data, id ? 'Book updated.' : 'Book added to catalogue.', {
            silentError: true,
          }),
        deleteBook: (id) => run(`/books/${id}`, 'DELETE', undefined, 'Book deleted.'),
        saveCategory: (id, data) =>
          run(
            id ? `/categories/${id}` : '/categories',
            id ? 'PUT' : 'POST',
            data,
            id ? 'Category updated.' : 'Category created.',
            { silentError: true }
          ),
        deleteCategory: (id) => run(`/categories/${id}`, 'DELETE', undefined, 'Category deleted.'),
        renameBooks: (field, from, to) =>
          run('/books/rename', 'PUT', { field, from, to }, `Renamed "${from}" to "${to}".`, { silentError: true }),
        wishlist,
        toggleWishlist: (id) => {
          const saved = wishlist.includes(id);
          return run(
            `/wishlist/${id}`,
            saved ? 'DELETE' : 'PUT',
            undefined,
            saved ? 'Removed from wishlist.' : 'Saved to your wishlist ♥'
          );
        },
        cart,
        cartCount: cart.reduce((s, i) => s + i.qty, 0),
        addToCart: (id, qty = 1) =>
          run(`/cart/${id}?qty=${qty}&add=true`, 'PUT', undefined, `Added ${qty} × "${titleOf(id)}" to cart.`),
        updateCartQty: (id, qty) => run(`/cart/${id}?qty=${qty}`, 'PUT'),
        removeFromCart: (id) => run(`/cart/${id}?qty=0`, 'PUT', undefined, 'Removed from cart.'),
        clearCart: () => run('/cart', 'DELETE'),
        cartOpen,
        setCartOpen,
        toast,
        notify,
        dismissToast,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
