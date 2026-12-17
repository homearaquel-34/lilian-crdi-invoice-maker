import { Plus, ShieldCheck, Sparkles, Trash2, Wrench } from 'lucide-react';
import type { InvoiceDocument, InvoiceLineItem, InvoiceTotals } from '../types/invoice';
import {
  createEmptyLineItem,
  formatPesoAmount,
  parseLeadingQuantity,
  parseNumeric,
} from '../utils/invoiceStorage';

interface InvoiceEditorProps {
  invoice: InvoiceDocument;
  totals: InvoiceTotals;
  onChange: (next: InvoiceDocument) => void;
  onLoadSample: () => void;
  onClearNew: () => void;
}

export function InvoiceEditor({
  invoice,
  totals,
  onChange,
  onLoadSample,
  onClearNew,
}: InvoiceEditorProps) {
  function updateField<K extends keyof InvoiceDocument>(
    key: K,
    value: InvoiceDocument[K]
  ) {
    onChange({ ...invoice, [key]: value });
  }

  function updateItem(id: string, patch: Partial<InvoiceLineItem>) {
    onChange({
      ...invoice,
      items: invoice.items.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  }

  function addItem(preset?: Partial<InvoiceLineItem>) {
    onChange({
      ...invoice,
      items: [...invoice.items, { ...createEmptyLineItem(), ...preset }],
    });
  }

  function removeItem(id: string) {
    if (invoice.items.length <= 1) {
      onChange({ ...invoice, items: [createEmptyLineItem()] });
      return;
    }
    onChange({
      ...invoice,
      items: invoice.items.filter((row) => row.id !== id),
    });
  }

  return (
    <div className="space-y-5">
      {/* Quick Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#CFDCE0] bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-4 w-[3px] bg-[#00C8C8]" aria-hidden="true" />
          <h2 className="font-display-auto text-xs text-[#111517]">
            INVOICE DETAILS
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C6D5D9] bg-[#F8FAFB] px-2.5 py-1.5 text-[11px] font-bold tracking-[0.05em] text-[#111517] uppercase transition-colors hover:border-[#007A7A] hover:text-[#007A7A]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#007A7A]" />
            <span>Load Sample</span>
          </button>
          <button
            type="button"
            onClick={onClearNew}
            className="cursor-pointer border border-[#C6D5D9] bg-white px-2.5 py-1.5 text-[11px] font-bold tracking-[0.05em] text-[#48545A] uppercase transition-colors hover:border-[#111517] hover:text-[#111517]"
          >
            Clear Form
          </button>
        </div>
      </div>

      {/* Invoice Number, Date, and Sale Type */}
      <div className="border border-[#CFDCE0] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="inv-no"
              className="block text-[11px] font-bold tracking-[0.07em] text-[#111517] uppercase"
            >
              Invoice No.
            </label>
            <input
              id="inv-no"
              type="text"
              value={invoice.invoiceNo}
              onChange={(e) => updateField('invoiceNo', e.target.value)}
              className="tabular-spec mt-1.5 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 font-mono text-sm font-bold text-[#C92A2A] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="inv-date"
              className="block text-[11px] font-bold tracking-[0.07em] text-[#111517] uppercase"
            >
              Date
            </label>
            <input
              id="inv-date"
              type="text"
              value={invoice.date}
              onChange={(e) => updateField('date', e.target.value)}
              placeholder="e.g. 6 MAY 2026"
              className="mt-1.5 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm font-medium text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div>
            <span className="block text-[11px] font-bold tracking-[0.07em] text-[#111517] uppercase">
              Sale Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 border border-[#111517] bg-[#EFF4F5] p-0.5">
              {(['CASH', 'CHARGE'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateField('saleType', type)}
                  className={`cursor-pointer py-1.5 text-[11px] font-bold tracking-[0.06em] uppercase transition-colors ${
                    invoice.saleType === type
                      ? 'bg-[#111517] text-white'
                      : 'text-[#48545A] hover:text-[#111517]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SOLD TO Customer Details */}
        <div className="mt-5 space-y-3 border-t border-[#E7EFF1] pt-4">
          <p className="text-[11px] font-bold tracking-[0.08em] text-[#007A7A] uppercase">
            Sold To (Customer Information)
          </p>

          <div>
            <label
              htmlFor="cust-name"
              className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase"
            >
              Registered Name / Customer Name
            </label>
            <input
              id="cust-name"
              type="text"
              value={invoice.customerName}
              onChange={(e) => updateField('customerName', e.target.value)}
              placeholder="Company or customer full name"
              className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] placeholder:text-[#6B7A80] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cust-tin"
                className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase"
              >
                TIN (Optional)
              </label>
              <input
                id="cust-tin"
                type="text"
                value={invoice.customerTin}
                onChange={(e) => updateField('customerTin', e.target.value)}
                placeholder="000-000-000-00000"
                className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] placeholder:text-[#6B7A80] focus:border-[#00C8C8] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="cust-address"
                className="block text-[11px] font-bold tracking-[0.06em] text-[#111517] uppercase"
              >
                Business / Customer Address
              </label>
              <input
                id="cust-address"
                type="text"
                value={invoice.customerAddress}
                onChange={(e) => updateField('customerAddress', e.target.value)}
                placeholder="City / Address"
                className="mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] placeholder:text-[#6B7A80] focus:border-[#00C8C8] focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hybrid Line Items Editor */}
      <div className="border border-[#CFDCE0] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#007A7A] uppercase">
              Items &amp; Services
            </p>
            <p className="mt-0.5 text-xs text-[#48545A]">
              Enter Qty + Unit Price to auto-calculate, or type a direct Amount for bundled labor / sets. Leave Amount blank for warranty notes.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {invoice.items.map((item, idx) => {
            const unitNum = parseNumeric(item.unitPrice);
            const qtyNum = parseLeadingQuantity(item.quantity);
            const isAuto = unitNum !== null && qtyNum !== null;
            const computed = totals.lineAmounts[idx];

            return (
              <div
                key={item.id}
                className="space-y-2 border border-[#E2ECEE] bg-[#F8FAFB] p-3"
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <label className="block text-[10px] font-bold tracking-[0.05em] text-[#48545A] uppercase">
                      Description / Nature of Service
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                      placeholder="e.g. DELIVERY VALVE or LABOR CALIBRATION"
                      className="mt-1 w-full border border-[#C6D5D9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111517] focus:border-[#00C8C8]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove row ${idx + 1}`}
                    className="mt-5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[#D6E2E5] bg-white text-[#5B686E] hover:border-[#C92A2A] hover:text-[#C92A2A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold tracking-[0.05em] text-[#48545A] uppercase">
                      Quantity
                    </label>
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, { quantity: e.target.value })
                      }
                      placeholder="4 pcs"
                      className="mt-1 w-full border border-[#C6D5D9] bg-white px-2.5 py-1.5 text-xs text-[#111517] focus:border-[#00C8C8]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-[0.05em] text-[#48545A] uppercase">
                      Unit Cost
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(item.id, { unitPrice: e.target.value })
                      }
                      placeholder="Optional"
                      className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-white px-2.5 py-1.5 text-xs text-[#111517] focus:border-[#00C8C8]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-[0.05em] text-[#48545A] uppercase">
                      {isAuto ? 'Amount (Auto)' : 'Amount'}
                    </label>
                    {isAuto ? (
                      <div className="tabular-spec mt-1 border border-[#00C8C8]/50 bg-[#EFF4F5] px-2.5 py-1.5 text-right text-xs font-bold text-[#007A7A]">
                        {computed !== null ? formatPesoAmount(computed) : '—'}
                      </div>
                    ) : (
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.manualAmount}
                        onChange={(e) =>
                          updateItem(item.id, { manualAmount: e.target.value })
                        }
                        placeholder="Lump sum"
                        className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-[#111517] focus:border-[#00C8C8]"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Row Preset Buttons */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => addItem()}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111517] px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#00C8C8] hover:text-[#0B1214]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Row</span>
          </button>

          <button
            type="button"
            onClick={() =>
              addItem({
                description: 'LABOR CALIBRATION',
                quantity: '',
                unitPrice: '',
                manualAmount: '',
              })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C6D5D9] bg-white px-3 py-2 text-xs font-bold tracking-[0.05em] text-[#111517] uppercase transition-colors hover:border-[#007A7A] hover:text-[#007A7A]"
          >
            <Wrench className="h-3.5 w-3.5 text-[#007A7A]" />
            <span>+ CRDI Labor</span>
          </button>

          <button
            type="button"
            onClick={() =>
              addItem({
                description: '6 MONTHS WARRANTY',
                quantity: '',
                unitPrice: '',
                manualAmount: '',
              })
            }
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C6D5D9] bg-white px-3 py-2 text-xs font-bold tracking-[0.05em] text-[#111517] uppercase transition-colors hover:border-[#007A7A] hover:text-[#007A7A]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#007A7A]" />
            <span>+ 6 Months Warranty</span>
          </button>
        </div>
      </div>

      {/* Discounts, Taxes & Sign-Off */}
      <div className="border border-[#CFDCE0] bg-white p-4 sm:p-5">
        <p className="text-[11px] font-bold tracking-[0.08em] text-[#007A7A] uppercase">
          Discounts, Tax &amp; Sign-Off
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="shop-discount"
              className="block text-[11px] font-bold tracking-[0.05em] text-[#111517] uppercase"
            >
              Shop Discount (LESS)
            </label>
            <input
              id="shop-discount"
              type="text"
              inputMode="decimal"
              value={invoice.shopDiscount}
              onChange={(e) => updateField('shopDiscount', e.target.value)}
              placeholder="e.g. 800"
              className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="sc-pwd-discount"
              className="block text-[11px] font-bold tracking-[0.05em] text-[#111517] uppercase"
            >
              SC/PWD Discount
            </label>
            <input
              id="sc-pwd-discount"
              type="text"
              inputMode="decimal"
              value={invoice.scPwdDiscount}
              onChange={(e) => updateField('scPwdDiscount', e.target.value)}
              placeholder="0"
              className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="withholding-tax"
              className="block text-[11px] font-bold tracking-[0.05em] text-[#111517] uppercase"
            >
              Withholding Tax
            </label>
            <input
              id="withholding-tax"
              type="text"
              inputMode="decimal"
              value={invoice.withholdingTax}
              onChange={(e) => updateField('withholdingTax', e.target.value)}
              placeholder="0"
              className="tabular-spec mt-1 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-2 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>
        </div>

        {/* Received By Checkboxes + Names */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E7EFF1] pt-4 sm:grid-cols-2">
          <div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#111517]">
              <input
                type="checkbox"
                checked={invoice.receivedAmountChecked}
                onChange={(e) =>
                  updateField('receivedAmountChecked', e.target.checked)
                }
                className="h-4 w-4 accent-[#00C8C8]"
              />
              <span>Check &ldquo;Received the amount of&rdquo;</span>
            </label>
            <input
              type="text"
              value={invoice.receivedAmountText}
              onChange={(e) => updateField('receivedAmountText', e.target.value)}
              placeholder="Optional amount in words or notes"
              className="mt-1.5 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-1.5 text-xs text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>

          <div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#111517]">
              <input
                type="checkbox"
                checked={invoice.receivedByChecked}
                onChange={(e) =>
                  updateField('receivedByChecked', e.target.checked)
                }
                className="h-4 w-4 accent-[#00C8C8]"
              />
              <span>Check &ldquo;Received by:&rdquo;</span>
            </label>
            <input
              type="text"
              value={invoice.receivedByName}
              onChange={(e) => updateField('receivedByName', e.target.value)}
              placeholder="Customer / representative name"
              className="mt-1.5 w-full border border-[#C6D5D9] bg-[#F8FAFB] px-3 py-1.5 text-xs text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>
        </div>

        {/* Paper Toggles (BIR ATP Footer + Digital Copy Stamp) */}
        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[#E7EFF1] pt-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111517]">
            <input
              type="checkbox"
              checked={invoice.showBirFooter}
              onChange={(e) => updateField('showBirFooter', e.target.checked)}
              className="h-4 w-4 accent-[#00C8C8]"
            />
            <span>Show BIR ATP Footer</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111517]">
            <input
              type="checkbox"
              checked={invoice.showDigitalCopyStamp}
              onChange={(e) =>
                updateField('showDigitalCopyStamp', e.target.checked)
              }
              className="h-4 w-4 accent-[#00C8C8]"
            />
            <span>Show &ldquo;DIGITAL COPY&rdquo; Stamp</span>
          </label>
        </div>
      </div>
    </div>
  );
}
