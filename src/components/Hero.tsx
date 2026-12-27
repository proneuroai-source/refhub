import { content } from '../data/content';

interface HeroProps {
  total: number;
}

export function Hero({ total }: HeroProps) {
  const subtitle = content.hero.subtitleTemplate.replace('{total}', String(total));

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 sm:pt-16"
    >
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#737373]">
        {content.hero.eyebrow}
      </p>
      <h1 className="mt-3 text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111111]">
        {content.hero.title}
      </h1>
      <p className="mt-4 max-w-[54ch] text-balance text-[15px] leading-[1.6] text-[#525252] sm:text-[16px]">
        {subtitle}
      </p>
    </section>
  );
}
