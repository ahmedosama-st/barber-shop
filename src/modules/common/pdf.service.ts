import { Injectable } from '@nestjs/common';
import { readFile } from 'fs/promises';
import path from 'path';
import Handlebars from 'handlebars';
import puppeteer from 'puppeteer';
import { PassThrough } from 'stream';
import { InvoiceBreakdownResponse } from '@modules/analytics/responses/invoice-breakdown.response';

@Injectable()
export class PdfService {
  templatePath = path.join(
    process.cwd(),
    'src',
    'templates',
    'invoice-template.html',
  );

  async exportInvoiceBreakdownToPdf(
    data: InvoiceBreakdownResponse,
  ): Promise<PassThrough> {
    const htmlTemplate = await readFile(this.templatePath, 'utf-8');
    const compile = Handlebars.compile(htmlTemplate);

    // Generate invoice sections as HTML
    const invoiceSectionsHtml = Object.entries(data.invoices)
      .flatMap(([date, invoices]) => {
        const chunks = [];
        for (let i = 0; i < invoices.length; i += 2) {
          const group = invoices
            .slice(i, i + 2)
            .map(
              (inv) => `
          <div class="invoice-section">
            <h3 class="invoice-title">Invoices for ${date}</h3>
            <table>
              <tr><th>Invoice ID</th><td>${inv.invoiceId}</td></tr>
              <tr><th>Invoice Total</th><td>${inv.invoiceTotal.toFixed(2)}</td></tr>
              <tr><th>Our Commission</th><td>${inv.ourCommission.toFixed(2)}</td></tr>
              <tr><th>VAT on Our Commission</th><td>${inv.vatOnOurCommission.toFixed(2)}</td></tr>
              <tr><th>VAT on Merchant</th><td>${inv.vatOnMerchant.toFixed(2)}</td></tr>
              <tr><th>MyFatoorah Fee</th><td>${inv.myFatoorahFee.toFixed(2)}</td></tr>
              <tr><th>Transfer Fee</th><td>${inv.transferFee.toFixed(2)}</td></tr>
              <tr><th>Net Merchant Amount</th><td>${inv.netMerchantAmount.toFixed(2)}</td></tr>
              <tr><th>Invoice From</th><td>${inv.timePeriod.from}</td></tr>
              <tr><th>Invoice To</th><td>${inv.timePeriod.to}</td></tr>
            </table>
          </div>
        `,
            )
            .join('\n');

          chunks.push(`<div class="invoice-group">${group}</div>`);
        }
        return chunks;
      })
      .join('\n');

    // Fill template
    const finalHtml = compile({
      invoiceSections: invoiceSectionsHtml,
      branchTotalIncome: data.branchTotalIncome.toFixed(2),
      // totalVAT: data.totalVAT.toFixed(2),
      branchTotalVAT: data.branchTotalVAT.toFixed(2),
      branchTotalEarnings: data.branchTotalEarnings.toFixed(2),
      ourTotalShare: data.ourTotalShare.toFixed(2),
      totalPaymentGatewayFees: data.totalPaymentGatewayFees.toFixed(2),
      dueDate: data.timePeriod.to,
      shopName: data.shopName || 'Unknown Shop',
      dateIssued: data.dateIssued,
      invoiceNumber: data.invoiceNumber,
    });

    // Render PDF using Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setContent(finalHtml, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '1in', bottom: '1in', left: '1in', right: '1in' },
    });

    await browser.close();

    const stream = new PassThrough();
    stream.end(pdfBuffer);
    return stream;
  }
}
