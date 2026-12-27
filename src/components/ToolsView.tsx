import { Palette, Plus, Type } from 'lucide-react';
import { content } from '../data/content';

const toolIcons = {
  'font-pairs': Type,
  'color-schemes': Palette,
  'new-tool': Plus,
} as const;

export function ToolsView() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header className="max-w-2xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#737373]">
          {content.tools.eyebrow}
        </p>
        <h1 className="mt-3 text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111111]">
          {content.tools.title}
        </h1>
        <p className="mt-4 max-w-[54ch] text-balance text-[15px] leading-[1.6] text-[#525252] sm:text-[16px]">
          {content.tools.description}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.tools.items.map((tool) => {
          const Icon = toolIcons[tool.id as keyof typeof toolIcons] ?? Plus;
          const isSoon = tool.status === 'Скоро';

          return (
            <article
              key={tool.id}
              className="group flex flex-col justify-between rounded-2xl bg-[#F3F3F0] p-6 transition-colors duration-200 hover:bg-[#ECECE8]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <Icon className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
                  </span>
                  <span
                    className={[
                      'rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-tight',
                      isSoon
                        ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                        : 'bg-[#E6E6E2] text-[#666666]',
                    ].join(' ')}
                  >
                    {tool.status}
                  </span>
                </div>

                <h2 className="mt-5 text-[16px] font-medium tracking-[-0.01em] text-[#111111]">
                  {tool.title}
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#666666]">
                  {tool.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {content.feedback.showWhenPublic && (
        <aside className="mt-14 rounded-2xl bg-white p-6">
          <h2 className="text-[15px] font-medium text-[#111111]">
            {content.feedback.title}
          </h2>
          <p className="mt-1.5 max-w-[54ch] text-[13px] leading-[1.6] text-[#666666]">
            {content.feedback.description}
          </p>
        </aside>
      )}
    </section>
  );
}
