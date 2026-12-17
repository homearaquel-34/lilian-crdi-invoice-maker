import type {
  InvoiceDocument,
  InvoiceLineItem,
  InvoiceTotals,
  ShopInvoiceSettings,
} from '../types/invoice';

const SETTINGS_KEY = 'lilian_crdi_invoice_settings_v1';
const HISTORY_KEY = 'lilian_crdi_invoice_history_v1';

export const DEFAULT_SHOP_SETTINGS: ShopInvoiceSettings = {
  businessName: "ELECTRON'S CRDI CALIBRATION SERVICES",
  proprietorLine: 'LILIAN A. ALVAREZ - Prop.',
  tinLine: 'Non-VAT Reg. TIN: 604-506-225-00000',
  addressLine1: 'Unit D 225 Sumulong Highway,',
  addressLine2: 'Mayamot, Antipolo City, Rizal',
  birAtpNo: 'BIR AUTHORITY TO PRINT NO. OCN: 045AU20240000016387',
  birDateIssued: 'DATE ISSUED: August 27, 2024',
  birApprovedSeries: 'APPROVED SERIES: 0001-0500 10Bklts. (50x3)',
  nextInvoiceNumber: 21,
  defaultShowBirFooter: true,
  defaultShowDigitalStamp: true,
};

export function formatInvoiceNumber(num: number): string {
  return String(Math.max(1, Math.floor(num))).padStart(4, '0');
}

export function formatTodayDisplay(): string {
  const now = new Date();
  const day = now.getDate();
  const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const year = now.getFullYear();
  return `${day} ${month} ${year}`;
}

export function parseNumeric(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

/**
 * Extracts a leading number from flexible quantity strings like "4 pcs", "1 SET", "2.5".
 */
export function parseLeadingQuantity(raw: string): number | null {
  const match = raw.trim().match(/^(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

export function computeLineAmount(item: InvoiceLineItem): number | null {
  const unitPriceNum = parseNumeric(item.unitPrice);
  const qtyNum = parseLeadingQuantity(item.quantity);
  if (unitPriceNum !== null && qtyNum !== null) {
    return qtyNum * unitPriceNum;
  }
  const manualNum = parseNumeric(item.manualAmount);
  if (manualNum !== null) {
    return manualNum;
  }
  return null;
}

export function computeInvoiceTotals(doc: InvoiceDocument): InvoiceTotals {
  const lineAmounts = doc.items.map(computeLineAmount);
  const subtotalBeforeShopDiscount = lineAmounts.reduce<number>(
    (acc, val) => acc + (val ?? 0),
    0
  );
  const shopDiscountValue = Math.max(0, parseNumeric(doc.shopDiscount) ?? 0);
  const totalSales = Math.max(0, subtotalBeforeShopDiscount - shopDiscountValue);
  const scPwdDiscountValue = Math.max(0, parseNumeric(doc.scPwdDiscount) ?? 0);
  const withholdingTaxValue = Math.max(0, parseNumeric(doc.withholdingTax) ?? 0);
  const totalAmountDue = Math.max(
    0,
    totalSales - scPwdDiscountValue - withholdingTaxValue
  );

  return {
    lineAmounts,
    subtotalBeforeShopDiscount,
    shopDiscountValue,
    totalSales,
    scPwdDiscountValue,
    withholdingTaxValue,
    totalAmountDue,
  };
}

export function formatPesoAmount(val: number): string {
  const hasDecimals = Math.abs(val % 1) > 0.001;
  return val.toLocaleString('en-PH', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function createEmptyLineItem(): InvoiceLineItem {
  return {
    id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    description: '',
    quantity: '',
    unitPrice: '',
    manualAmount: '',
  };
}

export function createNewInvoice(settings: ShopInvoiceSettings): InvoiceDocument {
  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    invoiceNo: formatInvoiceNumber(settings.nextInvoiceNumber),
    date: formatTodayDisplay(),
    saleType: 'CASH',
    customerName: '',
    customerTin: '',
    customerAddress: '',
    items: [
      createEmptyLineItem(),
      createEmptyLineItem(),
      createEmptyLineItem(),
    ],
    shopDiscountLabel: 'LESS',
    shopDiscount: '',
    scPwdDiscount: '',
    withholdingTax: '',
    receivedAmountChecked: false,
    receivedAmountText: '',
    receivedByChecked: false,
    receivedByName: '',
    scPwdIdNo: '',
    scPwdSignatureName: '',
    showBirFooter: settings.defaultShowBirFooter,
    showDigitalCopyStamp: settings.defaultShowDigitalStamp,
    paperSize: 'A5',
  };
}

export function createSampleInvoiceFromPhoto(
  settings: ShopInvoiceSettings
): InvoiceDocument {
  return {
    id: `inv_sample_${Date.now()}`,
    invoiceNo: formatInvoiceNumber(settings.nextInvoiceNumber),
    date: formatTodayDisplay(),
    saleType: 'CASH',
    customerName: 'JSAC MODULAR CABINET AND HOME REPAIR SERVICES / JEFFERSON TAPAS',
    customerTin: '255-835-778-00001',
    customerAddress: 'NOVALICHES, QUEZON CITY',
    items: [
      {
        id: 'sample_1',
        description: 'DELIVERY VALVE',
        quantity: '4 pcs',
        unitPrice: '1200',
        manualAmount: '',
      },
      {
        id: 'sample_2',
        description: 'TRANSFER PUMP W/ COVER',
        quantity: '1 SET',
        unitPrice: '',
        manualAmount: '6500',
      },
      {
        id: 'sample_3',
        description: 'REPAIR KIT',
        quantity: '1 SET',
        unitPrice: '',
        manualAmount: '',
      },
      {
        id: 'sample_4',
        description: 'CAMSHAFT OIL SEAL',
        quantity: '1 PC',
        unitPrice: '',
        manualAmount: '',
      },
      {
        id: 'sample_5',
        description: 'INJECTION PUMP CLEANING',
        quantity: '',
        unitPrice: '',
        manualAmount: '',
      },
      {
        id: 'sample_6',
        description: 'FUEL PUMP CLEANING',
        quantity: '',
        unitPrice: '',
        manualAmount: '',
      },
      {
        id: 'sample_7',
        description: 'LABOR CALIBRATION (BUNDLE)',
        quantity: '',
        unitPrice: '',
        manualAmount: '4500',
      },
      {
        id: 'sample_8',
        description: '6 MONTHS WARRANTY',
        quantity: '',
        unitPrice: '',
        manualAmount: '',
      },
    ],
    shopDiscountLabel: 'LESS',
    shopDiscount: '800',
    scPwdDiscount: '',
    withholdingTax: '',
    receivedAmountChecked: true,
    receivedAmountText: '',
    receivedByChecked: false,
    receivedByName: '',
    scPwdIdNo: '',
    scPwdSignatureName: '',
    showBirFooter: settings.defaultShowBirFooter,
    showDigitalCopyStamp: settings.defaultShowDigitalStamp,
    paperSize: 'A5',
  };
}

export function loadShopSettings(): ShopInvoiceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SHOP_SETTINGS;
    return { ...DEFAULT_SHOP_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SHOP_SETTINGS;
  }
}

export function saveShopSettings(settings: ShopInvoiceSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadInvoiceHistory(): InvoiceDocument[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInvoiceHistory(history: InvoiceDocument[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}
