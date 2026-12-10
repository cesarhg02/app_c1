import { t, type TextKey } from '../i18n';

export type Tab = 'hub' | 'review' | 'history';

export const TABS: { tab: Tab; label: TextKey; icon: string }[] = [
  { tab: 'hub', label: 'tabPractise', icon: 'M6 6h10v15H6zM9 3h11v13' },
  { tab: 'review', label: 'tabReview', icon: 'M4 12a8 8 0 1 0 2.5-5.8M4 3v4h4' },
  { tab: 'history', label: 'tabProgress', icon: 'M4 20v-9M12 20V4M20 20v-6' },
];

export function TabBar({ active, onTab }: { active: Tab; onTab: (tab: Tab) => void }) {
  return (
    <nav className="tabs" aria-label={t('tabsLabel')}>
      {TABS.map(({ tab, label, icon }) => (
        <button key={tab} type="button" data-tab={tab} aria-current={active === tab ? 'page' : undefined} onClick={() => onTab(tab)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
          {t(label)}
        </button>
      ))}
    </nav>
  );
}
