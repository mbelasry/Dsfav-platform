"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { getRoleLabel, isRouteAllowedForRole, type UserRole } from "@/libs/auth/session";

export interface NavItemConfig {
  href: string;
  label: string;
  icon: (active: boolean) => ReactNode;
  roles?: UserRole[];
}

export interface SidebarUser {
  id?: string;
  role: UserRole;
  roleLabel?: string;
}

const MENU_ITEMS: NavItemConfig[] = [
  {
    href: "/dashboard",
    label: "Tableau de bord",
    roles: ["NURSE", "NEPHROLOGIST"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="9" rx="2" />
        <rect x="14" y="3" width="7" height="5" rx="2" />
        <rect x="14" y="12" width="7" height="9" rx="2" />
        <rect x="3" y="16" width="7" height="5" rx="2" />
      </svg>
    ),
  },
  {
    href: "/capture",
    label: "Acquisition",
    roles: ["NURSE"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    href: "/patients",
    label: "Patients",
    roles: ["NURSE", "NEPHROLOGIST"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/training-bench",
    label: "Banc d'essai",
    roles: ["INTERN"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
      </svg>
    ),
  },
];

const AUTRES_ITEMS: NavItemConfig[] = [
  {
    href: "/notes",
    label: "Notes et suivis",
    roles: ["NEPHROLOGIST"],
    icon: () => <span aria-hidden="true">N</span>,
  },
  {
    href: "/baseline-history",
    label: "Historique des références",
    roles: ["NEPHROLOGIST"],
    icon: () => <span aria-hidden="true">H</span>,
  },
  {
    href: "/bench-history",
    label: "Historique du banc",
    roles: ["NEPHROLOGIST", "INTERN"],
    icon: () => <span aria-hidden="true">H</span>,
  },
  {
    href: "/devices",
    label: "Appareils",
    roles: ["NURSE", "NEPHROLOGIST", "ADMIN"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <path d="M12 18h.01" />
      </svg>
    ),
  },
  {
    href: "/settings/clinical",
    label: "Paramètres cliniques",
    roles: ["NEPHROLOGIST", "ADMIN"],
    icon: (active) => (
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="4" y1="21" x2="4" y2="14" />
        <line x1="4" y1="10" x2="4" y2="3" />
        <line x1="12" y1="21" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12" y2="3" />
        <line x1="20" y1="21" x2="20" y2="16" />
        <line x1="20" y1="12" x2="20" y2="3" />
        <line x1="1" y1="14" x2="7" y2="14" />
        <line x1="9" y1="8" x2="15" y2="8" />
        <line x1="17" y1="16" x2="23" y2="16" />
      </svg>
    ),
  },
  {
    href: "/admin/audit",
    label: "Journal d’audit",
    roles: ["NEPHROLOGIST", "ADMIN"],
    icon: () => <span aria-hidden="true">A</span>,
  },
  {
    href: "/admin/users",
    label: "Utilisateurs",
    roles: ["ADMIN"],
    icon: () => <span aria-hidden="true">U</span>,
  },
];

export interface SidebarProps {
  user?: SidebarUser;
}

function useForbiddenRedirect() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("popstate", onChange);
      return () => window.removeEventListener("popstate", onChange);
    },
    () => new URLSearchParams(window.location.search).get("forbidden") === "1",
    () => false,
  );
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<SidebarUser>();
  const currentRole = user?.role ?? sessionUser?.role;
  const forbiddenRedirect = useForbiddenRedirect();

  useEffect(() => {
    void fetch("/api/session").then(async (response) => {
      if (response.ok) {
        const data = await response.json();
        setSessionUser(data.user);
      }
    });
  }, []);

  const logout = async () => {
    await fetch("/api/session", { method: "DELETE" });
    router.push("/login");
  };

  const filterItems = (items: NavItemConfig[]) =>
    items.filter((item) => currentRole !== undefined && isRouteAllowedForRole(item.href, currentRole));

  const menu = filterItems(MENU_ITEMS);
  const autres = filterItems(AUTRES_ITEMS);

  return (
    <aside
      aria-label="Navigation latérale"
      className="w-20 lg:w-[248px] bg-sidebar border-r border-hairline flex flex-col justify-between shrink-0 transition-all p-3 lg:p-4 select-none min-h-screen"
    >
      <div className="space-y-6">
        {forbiddenRedirect ? <p role="alert" className="text-xs text-critical-text">Accès refusé pour ce profil. Vous êtes redirigé vers votre accueil.</p> : null}
        {/* Logo */}
        <div className="flex items-center gap-3 px-1 py-2">
          <div className="w-9 h-9 rounded-[14px] bg-primary flex items-center justify-center text-white shrink-0 shadow-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span className="hidden lg:inline text-lg font-bold text-text-primary tracking-tight">
            DSFAV
          </span>
        </div>

        {/* Search pill */}
        <div className="hidden lg:flex items-center justify-between px-3 py-2 bg-well text-text-muted rounded-full text-xs font-medium cursor-pointer hover:bg-zinc-200/60 transition">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            Rechercher
          </span>
          <kbd className="px-1.5 py-0.5 text-[10px] bg-white rounded border border-hairline text-text-secondary">⌘K</kbd>
        </div>

        {/* Navigation Group: Menu */}
        <div className="space-y-1">
          <p className="hidden lg:block px-3 text-[11px] font-semibold tracking-wider text-text-label uppercase">
            Menu
          </p>
          <nav aria-label="Menu principal" className="space-y-1">
            {menu.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`w-full flex items-center justify-center lg:justify-between px-3 py-2.5 rounded-[14px] text-sm transition font-medium ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "text-text-secondary hover:text-text-primary hover:bg-well"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon(isActive)}
                    <span className="hidden lg:inline truncate">{item.label}</span>
                  </div>
                  {isActive ? (
                    <svg className="hidden lg:block w-4 h-4 ml-1 opacity-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Navigation Group: Autres */}
        {autres.length > 0 ? (
          <div className="space-y-1 pt-2">
            <p className="hidden lg:block px-3 text-[11px] font-semibold tracking-wider text-text-label uppercase">
              Autres
            </p>
            <nav aria-label="Autres options" className="space-y-1">
              {autres.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={`w-full flex items-center justify-center lg:justify-between px-3 py-2.5 rounded-[14px] text-sm transition font-medium ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-text-secondary hover:text-text-primary hover:bg-well"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon(isActive)}
                      <span className="hidden lg:inline truncate">{item.label}</span>
                    </div>
                    {isActive ? (
                      <svg className="hidden lg:block w-4 h-4 ml-1 opacity-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : null}
      </div>

      {/* User Card (strictly pseudonymous per AGENTS.md §4) */}
      <div className="border-t border-hairline pt-3 mt-4">
        <div className="flex items-center justify-center lg:justify-between p-2 rounded-[14px]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-primary-tint text-primary font-bold text-xs flex items-center justify-center shrink-0">
              {currentRole === "NURSE" ? "INF" : currentRole === "INTERN" ? "INT" : currentRole === "ADMIN" ? "ADM" : currentRole === "NEPHROLOGIST" ? "NEP" : "…"}
            </div>
            <div className="hidden lg:flex flex-col min-w-0 leading-tight">
              <span className="text-sm font-semibold text-text-primary truncate">
                {user?.roleLabel ?? (user?.role ? getRoleLabel(user.role) : sessionUser?.role ? getRoleLabel(sessionUser.role) : "Chargement du profil")}
              </span>
              <span className="text-xs text-text-secondary truncate">
                {user?.id ?? sessionUser?.id ?? ""}
              </span>
            </div>
          </div>
          <button type="button" onClick={logout} className="text-xs text-text-secondary underline underline-offset-2">Déconnexion</button>
        </div>
      </div>
    </aside>
  );
}
