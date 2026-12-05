'use client';

import { useState } from 'react';
import Marquee from 'react-fast-marquee';

const features = ['Сделано в Кыргызстане', 'Крафт-бумага 115 г/м²', 'От 300 штук', 'Пакеты с логотипом', 'Поставки напрямую с производства'];

export function FeatureMarquee() {
  const [paused, setPaused] = useState(false);

  return <div className="font-heading text-[clamp(14px,1.5vw,18px)] font-semibold text-[#c4d6ca]">
    <ul aria-label="Преимущества" className="sr-only flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-3 motion-reduce:not-sr-only motion-reduce:flex">
      {features.map((feature) => <li key={feature}>{feature}</li>)}
    </ul>
    <div className="flex min-h-15 min-w-0 items-center gap-2 pr-[max(12px,4vw)] motion-reduce:hidden">
      <div aria-hidden="true" className="min-w-0 flex-1 overflow-hidden">
        <Marquee autoFill speed={48} pauseOnHover play={!paused}>
          {features.map((feature) => <span key={feature} className="flex items-center gap-7 whitespace-nowrap pl-7 after:size-2 after:rounded-full after:bg-leaf/65">{feature}</span>)}
        </Marquee>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Запустить бегущую строку' : 'Приостановить бегущую строку'} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/10 hover:text-white">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d={paused ? 'M5 2.6v10.8L13 8 5 2.6Z' : 'M4 3h2.5v10H4zM9.5 3H12v10H9.5z'} />
        </svg>
      </button>
    </div>
  </div>;
}
