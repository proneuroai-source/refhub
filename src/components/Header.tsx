import { LayoutGrid, Wrench } from 'lucide-react';
import { content, type NavTabId } from '../data/content';

interface HeaderProps {
  activeTab: NavTabId;
  onTabChange: (tab: NavTabId) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#E7E7E4] bg-[#FAFAFA]/90 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8">
        <a
          href="#top"
          className="inline-flex w-fit items-baseline gap-2 text-[#111111] transition-opacity hover:opacity-80"
        >
          <span className="text-[16px] font-semibold tracking-[-0.02em]">
            {content.header.logo}
          </span>
          <span className="text-[12px] font-normal text-[#737373]">
            {content.header.subtitle}
          </span>
        </a>

        <nav
          aria-label="Основная навигация"
          className="inline-flex items-center rounded-lg border border-[#E5E5E2] bg-[#F2F2EF] p-0.5"
        >
          {content.header.nav.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.id === 'collection' ? LayoutGrid : Wrench;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#666666] hover:text-[#111111]',
                ].join(' ')}
              >
                <Icon className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{item.label}</span>
                {'badge' in item && item.badge && (
                  <span className="ml-0.5 rounded-full border border-[#E4E4E1] bg-[#FAFAFA] px-1.5 py-px text-[10px] font-medium leading-tight text-[#737373]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div aria-hidden="true" />
      </div>
    </header>
  );
}
