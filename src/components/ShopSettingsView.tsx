import { useState, type FormEvent } from 'react';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import type { ShopInvoiceSettings } from '../types/invoice';
import { DEFAULT_SHOP_SETTINGS } from '../utils/invoiceStorage';

interface ShopSettingsViewProps {
  settings: ShopInvoiceSettings;
  onSaveSettings: (next: ShopInvoiceSettings) => void;
}

export function ShopSettingsView({
  settings,
  onSaveSettings,
}: ShopSettingsViewProps) {
  const [draft, setDraft] = useState<ShopInvoiceSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSaveSettings(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  function handleReset() {
    setDraft(DEFAULT_SHOP_SETTINGS);
    onSaveSettings(DEFAULT_SHOP_SETTINGS);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-3xl space-y-6 border border-[#CFDCE0] bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EFF1] pb-4">
        <div>
          <h2 className="font-display-auto text-base text-[#111517]">
            SHOP &amp; INVOICE HEADER SETTINGS
          </h2>
          <p className="mt-1 text-sm text-[#48545A]">
            Pre-filled from your official Service Invoice. Changes apply immediately to your live invoice sheet.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C6D5D9] bg-white px-3 py-2 text-xs font-bold tracking-[0.05em] text-[#48545A] uppercase hover:border-[#111517] hover:text-[#111517]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            Business Name
          </label>
          <input
            type="text"
            value={draft.businessName}
            onChange={(e) =>
              setDraft({ ...draft, businessName: e.target.value })
            }
            className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm font-semibold text-[#111517] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            Proprietor Line
          </label>
          <input
            type="text"
            value={draft.proprietorLine}
            onChange={(e) =>
              setDraft({ ...draft, proprietorLine: e.target.value })
            }
            className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            TIN Registration Line
          </label>
          <input
            type="text"
            value={draft.tinLine}
            onChange={(e) => setDraft({ ...draft, tinLine: e.target.value })}
            className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            Address Line 1
          </label>
          <input
            type="text"
            value={draft.addressLine1}
            onChange={(e) =>
              setDraft({ ...draft, addressLine1: e.target.value })
            }
            className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            Address Line 2
          </label>
          <input
            type="text"
            value={draft.addressLine2}
            onChange={(e) =>
              setDraft({ ...draft, addressLine2: e.target.value })
            }
            className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase">
            Next Auto Invoice Number
          </label>
          <input
            type="number"
            min={1}
            value={draft.nextInvoiceNumber}
            onChange={(e) =>
              setDraft({
                ...draft,
                nextInvoiceNumber: Math.max(1, Number(e.target.value) || 1),
              })
            }
            className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 font-mono text-sm font-bold text-[#C92A2A] focus:border-[#00C8C8] focus:bg-white"
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-[#E7EFF1] pt-4">
        <p className="text-[11px] font-bold tracking-[0.08em] text-[#007A7A] uppercase">
          BIR Authority To Print Footer Lines
        </p>

        <input
          type="text"
          value={draft.birAtpNo}
          onChange={(e) => setDraft({ ...draft, birAtpNo: e.target.value })}
          className="w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-xs text-[#111517] focus:border-[#00C8C8] focus:bg-white"
        />
        <input
          type="text"
          value={draft.birDateIssued}
          onChange={(e) =>
            setDraft({ ...draft, birDateIssued: e.target.value })
          }
          className="w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-xs text-[#111517] focus:border-[#00C8C8] focus:bg-white"
        />
        <input
          type="text"
          value={draft.birApprovedSeries}
          onChange={(e) =>
            setDraft({ ...draft, birApprovedSeries: e.target.value })
          }
          className="w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-xs text-[#111517] focus:border-[#00C8C8] focus:bg-white"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E7EFF1] pt-4">
        {savedNotice ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#007A7A]">
            <CheckCircle2 className="h-4 w-4" />
            Settings saved locally!
          </span>
        ) : (
          <span className="text-xs text-[#48545A]">
            Saved in browser localStorage ($0, private).
          </span>
        )}

        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-2 bg-[#00C8C8] px-5 py-2.5 text-xs font-bold tracking-[0.08em] text-[#0B1214] uppercase transition-colors hover:bg-[#00AEAE]"
        >
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </button>
      </div>
    </form>
  );
}
