import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { FiBookOpen, FiExternalLink, FiGrid, FiHome, FiLogOut, FiMenu, FiSettings, FiShoppingBag, FiUser, FiUsers, FiX } from "react-icons/fi";
import clsx from "clsx";
import { Avatar, Logo, Toggle } from "../../components/ui";
import { SignOutDialog } from "../../components/SignOutDialog";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api, errorMessage } from "../../lib/api";
import type { Restaurant } from "../../lib/types";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: FiGrid, end: true },
  { to: "/dashboard/orders", label: "Orders", icon: FiShoppingBag },
  { to: "/dashboard/menu", label: "Menu", icon: FiBookOpen },
  { to: "/dashboard/customers", label: "Guests", icon: FiUsers },
  { to: "/dashboard/restaurant", label: "Restaurant", icon: FiHome },
  { to: "/dashboard/account", label: "My account", icon: FiUser },
];

const TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/orders": "Orders",
  "/dashboard/menu": "Menu",
  "/dashboard/customers": "Guests",
  "/dashboard/restaurant": "Restaurant profile",
  "/dashboard/account": "My account",
};

export interface DashboardOutlet {
  refreshCounts: () => void;
}

export default function DashboardLayout() {
  const { user, restaurant, setRestaurant } = useAuth();
  const { pathname } = useLocation();
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const lastPending = useRef<number | null>(null);

  const refreshCounts = useCallback(() => {
    api
      .get<{ counts: Record<string, number> }>("/orders", { params: { limit: 1 } })
      .then(({ data }) => {
        const c = data.counts;
        setActive((c.pending || 0) + (c.preparing || 0) + (c.ready || 0));
        const pending = c.pending || 0;
        if (lastPending.current !== null && pending > lastPending.current) {
          const n = pending - lastPending.current;
          notify(`${n} new ${n === 1 ? "order" : "orders"} just arrived.`);
        }
        lastPending.current = pending;
      })
      .catch(() => {});
  }, [notify]);

  useEffect(() => {
    refreshCounts();
    const t = setInterval(refreshCounts, 15000);
    return () => clearInterval(t);
  }, [refreshCounts]);

  useEffect(() => setOpen(false), [pathname]);

  const toggleAccepting = async (v: boolean) => {
    try {
      const { data } = await api.patch<Restaurant>("/restaurant/accepting", { acceptingOrders: v });
      setRestaurant(data);
      notify(v ? "You're accepting online orders." : "Online ordering paused.");
    } catch (e) {
      notify(errorMessage(e), "error");
    }
  };

  if (!user || !restaurant) return null;

  const sidebar = (
    <div className="flex h-full flex-col bg-ink-950 text-ivory-50">
      <div className="flex h-20 items-center justify-between px-6">
        <Logo light to="/dashboard" />
        <button className="rounded-full p-2 text-ivory-50/60 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <FiX />
        </button>
      </div>
      <div className="mx-4 mb-6 overflow-hidden rounded-2xl border border-gold-500/15">
        <div className="relative h-20">
          {restaurant.coverImage ? <img src={restaurant.coverImage} alt="" className="h-full w-full object-cover opacity-60" /> : <div className="h-full bg-gradient-to-br from-ink-700 to-ink-900" />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 to-transparent" />
          <p className="absolute bottom-2 left-3 right-3 truncate font-display text-lg">{restaurant.name}</p>
        </div>
        <a href={`/r/${restaurant.slug}`} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-ivory-50/[0.03] px-3 py-2 text-xs text-ivory-50/60 hover:text-gold-300">
          View public menu <FiExternalLink />
        </a>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                isActive ? "bg-gradient-to-r from-gold-500/20 to-transparent text-gold-300 shadow-[inset_2px_0_0_#c19a4b]" : "text-ivory-50/60 hover:bg-ivory-50/5 hover:text-ivory-50"
              )
            }
          >
            <n.icon className="text-base" />
            <span className="flex-1">{n.label}</span>
            {n.label === "Orders" && active > 0 && <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-ink-950">{active}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-ivory-50/5 p-3">
        <button
          onClick={() => {
            setOpen(false);
            setConfirmSignOut(true);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ivory-50/50 hover:bg-ivory-50/5 hover:text-ivory-50"
        >
          <FiLogOut /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-100/60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink-950/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-72 max-w-[85vw]" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink-900/5 bg-ivory-50/85 backdrop-blur-xl">
          <div className="flex h-20 items-center gap-4 px-4 sm:px-8">
            <button className="rounded-full p-2 hover:bg-ink-900/5 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <FiMenu className="text-xl" />
            </button>
            <h1 className="flex-1 truncate font-display text-3xl font-semibold">{TITLES[pathname] || "Dashboard"}</h1>
            <label className="hidden items-center gap-3 rounded-full border border-ink-900/10 bg-white py-1.5 pl-4 pr-1.5 text-xs font-semibold sm:flex">
              <span className={restaurant.acceptingOrders ? "text-emerald-700" : "text-ink-500"}>{restaurant.acceptingOrders ? "Accepting orders" : "Orders paused"}</span>
              <Toggle label="Accept online orders" checked={restaurant.acceptingOrders} onChange={toggleAccepting} />
            </label>
            <Link to="/dashboard/account" className="flex items-center gap-3 rounded-full py-1 pl-1 pr-1 transition hover:bg-ink-900/5 sm:pr-4">
              <Avatar name={`${user.fname} ${user.lname}`} src={user.avatar} />
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-sm font-semibold">
                  {user.fname} {user.lname}
                </span>
                <span className="text-xs text-ink-500">Owner</span>
              </span>
              <FiSettings className="hidden text-ink-500 md:block" />
            </Link>
          </div>
        </header>
        <main className="px-4 py-8 sm:px-8">
          <Outlet context={{ refreshCounts } satisfies DashboardOutlet} />
        </main>
      </div>
      <SignOutDialog open={confirmSignOut} onClose={() => setConfirmSignOut(false)} />
    </div>
  );
}
