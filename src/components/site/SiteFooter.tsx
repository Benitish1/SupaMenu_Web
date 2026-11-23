import { Link } from "react-router-dom";
import { FiInstagram, FiMail, FiMapPin, FiPhone, FiTwitter } from "react-icons/fi";
import { Logo } from "../ui";

export default function SiteFooter() {
  return (
    <footer className="bg-ink-950 text-ivory-50/70">
      <div className="hairline" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            The digital maître d' for Rwanda's finest restaurants, hotels and lounges — menus, orders and guests, beautifully managed.
          </p>
          <div className="mt-6 flex gap-3">
            {[FiInstagram, FiTwitter, FiMail].map((Icon, i) => (
              <span key={i} className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory-50/15 text-ivory-50/70 transition hover:border-gold-400 hover:text-gold-300">
                <Icon />
              </span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="eyebrow !text-gold-400">Dine</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-300" to="/restaurants">All restaurants</Link></li>
            <li><Link className="hover:text-gold-300" to="/restaurants?type=Hotel">Hotels</Link></li>
            <li><Link className="hover:text-gold-300" to="/restaurants?type=Lounge">Lounges</Link></li>
            <li><Link className="hover:text-gold-300" to="/track">Track an order</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="eyebrow !text-gold-400">Partners</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-300" to="/signup">List your restaurant</Link></li>
            <li><Link className="hover:text-gold-300" to="/login">Partner sign in</Link></li>
            <li><Link className="hover:text-gold-300" to="/#pricing">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="eyebrow !text-gold-400">Concierge</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-center gap-2"><FiMapPin className="text-gold-500" /> KG 7 Ave, Kigali</li>
            <li className="flex items-center gap-2"><FiPhone className="text-gold-500" /> +250 788 000 000</li>
            <li className="flex items-center gap-2"><FiMail className="text-gold-500" /> concierge@supamenu.rw</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory-50/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ivory-50/40 sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} SupaMenu. Crafted in Kigali.</span>
          <span>Privacy · Terms</span>
        </div>
      </div>
    </footer>
  );
}
