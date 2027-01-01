// ponytail: the utilities slot contract (ui-conversation contract/slots.ts,
// ConversationHeaderActionOwnerProps) deliberately hands entries no owner
// values — there is no public selectView for them (checked 2026-12-13 against
// the monorepo). So we press the Hardware tab button by its label. The tab
// strip renders every registered view whenever no plugin registers
// 'conversation.session.header.views.actions' entries (the More menu only
// exists then), so a document-wide [role="tab"] search is enough in practice.
// Breaks if dsh renames role="tab"; the real fix is an upstream selectView
// prop on the utilities slot. Never throw from the click handler.
export function openHardwareTab(label: string): void {
  try {
    for (const tab of document.querySelectorAll<HTMLButtonElement>('[role="tab"]')) {
      if (tab.textContent?.trim() === label) { tab.click(); return }
    }
  } catch { /* button simply does nothing this render */ }
}
