import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, setToken, clearToken } from '../services/api';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [db, setDb] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const latest = useRef(0);

  const notify = useCallback((msg) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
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
    if (n === latest.current) setDb(data); // ignore replies that arrive out of order
  }, []);

  useEffect(() => {
    refresh().catch((e) => setLoadError(e.message));
  }, [refresh]);

  if (!db) {
    return <p style={{ padding: 40 }}>{loadError ? `Cannot reach the server: ${loadError}` : 'Loading…'}</p>;
  }

  // Call the server, then reload the data. Returns true on success.
  const run = async (path, method, body, message) => {
    try {
      await api(path, method, body);
      await refresh();
      if (message) notify(message);
      return true;
    } catch (e) {
      if (e.status === 401) await refresh().catch(() => {});
      alert(e.message);
      return false;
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
        login: (email, password, remember) => signIn('/auth/login', { email, password, remember }, remember),
        register: (data, remember) => signIn('/auth/register', data, remember),
        logout: () => {
          clearToken();
          refresh().catch(() => {});
          notify('Signed out');
        },
        available: (b) => b.available,
        fine: (l) => l.fine,
        borrow: (b) => run('/loans', 'POST', { bookId: b.id },
          b.available > 0 ? 'Borrow request sent to librarian.' : 'Book reserved.'),
        move: (loan, status) => run(`/loans/${loan.id}`, 'PUT', { status }),
        addUser: (data) => run('/users', 'POST', data),
        setActive: (id, active) => run(`/users/${id}/active`, 'PUT', { active }),
        saveProfile: (data) => run('/me', 'PUT', data),
        saveSettings: (data) => run('/settings', 'PUT', data),
        saveBook: (id, data) => run(id ? `/books/${id}` : '/books', id ? 'PUT' : 'POST', data),
        deleteBook: (id) => run(`/books/${id}`, 'DELETE'),
        renameBooks: (field, from, to) => run('/books/rename', 'PUT', { field, from, to }),
        wishlist,
        toggleWishlist: (id) => {
          const saved = wishlist.includes(id);
          return run(`/wishlist/${id}`, saved ? 'DELETE' : 'PUT', undefined,
            saved ? 'Removed from wishlist' : 'Saved to your wishlist ♥');
        },
        cart,
        cartCount: cart.reduce((s, i) => s + i.qty, 0),
        addToCart: (id, qty = 1) =>
          run(`/cart/${id}?qty=${qty}&add=true`, 'PUT', undefined, `Added ${qty} × "${titleOf(id)}" to cart`),
        updateCartQty: (id, qty) => run(`/cart/${id}?qty=${qty}`, 'PUT'),
        removeFromCart: (id) => run(`/cart/${id}?qty=0`, 'PUT'),
        clearCart: () => run('/cart', 'DELETE'),
        cartOpen,
        setCartOpen,
        toast,
        notify,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
