import { forwardRef } from 'react';
import type {
  InvoiceDocument,
  InvoiceTotals,
  ShopInvoiceSettings,
} from '../types/invoice';
import { formatPesoAmount, parseNumeric } from '../utils/invoiceStorage';

interface InvoiceSheetProps {
  invoice: InvoiceDocument;
  settings: ShopInvoiceSettings;
  totals: InvoiceTotals;
}

const MIN_VISIBLE_ROWS = 12;

export const InvoiceSheet = forwardRef<HTMLDivElement, InvoiceSheetProps>(
  function InvoiceSheet({ invoice, settings, totals }, ref) {
    const hasShopDiscount = totals.shopDiscountValue > 0;
    const extraSummaryRows = hasShopDiscount ? 2 : 0;
    const blankRowCount = Math.max(
      0,
      MIN_VISIBLE_ROWS - invoice.items.length - extraSummaryRows
    );

    const paperWidthClass =
      invoice.paperSize === 'A5'
        ? 'max-w-[600px]'
        : invoice.paperSize === 'HALF_LETTER'
          ? 'max-w-[640px]'
          : 'max-w-[760px]';

    return (
      /* Outer centering & shadow wrapper — NOT captured by toPng so margin:auto never shifts the PNG */
      <div
        className={`mx-auto w-full shadow-[0_18px_40px_-24px_rgba(17,21,23,0.3)] ${paperWidthClass}`}
      >
        <div
          ref={ref}
          className="invoice-paper relative m-0 box-border w-full border border-[#B8C6CA] bg-white p-6 sm:p-8"
        >
          {/* Optional subtle DIGITAL COPY stamp */}
          {invoice.showDigitalCopyStamp && (
            <div className="mb-2 flex justify-end">
              <span
                aria-label="Digital copy indicator"
                className="inline-block whitespace-nowrap border border-[#888888] px-2.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#555555] uppercase"
              >
                DIGITAL COPY
              </span>
            </div>
          )}

          {/* TOP HEADER: Business Info + SERVICE INVOICE */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-[15px] leading-[1.25] font-extrabold tracking-[0.01em] text-[#111111] uppercase sm:text-[17px]">
                {settings.businessName}
              </h1>
              <div className="mt-1 space-y-0.5 text-[11px] leading-[1.35]">
                <p className="font-semibold text-[#111111]">
                  {settings.proprietorLine}
                </p>
                <p className="text-[#222222]">{settings.tinLine}</p>
                <p className="text-[#222222]">{settings.addressLine1}</p>
                <p className="text-[#222222]">{settings.addressLine2}</p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="whitespace-nowrap text-[11px] font-bold tracking-[0.08em] text-[#111111] uppercase">
                SERVICE
              </p>
              <p className="whitespace-nowrap text-[19px] leading-tight font-black tracking-[0.03em] text-[#111111] uppercase">
                INVOICE
              </p>
              <p className="tabular-spec mt-1.5 whitespace-nowrap text-[13px] font-bold text-[#111111]">
                No.{' '}
                <span className="font-mono text-[17px] font-bold tracking-[0.05em] text-[#C92A2A]">
                  {invoice.invoiceNo || '0000'}
                </span>
              </p>
            </div>
          </div>

          {/* SECOND ROW: CASH / CHARGE Checkboxes + Date Box */}
          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="space-y-1.5 text-[11px] font-bold text-[#111111]">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[#111111] text-[10px] leading-none font-black">
                  {invoice.saleType === 'CASH' ? '✓' : ''}
                </span>
                <span className="whitespace-nowrap">CASH SALES</span>
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[#111111] text-[10px] leading-none font-black">
                  {invoice.saleType === 'CHARGE' ? '✓' : ''}
                </span>
                <span className="whitespace-nowrap">CHARGE SALES</span>
              </div>
            </div>

            <div className="flex shrink-0 items-stretch border border-[#111111] text-[11px]">
              <span className="whitespace-nowrap border-r border-[#111111] bg-[#F4F4F4] px-2.5 py-1 font-bold text-[#111111]">
                Date:
              </span>
              <span className="min-w-[125px] whitespace-nowrap px-3 py-1 font-semibold tracking-[0.02em] text-[#111111] uppercase">
                {invoice.date}
              </span>
            </div>
          </div>

          {/* SOLD TO BOX */}
          <div className="mt-3 border border-[#111111]">
            <div className="border-b border-[#111111] bg-[#F4F4F4] px-2.5 py-1 text-[10px] font-extrabold tracking-[0.04em] text-[#111111] uppercase">
              SOLD TO:
            </div>
            <div className="space-y-1.5 px-2.5 py-2 text-[11px]">
              <div className="flex items-baseline gap-2">
                <span className="w-[108px] shrink-0 whitespace-nowrap font-semibold text-[#111111]">
                  Registered Name :
                </span>
                <span className="min-h-[16px] flex-1 border-b border-[#999999] pb-0.5 font-semibold tracking-[0.01em] text-[#111111] uppercase">
                  {invoice.customerName}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="w-[108px] shrink-0 whitespace-nowrap font-semibold text-[#111111]">
                  TIN :
                </span>
                <span className="tabular-spec min-h-[16px] flex-1 border-b border-[#999999] pb-0.5 font-medium text-[#111111]">
                  {invoice.customerTin}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="w-[108px] shrink-0 whitespace-nowrap font-semibold text-[#111111]">
                  Business Address :
                </span>
                <span className="min-h-[16px] flex-1 border-b border-[#999999] pb-0.5 font-medium text-[#111111] uppercase">
                  {invoice.customerAddress}
                </span>
              </div>
            </div>
          </div>

          {/* 4-COLUMN LINE-ITEM TABLE */}
          <div className="mt-3">
            <table className="w-full table-fixed border-collapse border border-[#111111] text-[11px]">
              <thead>
                <tr className="bg-[#EDEDED] text-center font-bold text-[#111111]">
                  <th className="w-[52%] border border-[#111111] px-2 py-1.5 leading-tight">
                    Item Description/
                    <br />
                    Nature of Service
                  </th>
                  <th className="w-[14%] border border-[#111111] px-1.5 py-1.5">
                    Quantity
                  </th>
                  <th className="w-[16%] border border-[#111111] px-1.5 py-1.5 leading-tight">
                    Unit Cost/
                    <br />
                    Price
                  </th>
                  <th className="w-[18%] border border-[#111111] px-2 py-1.5">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => {
                  const amountVal = totals.lineAmounts[idx];
                  const unitPriceNum = parseNumeric(item.unitPrice);

                  return (
                    <tr key={item.id} className="h-[24px]">
                      <td className="border-x border-b border-[#111111] px-2 py-1 font-medium tracking-[0.01em] break-words text-[#111111] uppercase">
                        {item.description}
                      </td>
                      <td className="tabular-spec border-x border-b border-[#111111] px-1.5 py-1 text-center font-medium text-[#111111] uppercase">
                        {item.quantity}
                      </td>
                      <td className="tabular-spec border-x border-b border-[#111111] px-1.5 py-1 text-right font-medium text-[#111111]">
                        {unitPriceNum !== null ? formatPesoAmount(unitPriceNum) : ''}
                      </td>
                      <td className="tabular-spec border-x border-b border-[#111111] px-2 py-1 text-right font-semibold text-[#111111]">
                        {amountVal !== null ? formatPesoAmount(amountVal) : ''}
                      </td>
                    </tr>
                  );
                })}

                {/* Optional Shop Discount ("LESS") rows inside table */}
                {hasShopDiscount && (
                  <>
                    <tr className="h-[24px]">
                      <td className="border-x border-b border-[#111111] px-2 py-1" />
                      <td className="border-x border-b border-[#111111] px-1.5 py-1" />
                      <td className="border-x border-b border-[#111111] px-1.5 py-1 text-right text-[10px] font-bold text-[#333333] uppercase">
                        SUBTOTAL
                      </td>
                      <td className="tabular-spec border-x border-b border-[#111111] px-2 py-1 text-right font-semibold text-[#111111]">
                        {formatPesoAmount(totals.subtotalBeforeShopDiscount)}
                      </td>
                    </tr>
                    <tr className="h-[24px]">
                      <td className="border-x border-b border-[#111111] px-2 py-1" />
                      <td className="border-x border-b border-[#111111] px-1.5 py-1" />
                      <td className="border-x border-b border-[#111111] px-1.5 py-1 text-right font-bold text-[#111111] uppercase">
                        {invoice.shopDiscountLabel || 'LESS'} -
                      </td>
                      <td className="tabular-spec border-x border-b border-[#111111] px-2 py-1 text-right font-semibold text-[#111111]">
                        {formatPesoAmount(totals.shopDiscountValue)}
                      </td>
                    </tr>
                  </>
                )}

                {/* Blank ruled rows to preserve authentic paper receipt height */}
                {Array.from({ length: blankRowCount }).map((_, idx) => (
                  <tr key={`blank_${idx}`} className="h-[24px]">
                    <td className="border-x border-b border-[#111111] px-2 py-1" />
                    <td className="border-x border-b border-[#111111] px-1.5 py-1" />
                    <td className="border-x border-b border-[#111111] px-1.5 py-1" />
                    <td className="border-x border-b border-[#111111] px-2 py-1" />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* BOTTOM FOOTER: Left (Received By + Non-VAT notice) & Right (Totals + SC/PWD boxes) */}
          <div className="mt-3 grid grid-cols-12 gap-4">
            {/* Left 7 Columns */}
            <div className="col-span-7 flex flex-col justify-between">
              <div className="space-y-4 pt-1 text-[11px]">
                <div>
                  <div className="flex items-center gap-2 whitespace-nowrap font-semibold text-[#111111]">
                    <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[#111111] text-[10px] leading-none font-black">
                      {invoice.receivedAmountChecked ? '✓' : ''}
                    </span>
                    <span className="whitespace-nowrap">Received the amount of</span>
                  </div>
                  <div className="mt-3 min-h-[18px] border-b border-[#111111] pb-0.5 text-[11px] font-semibold text-[#111111]">
                    {invoice.receivedAmountText}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 whitespace-nowrap font-semibold text-[#111111]">
                    <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-[#111111] text-[10px] leading-none font-black">
                      {invoice.receivedByChecked ? '✓' : ''}
                    </span>
                    <span className="whitespace-nowrap">Received by:</span>
                  </div>
                  <div className="mt-3 min-h-[18px] border-b border-[#111111] pb-0.5 text-[11px] font-semibold text-[#111111] uppercase">
                    {invoice.receivedByName}
                  </div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-[10px] leading-tight font-extrabold tracking-[0.02em] text-[#111111] uppercase">
                  &ldquo;THIS DOCUMENT IS NOT VALID
                  <br />
                  FOR CLAIM OF INPUT TAX.&rdquo;
                </p>
              </div>
            </div>

            {/* Right 5 Columns: Totals Table + SC/PWD Boxes */}
            <div className="col-span-5">
              <table className="w-full border-collapse border border-[#111111] text-[10.5px]">
                <tbody>
                  <tr>
                    <td className="w-[58%] border border-[#111111] px-2 py-1 text-right font-bold text-[#111111]">
                      Total Sales
                    </td>
                    <td className="tabular-spec border border-[#111111] px-2 py-1 text-right font-bold text-[#111111]">
                      {totals.totalSales > 0 ? formatPesoAmount(totals.totalSales) : ''}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#111111] px-2 py-1 text-right text-[9px] leading-tight font-semibold text-[#111111]">
                      Less: Discount
                      <br />
                      (SC/PWD/NAAC/MOV/SP)
                    </td>
                    <td className="tabular-spec border border-[#111111] px-2 py-1 text-right font-semibold text-[#111111]">
                      {totals.scPwdDiscountValue > 0
                        ? formatPesoAmount(totals.scPwdDiscountValue)
                        : ''}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#111111] px-2 py-1 text-right text-[9.5px] font-semibold text-[#111111]">
                      Less: Withholding Tax
                    </td>
                    <td className="tabular-spec border border-[#111111] px-2 py-1 text-right font-semibold text-[#111111]">
                      {totals.withholdingTaxValue > 0
                        ? formatPesoAmount(totals.withholdingTaxValue)
                        : ''}
                    </td>
                  </tr>
                  <tr className="bg-[#F4F4F4]">
                    <td className="border border-[#111111] px-2 py-1.5 text-right text-[10px] font-extrabold text-[#111111] uppercase">
                      TOTAL AMOUNT DUE
                    </td>
                    <td className="tabular-spec border border-[#111111] px-2 py-1.5 text-right text-[13px] font-black text-[#111111]">
                      {totals.totalAmountDue > 0
                        ? formatPesoAmount(totals.totalAmountDue)
                        : ''}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SC/PWD ID & Signature Boxes */}
              <div className="mt-2 space-y-1.5 text-[8.5px] leading-tight text-[#111111]">
                <div className="flex items-stretch gap-1.5">
                  <span className="w-[52%] text-right font-semibold">
                    (SC/PWD/NAAC/MOV/
                    <br />
                    Solo Parent ID No.:
                  </span>
                  <div className="flex-1 border border-[#111111] px-1.5 py-1 text-[10px] font-semibold">
                    {invoice.scPwdIdNo}
                  </div>
                </div>
                <div className="flex items-stretch gap-1.5">
                  <span className="w-[52%] text-right font-semibold">
                    (SC/PWD/NAAC/MOV/
                    <br />
                    Signature:
                  </span>
                  <div className="flex-1 border border-[#111111] px-1.5 py-1 text-[10px] font-semibold">
                    {invoice.scPwdSignatureName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OPTIONAL BIR ATP FOOTER */}
          {invoice.showBirFooter && (
            <div className="mt-4 border-t border-[#111111] pt-2 text-[8.5px] leading-[1.35] font-bold text-[#222222]">
              <p>{settings.birAtpNo}</p>
              <p>{settings.birDateIssued}</p>
              <p>{settings.birApprovedSeries}</p>
            </div>
          )}
        </div>
      </div>
    );
  }
);
