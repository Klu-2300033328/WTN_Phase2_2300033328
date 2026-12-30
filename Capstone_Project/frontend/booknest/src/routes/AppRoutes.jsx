import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout, Portal } from '../layouts/Layouts';
import { Home, Explore, Details, About, Contact, Forgot, Auth, Wishlist, Sellers, NotFound } from '../pages/public';
import PortalPage from '../pages/portal';
import { useApp } from '../context/AuthContext';

function RequireAuth({ children }) {
  const { user } = useApp();
  return user ? children : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="login" element={<Auth />} />
      <Route path="register" element={<Auth register />} />
      <Route element={<PublicLayout />}>
        <Route path="books" element={<RequireAuth><Explore /></RequireAuth>} />
        <Route path="books/:id" element={<RequireAuth><Details /></RequireAuth>} />
        <Route path="wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />
        <Route path="sellers" element={<RequireAuth><Sellers /></RequireAuth>} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="forgot-password" element={<Forgot />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {['student', 'librarian', 'admin'].map((r) => (
        <Route key={r} path={r} element={<Portal role={r} />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path=":page" element={<PortalPage key={r} role={r} />} />
        </Route>
      ))}
    </Routes>
  );
}
