/** Desktop-only actions: check for a newer release now, and offer removal. */
import { useCallback, useState } from 'react'
import { Button } from '@moarvex/client-ui-primitives/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@moarvex/client-ui-slots/client'
import css from './DesktopActionsRow.module.css'

/** Actions injected by the shell; both are absent in an ordinary browser. */
export interface DesktopActionsRowInjected {
  check: () => Promise<void>
  uninstall: () => Promise<void>
}

/**
 * Render the maintenance actions beside the version row.
 *
 * Update runs the same check the menu runs, so one code path owns download,
 * verification and install. Uninstall is offered only where the shell can
 * actually remove the app, which the injected action decides.
 * @param props - Shell actions and localized copy.
 * @returns The General settings row.
 */
export function DesktopActionsRow({ check, uninstall, t }:
  PropsRuntime<'settings.general.group.updates.item'> & PropsLocale<'settings'> & InjectFace<DesktopActionsRowInjected>) {
  const [busy, setBusy] = useState<'check' | 'uninstall' | undefined>(undefined)
  // The shell reports its own outcome (a native dialog), so a transport failure
  // only has to release the buttons.
  const runCheck = useCallback((): void => {
    setBusy('check')
    void check().catch(() => {}).finally(() => { setBusy(undefined) })
  }, [check])
  const runUninstall = useCallback((): void => {
    setBusy('uninstall')
    void uninstall().catch(() => {}).finally(() => { setBusy(undefined) })
  }, [uninstall])
  return <div className={css.row} role="group" aria-label={t('desktop.actions.title')} aria-busy={busy !== undefined}>
    <div className={css.rowText}>
      <div className={css.title}>{t('desktop.actions.title')}</div>
      <div className={css.description}>{t('desktop.actions.description')}</div>
    </div>
    <div className={css.buttons}>
      <Button variant="outline" disabled={busy !== undefined} aria-busy={busy === 'check'} onClick={runCheck}>
        {t('desktop.actions.check')}
      </Button>
      <Button variant="outline" disabled={busy !== undefined} aria-busy={busy === 'uninstall'} onClick={runUninstall}>
        {t('desktop.actions.uninstall')}
      </Button>
    </div>
  </div>
}
