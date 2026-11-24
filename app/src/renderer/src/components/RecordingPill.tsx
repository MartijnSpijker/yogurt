import type { ComponentPropsWithRef } from 'react'
import { Mic, MicOff, TriangleAlert } from './Icons'
import { t } from '../../../shared/i18n'
import { LevelBars } from './LevelBars'
import { Logo } from './Logo'

/** micMuted + onMicToggle: the widget's own mic switch (the onboarding picture has none) */
type Props = ComponentPropsWithRef<'div'> & { time: string; warning?: boolean; illustration?: boolean; micMuted?: boolean; onMicToggle?: () => void }

function StillMeter() {
  return <svg data-testid="widget-wave" width="27" height="16" aria-hidden="true" fill="var(--pill-accent)" opacity=".835">
    {[8, 10, 12, 10, 8].map((height, i) =>
      <rect key={i} x={i * 6} y={(16 - height) / 2} width="3" height={height} rx="1.5" />)}
  </svg>
}

export function RecordingPill({ time, warning, illustration, micMuted = false, onMicToggle, className = '', children, ...props }: Props) {
  return <div {...props} data-illustration={illustration || undefined} className={`widget-pill ${className}`}>
    <div className="widget-details">
      <span aria-hidden="true" className="text-[var(--pill-accent)]">{warning ? <TriangleAlert data-testid="widget-warning" size={18} /> : <Logo size={18} />}</span>
      {illustration ? <StillMeter /> : <LevelBars testId="widget-wave" height={16} paused={micMuted} stillBars={micMuted} className={micMuted ? 'widget-wave-muted' : 'text-[var(--pill-accent)]'} />}
      <span aria-hidden="true" data-testid="widget-time" className="widget-time">{time}</span>
      {onMicToggle && <button type="button" data-testid="widget-mic" className="widget-mic" data-muted={micMuted || undefined}
        aria-pressed={micMuted} aria-label={micMuted ? t('Turn on your microphone') : t('Turn off your microphone')}
        title={micMuted ? t('Your mic is off: only the call is recorded. Click to turn it on.') : t('Turn off your mic, so what is said near you is not recorded')}
        onClick={e => { e.stopPropagation(); onMicToggle() }}>
        {micMuted ? <MicOff size={14} aria-hidden="true" /> : <Mic size={14} aria-hidden="true" />}
      </button>}
    </div>
    {children}
  </div>
}
