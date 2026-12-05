'use client';

import { useState } from 'react';

export function FeatureMarquee({ features }: { features: string[] }) {
  const [paused, setPaused] = useState(false);

  return <div className="marq" data-paused={paused}>
    <div aria-hidden="true">{[0, 1].map(copy => features.map(text => <span key={`${copy}-${text}`}>{text}</span>))}</div>
    <button type="button" aria-label={paused ? 'Запустить бегущую строку' : 'Приостановить бегущую строку'} onClick={() => setPaused(!paused)} />
  </div>;
}
