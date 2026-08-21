import {
  BarChart3,
  Car,
  ClipboardList,
  Gauge,
  LayoutDashboard,
  Route,
  Wrench
} from "lucide-react";
import type React from "react";
import { useI18n, type Locale } from "../i18n";
import type { PageKey } from "../pages/pageTypes";

type AppShellProps = {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  children: React.ReactNode;
};

const navItems: Array<{ key: PageKey; labelKey: string; icon: React.ComponentType<{ size?: number }> }> = [
  { key: "dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { key: "vehicles", labelKey: "nav.vehicles", icon: Car },
  { key: "valuation", labelKey: "nav.valuation", icon: Gauge },
  { key: "operations", labelKey: "nav.operations", icon: Route },
  { key: "protocols", labelKey: "nav.protocols", icon: ClipboardList }
];

export function AppShell({ activePage, onNavigate, children }: AppShellProps) {
  const { locale, setLocale, t } = useI18n();
  const activeItem = navItems.find((item) => item.key === activePage);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark">
            <Wrench size={20} />
          </div>
          <div>
            <div className="brand-name">{t("app.brand")}</div>
            <div className="brand-subtitle">{t("app.subtitle")}</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-button ${activePage === item.key ? "active" : ""}`}
                key={item.key}
                onClick={() => onNavigate(item.key)}
                type="button"
              >
                <Icon size={18} />
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <div className="eyebrow">{t("app.system")}</div>
            <h1>{activeItem ? t(activeItem.labelKey) : t("nav.dashboard")}</h1>
          </div>
          <div className="topbar-actions">
            <label className="language-select">
              <span>{t("app.language")}</span>
              <select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
                <option value="en">EN</option>
                <option value="de">DE</option>
                <option value="fr">FR</option>
              </select>
            </label>
            <div className="api-pill">
              <BarChart3 size={16} />
              <span>localhost:8080</span>
            </div>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
