import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiShoppingBag, FiX } from "react-icons/fi";
import clsx from "clsx";
import { Avatar, Logo } from "../ui";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const LINKS = [
  { to: "/restaurants", label: "Restaurants" },
  { to: "/track", label: "Track an order" },
  { to: "/#for-restaurants", label: "For restaurants" },
];

/** Public site navigation. `overlay` renders it transparent over a dark hero until you scroll. */
export default function SiteNav({ overlay = false, onCartClick }: { overlay?: boolean; onCartClick?: () => void }) {
  const { user } = useAuth();
  const cart = useCart();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const solid = !overlay || scrolled || open;

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        solid ? "border-b border-gold-500/10 bg-ink-950/90 backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-8">
        <Logo light />
        <div className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                clsx(
                  "text-[13px] font-medium tracking-wide transition hover:text-gold-300",
                  isActive && !l.to.includes("#") ? "text-gold-300" : "text-ivory-50/75"
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {cart.count > 0 &&
            (onCartClick ? (
              <button onClick={onCartClick} className="relative rounded-full p-2.5 text-ivory-50 hover:bg-ivory-50/10" aria-label={`Cart, ${cart.count} items`}>
                <FiShoppingBag className="text-lg" />
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-ink-950">{cart.count}</span>
              </button>
            ) : (
              <Link to={`/r/${cart.slug}`} className="relative rounded-full p-2.5 text-ivory-50 hover:bg-ivory-50/10" aria-label={`Cart, ${cart.count} items`}>
                <FiShoppingBag className="text-lg" />
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-ink-950">{cart.count}</span>
              </Link>
            ))}
          {user ? (
            <Link to="/dashboard" className="hidden items-center gap-2.5 rounded-full border border-ivory-50/15 py-1 pl-1 pr-4 text-sm text-ivory-50 transition hover:border-gold-400 sm:flex">
              <Avatar name={`${user.fname} ${user.lname}`} src={user.avatar} className="h-8 w-8 text-sm" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden px-3 text-[13px] font-medium text-ivory-50/80 hover:text-gold-300 sm:block">
                Sign in
              </Link>
              <Link to="/signup" className="btn-gold hidden !py-2 sm:inline-flex">
                List your restaurant
              </Link>
            </>
          )}
          <button className="rounded-full p-2.5 text-ivory-50 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-ivory-50/10 px-4 pb-6 pt-2 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="block py-3 font-display text-2xl text-ivory-50">
              {l.label}
            </Link>
          ))}
          <div className="mt-4 flex gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-gold flex-1">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-outline-light flex-1">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-gold flex-1">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
