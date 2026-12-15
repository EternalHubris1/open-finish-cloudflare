import { useEffect, useState, type ComponentType } from "react";
import { Link, useLocation } from "wouter";
import {
  Home,
  Target,
  Award,
  Settings2,
  CalendarDays,
  LogOut,
  MoreHorizontal,
  X,
  BookOpenText,
  Code2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type SidebarRoute = {
  path: string;
  keyName: string;
  label: string;
  cue: string;
  icon: ComponentType<{ className?: string }>;
};

const orientationRoutes: SidebarRoute[] = [
  {
    path: "/",
    keyName: "dashboard",
    label: "Главная",
    cue: "Итоги дня",
    icon: Home,
  },
  {
    path: "/activities",
    keyName: "activities",
    label: "Занятия",
    cue: "Все занятия",
    icon: Target,
  },
  {
    path: "/history",
    keyName: "history",
    label: "История",
    cue: "История занятий",
    icon: CalendarDays,
  },
  {
    path: "/reflections",
    keyName: "cabinet",
    label: "Кабинет",
    cue: "Спринты и заметки",
    icon: BookOpenText,
  },
];

const longViewRoutes: SidebarRoute[] = [
  {
    path: "/algorithms",
    keyName: "practice lab",
    label: "Практика",
    cue: "Задачи и курсы",
    icon: Code2,
  },
  {
    path: "/achievements",
    keyName: "progress",
    label: "Прогресс",
    cue: "Работы и достижения",
    icon: Award,
  },
];

const utilityRoutes: SidebarRoute[] = [
  {
    path: "/settings",
    keyName: "settings",
    label: "Настройки",
    cue: "Настройки",
    icon: Settings2,
  },
];

function routeIsActive(location: string, path: string) {
  if (
    path === "/algorithms" &&
    (location.startsWith("/learn") ||
      location.startsWith("/reflections/sprints/"))
  )
    return true;
  if (path === "/reflections" && location.startsWith("/reflections/sprints/"))
    return false;
  return path === "/"
    ? location === path
    : location === path || location.startsWith(`${path}/`);
}

function DesktopRoute({
  route,
  active,
}: {
  route: SidebarRoute;
  active: boolean;
}) {
  const Icon = route.icon;
  return (
    <Link
      href={
        route.path +
        (import.meta.env.DEV &&
        new URLSearchParams(window.location.search).has("preview")
          ? "?preview"
          : "")
      }
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm transition-colors focus-visible:outline focus-visible:outline-[#ffb19e]",
        active
          ? "bg-[#ff9078]/10 text-[#ffb19e] font-semibold"
          : "text-slate-300 hover:bg-white/5 hover:text-white",
      )}
      data-testid={`nav-${route.keyName}`}
    >
      <Icon className="h-[18px] w-[18px]" />
      {route.label}
    </Link>
  );
}

function RouteSection({
  label,
  routes,
  location,
}: {
  label: string;
  routes: SidebarRoute[];
  location: string;
}) {
  const sectionId = `sidebar-${label.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <section aria-labelledby={sectionId} className="relative">
      {" "}
      <h2 id={sectionId} className="sr-only">
        {label}
      </h2>
      <div className="space-y-1">
        {routes.map((route) => (
          <DesktopRoute
            key={route.path}
            route={route}
            active={routeIsActive(location, route.path)}
          />
        ))}
      </div>
    </section>
  );
}

export function AppSidebar({ onLogout }: { onLogout: () => Promise<void> }) {
  const [location] = useLocation();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const mobilePrimaryRoutes = orientationRoutes;
  useEffect(() => setMobileMoreOpen(false), [location]);

  return (
    <>
      <aside className="sidebar-shell relative z-20 hidden h-dvh w-[14rem] shrink-0 flex-col overflow-hidden border-r border-[#ffb1a7]/20 lg:flex">
        <header className="flex items-center gap-3 px-6 py-7 text-base font-semibold text-white">
          <span aria-hidden="true" className="text-sm text-[#ff9a89]">
            道場
          </span>
          Eternal Dodjo
        </header>
        <nav className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto border-y border-white/[.035] bg-black/[.08] px-3 py-5">
          <RouteSection
            label="Обзор"
            routes={orientationRoutes}
            location={location}
          />
          <RouteSection
            label="Обучение"
            routes={longViewRoutes}
            location={location}
          />
          <div className="mt-auto border-t border-white/[.055] pt-3">
            <div className="grid gap-2" aria-label="Настройки">
              {utilityRoutes.map((route) => {
                const Icon = route.icon;
                const active = routeIsActive(location, route.path);
                return (
                  <Link
                    key={route.path}
                    href={
                      route.path +
                      (import.meta.env.DEV &&
                      new URLSearchParams(window.location.search).has("preview")
                        ? "?preview"
                        : "")
                    }
                    aria-current={active ? "page" : undefined}
                    aria-label={route.label}
                    title={route.cue}
                    className={cn(
                      "sidebar-route group flex min-h-10 items-center justify-center gap-2 rounded-xl border px-2 py-2 text-sm transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8b7c]/70",
                      active
                        ? "border-[#ff7868]/42 bg-[#ff7868]/18 text-[#ffb1a7] shadow-[0_0_24px_rgba(255,111,97,.16)]"
                        : "border-white/[.09] bg-white/[.028] text-white/65 hover:border-[#ffb1a7]/22 hover:bg-white/[.065] hover:text-white/80",
                    )}
                    data-testid={`nav-${route.keyName}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{route.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <footer className="relative border-t border-white/[.055] p-3">
          <button
            type="button"
            onClick={() => void onLogout()}
            className="sidebar-route flex w-full items-center justify-center gap-2 rounded-xl border border-transparent px-3 py-2 text-sm text-white/65 hover:border-white/[.055] hover:bg-white/[.035] hover:text-white/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8b7c]/70"
          >
            <LogOut className="h-3.5 w-3.5" /> Выйти
          </button>
        </footer>
      </aside>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-white/10 bg-[#070a0f]/94 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-18px_50px_rgba(0,0,0,.28)] backdrop-blur-2xl lg:hidden"
        aria-label="Основная навигация"
      >
        {mobilePrimaryRoutes.map((route) => {
          const Icon = route.icon;
          const active = routeIsActive(location, route.path);
          return (
            <Link
              key={route.path}
              href={
                route.path +
                (import.meta.env.DEV &&
                new URLSearchParams(window.location.search).has("preview")
                  ? "?preview"
                  : "")
              }
              aria-current={active ? "page" : undefined}
              className={cn(
                "sidebar-route relative flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8b7c]/70",
                active
                  ? "border-[#ff7868]/14 bg-[#ff7868]/10 text-[#ff9a89]"
                  : "border-transparent text-white/65",
              )}
            >
              <Icon className="relative z-10 h-5 w-5" />
              <span className="relative z-10 max-w-full truncate">
                {route.label}
              </span>
              {active && (
                <span className="absolute z-10 top-0 h-0.5 w-5 rounded-full bg-[#ff8b7c]" />
              )}
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={mobileMoreOpen}
          aria-label={mobileMoreOpen ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setMobileMoreOpen((open) => !open)}
          className={cn(
            "sidebar-route relative flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8b7c]/70",
            mobileMoreOpen
              ? "border-[#ff7868]/14 bg-[#ff7868]/10 text-[#ff9a89]"
              : "border-transparent text-white/65",
          )}
        >
          {mobileMoreOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <MoreHorizontal className="h-5 w-5" />
          )}
          Ещё
        </button>
        {mobileMoreOpen && (
          <div className="quiet-reveal absolute bottom-[calc(100%+.65rem)] right-2 w-64 overflow-hidden rounded-3xl border border-white/10 bg-[#0b0e14]/97 p-2 shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop-blur-2xl">
            <p className="px-3 pb-2 pt-1 text-[8px] font-bold uppercase tracking-[.22em] text-white/22">
              Обучение
            </p>
            {longViewRoutes.map((route) => {
              const Icon = route.icon;
              const active = routeIsActive(location, route.path);
              return (
                <Link
                  key={route.path}
                  href={
                    route.path +
                    (import.meta.env.DEV &&
                    new URLSearchParams(window.location.search).has("preview")
                      ? "?preview"
                      : "")
                  }
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "sidebar-route flex items-center gap-3 rounded-2xl border px-3 py-2.5",
                    active
                      ? "border-[#ff7868]/16 bg-[#ff7868]/10 text-[#ff9a89]"
                      : "border-transparent text-white/55 hover:border-white/[.06] hover:bg-white/[.04] hover:text-white",
                  )}
                >
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {route.label}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-white/28">
                      {route.cue}
                    </span>
                  </span>
                </Link>
              );
            })}
            <div className="mx-2 my-2 h-px bg-white/[.055]" />
            <p className="px-3 pb-2 text-[8px] font-bold uppercase tracking-[.22em] text-white/22">
              System
            </p>
            {utilityRoutes.map((route) => {
              const Icon = route.icon;
              const active = routeIsActive(location, route.path);
              return (
                <Link
                  key={route.path}
                  href={
                    route.path +
                    (import.meta.env.DEV &&
                    new URLSearchParams(window.location.search).has("preview")
                      ? "?preview"
                      : "")
                  }
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "sidebar-route flex items-center gap-3 rounded-2xl border px-3 py-2.5",
                    active
                      ? "border-[#ff7868]/16 bg-[#ff7868]/10 text-[#ff9a89]"
                      : "border-transparent text-white/55 hover:border-white/[.06] hover:bg-white/[.04] hover:text-white",
                  )}
                >
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {route.label}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-white/28">
                      {route.cue}
                    </span>
                  </span>
                </Link>
              );
            })}
            <div className="mx-2 my-1 h-px bg-white/[.055]" />
            <button
              type="button"
              onClick={() => void onLogout()}
              className="sidebar-route flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-white/45 hover:bg-white/[.04] hover:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-white/[.06] bg-white/[.03]">
                <LogOut className="h-4 w-4" />
              </span>
              Выйти
            </button>
          </div>
        )}
      </nav>
    </>
  );
}
