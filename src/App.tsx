import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  CheckCircle2,
  Download,
  Menu,
  Printer,
  Save,
} from 'lucide-react';
import { Sidebar, type AppView } from './components/Sidebar';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoiceSheet } from './components/InvoiceSheet';
import { InvoiceHistoryView } from './components/InvoiceHistoryView';
import { ShopSettingsView } from './components/ShopSettingsView';
import type {
  InvoiceDocument,
  PaperSize,
  ShopInvoiceSettings,
} from './types/invoice';
import {
  computeInvoiceTotals,
  createNewInvoice,
  createSampleInvoiceFromPhoto,
  formatInvoiceNumber,
  loadInvoiceHistory,
  loadShopSettings,
  saveInvoiceHistory,
  saveShopSettings,
} from './utils/invoiceStorage';

const PAPER_SIZES: { id: PaperSize; label: string }[] = [
  { id: 'A5', label: 'A5 Receipt' },
  { id: 'HALF_LETTER', label: 'Half-Letter' },
  { id: 'A4', label: 'A4 Full' },
];

export function App() {
  const [settings, setSettings] = useState<ShopInvoiceSettings>(() =>
    loadShopSettings()
  );
  const [history, setHistory] = useState<InvoiceDocument[]>(() =>
    loadInvoiceHistory()
  );
  const [invoice, setInvoice] = useState<InvoiceDocument>(() =>
    createNewInvoice(loadShopSettings())
  );
  const [activeView, setActiveView] = useState<AppView>('editor');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [exportingPng, setExportingPng] = useState(false);

  const sheetRef = useRef<HTMLDivElement>(null);
  const totals = useMemo(() => computeInvoiceTotals(invoice), [invoice]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }

  function handleSaveInvoice() {
    const stamped: InvoiceDocument = {
      ...invoice,
      savedAt: new Date().toISOString(),
    };

    const existingIdx = history.findIndex((item) => item.id === stamped.id);
    let nextHistory: InvoiceDocument[];
    if (existingIdx >= 0) {
      nextHistory = history.map((item, idx) =>
        idx === existingIdx ? stamped : item
      );
    } else {
      nextHistory = [stamped, ...history];
      const numericNo = Number.parseInt(stamped.invoiceNo, 10);
      if (Number.isFinite(numericNo) && numericNo >= settings.nextInvoiceNumber) {
        const nextSettings = {
          ...settings,
          nextInvoiceNumber: numericNo + 1,
        };
        setSettings(nextSettings);
        saveShopSettings(nextSettings);
      }
    }

    setHistory(nextHistory);
    saveInvoiceHistory(nextHistory);
    setInvoice(stamped);
    showToast(`Saved Invoice No. ${stamped.invoiceNo}`);
  }

  async function handleDownloadPng() {
    if (!sheetRef.current) return;
    setExportingPng(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const node = sheetRef.current;
      const exportWidth = Math.ceil(node.offsetWidth);
      const exportHeight = Math.ceil(node.offsetHeight);

      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
        backgroundColor: '#FFFFFF',
        width: exportWidth,
        height: exportHeight,
        style: {
          margin: '0',
          boxShadow: 'none',
          transform: 'none',
        },
      });
      const link = document.createElement('a');
      link.download = `Service-Invoice-${invoice.invoiceNo || 'draft'}.png`;
      link.href = dataUrl;
      link.click();
      showToast(`Downloaded PNG (No. ${invoice.invoiceNo}) for Messenger`);
    } catch {
      showToast('Could not generate PNG — try Print / Save PDF instead.');
    } finally {
      setExportingPng(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleSaveSettings(next: ShopInvoiceSettings) {
    setSettings(next);
    saveShopSettings(next);
  }

  function handleOpenFromHistory(doc: InvoiceDocument) {
    setInvoice(doc);
    setActiveView('editor');
  }

  function handleDuplicateFromHistory(doc: InvoiceDocument) {
    const duplicated: InvoiceDocument = {
      ...doc,
      id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      invoiceNo: formatInvoiceNumber(settings.nextInvoiceNumber),
      savedAt: undefined,
    };
    setInvoice(duplicated);
    setActiveView('editor');
    showToast(`Duplicated as No. ${duplicated.invoiceNo}`);
  }

  function handleDeleteFromHistory(id: string) {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveInvoiceHistory(next);
  }

  function handleImportHistory(docs: InvoiceDocument[]) {
    const mergedMap = new Map<string, InvoiceDocument>();
    [...docs, ...history].forEach((d) => {
      if (d && d.id) mergedMap.set(d.id, d);
    });
    const merged = Array.from(mergedMap.values());
    setHistory(merged);
    saveInvoiceHistory(merged);
  }

  return (
    <div className="min-h-screen bg-[#EFF4F5] text-[#111517]">
      <Sidebar
        activeView={activeView}
        historyCount={history.length}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onSelectView={setActiveView}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div
        className={`transition-[padding] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[250px]'
        }`}
      >
        {/* Top Action Bar (Hidden when printing) */}
        <header className="no-print sticky top-0 z-30 border-b border-[#D6E2E5] bg-[#EFF4F5]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open sidebar"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#C6D5D9] bg-white text-[#111517] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div>
                <h1 className="font-display-auto text-xs text-[#111517] sm:text-sm">
                  {activeView === 'editor'
                    ? `SERVICE INVOICE NO. ${invoice.invoiceNo}`
                    : activeView === 'history'
                      ? 'SAVED INVOICES'
                      : 'SHOP SETTINGS'}
                </h1>
              </div>
            </div>

            {activeView === 'editor' && (
              <div className="flex flex-wrap items-center gap-2">
                {/* Paper Size Selector */}
                <div className="hidden items-center border border-[#C6D5D9] bg-white p-0.5 md:inline-flex">
                  {PAPER_SIZES.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() =>
                        setInvoice({ ...invoice, paperSize: size.id })
                      }
                      className={`cursor-pointer px-2.5 py-1.5 text-[11px] font-bold tracking-[0.04em] uppercase transition-colors ${
                        invoice.paperSize === size.id
                          ? 'bg-[#111517] text-white'
                          : 'text-[#48545A] hover:text-[#111517]'
                      }`}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSaveInvoice}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#111517] bg-white px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-[#111517] uppercase transition-colors hover:bg-[#111517] hover:text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={exportingPng}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111517] px-3.5 py-2 text-xs font-bold tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#007A7A] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exportingPng ? 'Saving PNG...' : 'PNG (Messenger)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[#00C8C8] px-4 py-2 text-xs font-bold tracking-[0.06em] text-[#0B1214] uppercase transition-colors hover:bg-[#00AEAE]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print / PDF</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Inline Toast Banner */}
        {toast && (
          <div className="no-print fixed right-4 bottom-4 z-50 flex items-center gap-2 border border-[#00C8C8] bg-[#161616] px-4 py-3 text-xs font-bold text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-[#00C8C8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Main Workspace */}
        <main className="mx-auto max-w-[1440px] p-4 lg:p-6">
          {activeView === 'editor' && (
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
              {/* Left Editor Panel (Hidden when printing) */}
              <div className="no-print xl:col-span-5">
                <InvoiceEditor
                  invoice={invoice}
                  totals={totals}
                  onChange={setInvoice}
                  onLoadSample={() => {
                    setInvoice(createSampleInvoiceFromPhoto(settings));
                    showToast('Loaded sample invoice matching your reference photo');
                  }}
                  onClearNew={() => {
                    setInvoice(createNewInvoice(settings));
                    showToast('Started a blank new invoice');
                  }}
                />
              </div>

              {/* Right Live Printable 1:1 Service Invoice Sheet */}
              <div className="print-only-container xl:sticky xl:top-20 xl:col-span-7">
                <div className="no-print mb-2.5 flex items-center justify-between text-xs font-semibold text-[#48545A]">
                  <span>Live Printable Service Invoice Preview</span>
                  <span className="font-mono text-[#007A7A]">
                    {invoice.paperSize.replace('_', ' ')} · Total Due: ₱
                    {totals.totalAmountDue.toLocaleString('en-PH')}
                  </span>
                </div>
                <InvoiceSheet
                  ref={sheetRef}
                  invoice={invoice}
                  settings={settings}
                  totals={totals}
                />
              </div>
            </div>
          )}

          {activeView === 'history' && (
            <InvoiceHistoryView
              history={history}
              onOpenInvoice={handleOpenFromHistory}
              onDuplicateInvoice={handleDuplicateFromHistory}
              onDeleteInvoice={handleDeleteFromHistory}
              onImportHistory={handleImportHistory}
            />
          )}

          {activeView === 'settings' && (
            <ShopSettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
