import { useEffect, type ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";
import { Logo, PageLoader } from "./components/ui";
import Landing from "./pages/Landing";
import Explore from "./pages/Explore";
import RestaurantMenu from "./pages/RestaurantMenu";
import TrackOrder from "./pages/TrackOrder";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Onboarding from "./pages/Onboarding";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import Orders from "./pages/dashboard/Orders";
import Menus from "./pages/dashboard/Menus";
import Customers from "./pages/dashboard/Customers";
import RestaurantSettings from "./pages/dashboard/RestaurantSettings";
import Account from "./pages/dashboard/Account";

/** Signed-in owners only. `needsRestaurant` also sends owners without a venue to onboarding. */
function RequireOwner({ children, needsRestaurant = true }: { children: ReactNode; needsRestaurant?: boolean }) {
  const { user, restaurant, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Opening your dashboard" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (needsRestaurant && !restaurant) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

/** Keeps signed-in owners out of the sign-in/sign-up pages. */
function GuestOnly({ children }: { children: ReactNode }) {
  const { user, restaurant, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={restaurant ? "/dashboard" : "/onboarding"} replace />;
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-950 px-4 text-center text-ivory-50">
      <Logo light />
      <p className="mt-12 font-display text-8xl italic text-gold-400">404</p>
      <h1 className="mt-4 font-display text-3xl">This table isn't set.</h1>
      <p className="mt-2 text-ivory-50/60">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-gold mt-8">
        Return home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/restaurants" element={<Explore />} />
              <Route path="/r/:slug" element={<RestaurantMenu />} />
              <Route path="/track" element={<TrackOrder />} />
              <Route path="/track/:code" element={<TrackOrder />} />
              <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
              <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
              <Route path="/onboarding" element={<RequireOwner needsRestaurant={false}><Onboarding /></RequireOwner>} />
              <Route path="/dashboard" element={<RequireOwner><DashboardLayout /></RequireOwner>}>
                <Route index element={<Overview />} />
                <Route path="orders" element={<Orders />} />
                <Route path="menu" element={<Menus />} />
                <Route path="customers" element={<Customers />} />
                <Route path="restaurant" element={<RestaurantSettings />} />
                <Route path="account" element={<Account />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
