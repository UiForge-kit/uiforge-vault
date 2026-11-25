import { Kbd } from "@/components/ui/kbd";
import { SHORTCUTS } from "@/config/shortcuts";

export function ShortcutsSection() {
  return (
    <ul className="surface-card divide-border divide-y">
      {SHORTCUTS.map((shortcut) => (
        <li key={shortcut.id} className="flex items-center justify-between px-4 py-3 text-sm">
          {shortcut.label}
          <Kbd keys={shortcut.keys} />
        </li>
      ))}
    </ul>
  );
}
