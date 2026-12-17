export type SaleType = 'CASH' | 'CHARGE';
export type PaperSize = 'A5' | 'HALF_LETTER' | 'A4';

export interface InvoiceLineItem {
  id: string;
  description: string;
  /** Flexible quantity text such as "4 pcs", "1 SET", or blank for labor/warranty notes */
  quantity: string;
  /** Optional unit price string (numeric); when present with numeric quantity, Amount auto-calculates */
  unitPrice: string;
  /** Manual lump-sum amount when unitPrice is blank (e.g. bundled labor or transfer pump set) */
  manualAmount: string;
}

export interface ShopInvoiceSettings {
  businessName: string;
  proprietorLine: string;
  tinLine: string;
  addressLine1: string;
  addressLine2: string;
  birAtpNo: string;
  birDateIssued: string;
  birApprovedSeries: string;
  nextInvoiceNumber: number;
  defaultShowBirFooter: boolean;
  defaultShowDigitalStamp: boolean;
}

export interface InvoiceDocument {
  id: string;
  invoiceNo: string;
  date: string;
  saleType: SaleType;
  customerName: string;
  customerTin: string;
  customerAddress: string;
  items: InvoiceLineItem[];
  /** Optional shop "LESS" discount shown in the table (like "LESS - 800" on paper) */
  shopDiscountLabel: string;
  shopDiscount: string;
  /** Official SC/PWD/NAAC/MOV/SP discount */
  scPwdDiscount: string;
  /** Official Withholding Tax */
  withholdingTax: string;
  receivedAmountChecked: boolean;
  receivedAmountText: string;
  receivedByChecked: boolean;
  receivedByName: string;
  scPwdIdNo: string;
  scPwdSignatureName: string;
  showBirFooter: boolean;
  showDigitalCopyStamp: boolean;
  paperSize: PaperSize;
  savedAt?: string;
}

export interface InvoiceTotals {
  lineAmounts: (number | null)[];
  subtotalBeforeShopDiscount: number;
  shopDiscountValue: number;
  totalSales: number;
  scPwdDiscountValue: number;
  withholdingTaxValue: number;
  totalAmountDue: number;
}
