import { useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileText,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { InvoiceDocument } from '../types/invoice';
import { computeInvoiceTotals, formatPesoAmount } from '../utils/invoiceStorage';

interface InvoiceHistoryViewProps {
  history: InvoiceDocument[];
  onOpenInvoice: (doc: InvoiceDocument) => void;
  onDuplicateInvoice: (doc: InvoiceDocument) => void;
  onDeleteInvoice: (id: string) => void;
  onImportHistory: (docs: InvoiceDocument[]) => void;
}

export function InvoiceHistoryView({
  history,
  onOpenInvoice,
  onDuplicateInvoice,
  onDeleteInvoice,
  onImportHistory,
}: InvoiceHistoryViewProps) {
  const [query, setQuery] = useState('');
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalized = query.trim().toLowerCase();
  const filtered = history.filter((doc) => {
    if (!normalized) return true;
    return (
      doc.invoiceNo.toLowerCase().includes(normalized) ||
      doc.customerName.toLowerCase().includes(normalized) ||
      doc.date.toLowerCase().includes(normalized) ||
      doc.items.some((i) => i.description.toLowerCase().includes(normalized))
    );
  });

  const totalRevenue = history.reduce(
    (sum, doc) => sum + computeInvoiceTotals(doc).totalAmountDue,
    0
  );

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `electrons-crdi-invoices-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportMessage('Invalid backup file format.');
          return;
        }
        onImportHistory(parsed);
        setImportMessage(`Imported ${parsed.length} invoice(s) successfully.`);
      } catch {
        setImportMessage('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border border-[#CFDCE0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display-auto text-base text-[#111517]">
            SAVED INVOICES
          </h2>
          <p className="mt-1 text-sm text-[#48545A]">
            Stored locally in this browser. Export a JSON backup anytime to move or archive records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            disabled={history.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#111517] bg-white px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-[#111517] uppercase transition-colors hover:bg-[#111517] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-2 bg-[#00C8C8] px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-[#0B1214] uppercase transition-colors hover:bg-[#00AEAE]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {importMessage && (
        <div className="border border-[#007A7A] bg-white px-4 py-3 text-sm font-medium text-[#007A7A]">
          {importMessage}
        </div>
      )}

      {/* Summary & Search Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#CFDCE0] bg-white p-4">
          <p className="text-[11px] font-bold tracking-[0.07em] text-[#48545A] uppercase">
            Total Saved Invoices
          </p>
          <p className="font-display-auto tabular-spec mt-1.5 text-2xl text-[#111517]">
            {history.length}
          </p>
        </div>

        <div className="border border-[#CFDCE0] bg-white p-4">
          <p className="text-[11px] font-bold tracking-[0.07em] text-[#48545A] uppercase">
            Combined Total Due
          </p>
          <p className="font-display-auto tabular-spec mt-1.5 text-2xl text-[#007A7A]">
            ₱{formatPesoAmount(totalRevenue)}
          </p>
        </div>

        <div className="flex items-center border border-[#CFDCE0] bg-white p-4">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#48545A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search #, customer, or item..."
              className="w-full border border-[#C6D5D9] bg-[#F8FAFB] py-2 pr-3 pl-9 text-sm text-[#111517] focus:border-[#00C8C8] focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* History List */}
      {filtered.length === 0 ? (
        <div className="border border-[#CFDCE0] bg-white p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#9EB0B6]" />
          <p className="mt-3 text-sm font-bold text-[#111517]">
            {history.length === 0
              ? 'No saved invoices yet'
              : 'No saved invoices match your search'}
          </p>
          <p className="mt-1 text-sm text-[#48545A]">
            Click &ldquo;Save Invoice&rdquo; in the top bar while creating an invoice to store it here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((doc) => {
            const totals = computeInvoiceTotals(doc);
            return (
              <div
                key={doc.id}
                className="flex flex-col justify-between gap-4 border border-[#CFDCE0] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#C92A2A]">
                      No. {doc.invoiceNo}
                    </span>
                    <span className="border border-[#C6D5D9] bg-[#EFF4F5] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#111517] uppercase">
                      {doc.saleType} SALES
                    </span>
                    <span className="text-xs font-medium text-[#48545A]">
                      {doc.date}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-base font-bold text-[#111517]">
                    {doc.customerName || 'Walk-in / Unnamed Customer'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#48545A]">
                    {doc.items
                      .map((i) => i.description)
                      .filter(Boolean)
                      .slice(0, 3)
                      .join(' · ') || 'No line items'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                  <span className="tabular-spec text-lg font-extrabold text-[#111517]">
                    ₱{formatPesoAmount(totals.totalAmountDue)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenInvoice(doc)}
                    className="cursor-pointer bg-[#111517] px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#00C8C8] hover:text-[#0B1214]"
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => onDuplicateInvoice(doc)}
                    title="Duplicate as next invoice number"
                    className="inline-flex cursor-pointer items-center gap-1 border border-[#C6D5D9] bg-white px-3 py-2 text-xs font-bold text-[#111517] uppercase hover:border-[#007A7A] hover:text-[#007A7A]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplicate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteInvoice(doc.id)}
                    aria-label={`Delete invoice ${doc.invoiceNo}`}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[#D6E2E5] bg-white text-[#5B686E] hover:border-[#C92A2A] hover:text-[#C92A2A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
