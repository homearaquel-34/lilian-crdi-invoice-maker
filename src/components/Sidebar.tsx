import {
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  History,
  Settings,
  X,
} from 'lucide-react';

export type AppView = 'editor' | 'history' | 'settings';

interface SidebarProps {
  activeView: AppView;
  historyCount: number;
  collapsed: boolean;
  mobileOpen: boolean;
  onSelectView: (view: AppView) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  historyCount,
  collapsed,
  mobileOpen,
  onSelectView,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const navItems: {
    id: AppView;
    label: string;
    icon: typeof FilePlus2;
    badge?: number;
  }[] = [
    { id: 'editor', label: 'Invoice Maker', icon: FilePlus2 },
    {
      id: 'history',
      label: 'Saved Invoices',
      icon: History,
      badge: historyCount,
    },
    { id: 'settings', label: 'Shop Settings', icon: Settings },
  ];

  const renderContent = (isMobileDrawer: boolean) => {
    const isMini = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-white text-[#1F272B]">
        {/* Brand Header (same geometric hex mark as main website) */}
        <div
          className={`flex items-center border-b border-[#E7EFF1] px-4 py-4 ${
            isMini ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#111517] text-[#00C8C8]">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
                <path d="M14.5 9.2a3.6 3.6 0 1 0 0 5.6" />
              </svg>
            </span>

            {!isMini && (
              <div className="min-w-0 leading-tight">
                <span className="font-display-auto block text-[11px] tracking-[0.01em] text-[#111517]">
                  ELECTRON&apos;S CRDI
                </span>
                <span className="mt-0.5 block truncate text-[10px] font-semibold tracking-[0.12em] text-[#007A7A] uppercase">
                  Invoice Maker
                </span>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#D6E2E5] text-[#111517] hover:border-[#007A7A]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isMini && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-[#5B686E] hover:bg-[#EFF4F5] hover:text-[#111517]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {isMini && (
          <div className="flex justify-center border-b border-[#E7EFF1] py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#5B686E] hover:bg-[#EFF4F5] hover:text-[#111517]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav aria-label="Invoice Maker navigation" className="flex-1 px-3 py-5">
          <ul className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView(item.id);
                      onCloseMobile();
                    }}
                    title={item.label}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                      isMini ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-[#EFF4F5] font-semibold text-[#007A7A]'
                        : 'text-[#374247] hover:bg-[#F5F8F9] hover:text-[#111517]'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
                      {!isMini && <span>{item.label}</span>}
                    </span>

                    {!isMini && typeof item.badge === 'number' && (
                      <span className="font-mono text-xs font-semibold text-[#007A7A]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {!isMini && (
          <div className="border-t border-[#E7EFF1] px-4 py-3 text-[11px] leading-relaxed text-[#48545A]">
            <p className="font-bold text-[#111517]">Local-First · Private</p>
            <p className="mt-0.5">
              Invoices stay in your browser on this computer ($0, no cloud needed).
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        aria-label="Main sidebar"
        className={`no-print fixed top-0 bottom-0 left-0 z-40 hidden border-r border-[#D6E2E5] bg-white transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[250px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#0B1012]/60 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw] border-r border-[#D6E2E5] bg-white shadow-[12px_0_32px_-8px_rgba(11,18,20,0.35)]">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
