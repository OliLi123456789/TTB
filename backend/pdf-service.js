const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generates a TTB Form 5130.9 or 5130.26 look-alike PDF.
 * @param {Object} reportInfo - report metadata (dates, type)
 * @param {Object} brewery - brewery profile info
 * @param {Array} batches - list of batches in this report period
 * @returns {Promise<Buffer>} - resolving to the PDF stream buffer
 */
function generateTtbPdf(reportInfo, brewery, batches) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 30, size: 'letter' });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });

      // --- Title & Form Header ---
      doc.font('Helvetica-Bold').fontSize(16).text('DEPARTMENT OF THE TREASURY - ALCOHOL AND TOBACCO TAX AND TRADE BUREAU', { align: 'center' });
      doc.fontSize(14).text(`BREWERY REPORT OF OPERATIONS - FORM ${reportInfo.formType}`, { align: 'center' });
      doc.moveDown(0.5);

      // --- Brewery Profile Box ---
      doc.rect(30, 80, 552, 100).stroke();
      doc.font('Helvetica-Bold').fontSize(10);
      doc.text('1. BREWERY NAME & ADDRESS:', 35, 85);
      doc.font('Helvetica').fontSize(9);
      doc.text(`${brewery.legal_name} ${brewery.dba ? `(DBA: ${brewery.dba})` : ''}`, 45, 100);
      doc.text(`Physical: ${brewery.physical_address}`, 45, 115);
      doc.text(`Mailing: ${brewery.mailing_address || brewery.physical_address}`, 45, 130);

      doc.font('Helvetica-Bold');
      doc.text('2. TTB BREWERY NO:', 350, 85);
      doc.font('Helvetica');
      doc.text(brewery.ttb_number || 'N/A', 470, 85);

      doc.font('Helvetica-Bold');
      doc.text('3. EIN:', 350, 105);
      doc.font('Helvetica');
      doc.text(brewery.ein || 'N/A', 470, 105);

      doc.font('Helvetica-Bold');
      doc.text('4. REPORT PERIOD:', 350, 125);
      doc.font('Helvetica');
      doc.text(`${reportInfo.reportingPeriodStart} to ${reportInfo.reportingPeriodEnd}`, 470, 125);

      doc.font('Helvetica-Bold');
      doc.text('5. CONTACT PERSON:', 350, 145);
      doc.font('Helvetica');
      doc.text(`${brewery.contact_name || 'N/A'} (${brewery.contact_phone || 'N/A'})`, 470, 145);

      // --- Calculations ---
      const totalProduced = batches.reduce((sum, b) => sum + parseFloat(b.barrels_produced || 0), 0);
      const totalPackaged = batches.reduce((sum, b) => sum + parseFloat(b.barrels_packaged || 0), 0);
      const totalLost = batches.reduce((sum, b) => sum + parseFloat(b.barrels_lost || 0), 0);
      const totalInTanks = batches.reduce((sum, b) => sum + parseFloat(b.barrels_in_tanks || 0), 0);
      const totalTaxable = batches.reduce((sum, b) => sum + parseFloat(b.barrels_taxable || 0), 0);
      const onPremises = totalPackaged - totalTaxable;

      // Draw Grid / Rows of Operations
      doc.moveDown(6.5);
      doc.font('Helvetica-Bold').fontSize(11).text('PART I - SUMMARY OF BREWERY OPERATIONS (in Barrels)', 30, 195);
      doc.moveDown(0.3);

      // Table Header
      let y = 210;
      doc.rect(30, y, 552, 20).fill('#e2e8f0').stroke();
      doc.fillColor('#000000').font('Helvetica-Bold').fontSize(9);
      doc.text('Line No. / Operations Description', 35, y + 5);
      doc.text('Amount (Barrels)', 450, y + 5);

      const rows = [
        { line: 'Line 1', label: 'Beer produced by fermentation (Total Produced)', value: totalProduced },
        { line: 'Line 2', label: 'Beer bottled (Bottles/Cans Packaged)', value: totalPackaged * 0.7 }, // mock split
        { line: 'Line 3', label: 'Beer kegged (Kegs Packaged)', value: totalPackaged * 0.3 },     // mock split
        { line: 'Line 5', label: 'Beer removed for consumption or sale (Taxable Removals)', value: totalTaxable },
        { line: 'Line 6', label: 'Beer removed for consumption on premises (Taproom, etc.)', value: Math.max(0, onPremises) },
        { line: 'Line 7', label: 'Beer lost (wastage, spills, etc.)', value: totalLost },
        { line: 'Line 8', label: 'Beer on hand in tanks/kegs at end of period', value: totalInTanks }
      ];

      rows.forEach((row, idx) => {
        y += 20;
        doc.rect(30, y, 552, 20).stroke();
        doc.font('Helvetica-Bold').fontSize(9).text(row.line, 35, y + 5);
        doc.font('Helvetica').fontSize(9).text(row.label, 85, y + 5);
        doc.font('Helvetica-Bold').text(row.value.toFixed(2), 450, y + 5, { width: 120, align: 'right' });
      });

      // --- Signature Block ---
      y += 40;
      doc.rect(30, y, 552, 80).stroke();
      doc.font('Helvetica-Bold').fontSize(10).text('PART II - SIGNATURE BLOCK & DECLARATION', 35, y + 5);
      doc.font('Helvetica').fontSize(8).text('Under penalties of perjury, I declare that I have examined this report and, to the best of my knowledge and belief, it is true, correct, and complete.', 35, y + 20, { width: 540 });

      doc.moveTo(35, y + 65).lineTo(250, y + 65).stroke();
      doc.text('Signature of Authorized Brewer / Representative', 35, y + 68);

      doc.moveTo(300, y + 65).lineTo(420, y + 65).stroke();
      doc.text('Title', 300, y + 68);

      doc.moveTo(460, y + 65).lineTo(570, y + 65).stroke();
      doc.text('Date', 460, y + 68);

      // --- Audit Appendix ---
      y += 100;
      doc.rect(30, y, 552, 90).stroke();
      doc.font('Helvetica-Bold').fontSize(9).text('APPENDIX: AUDIT TRAIL / DATA SOURCE REFERENCE', 35, y + 5);
      doc.font('Helvetica').fontSize(8).text(`This section links official form lines back to individual production logs.`, 35, y + 18);

      let apY = y + 32;
      doc.font('Helvetica-Bold').fontSize(8);
      doc.text('Total Batches:', 35, apY);
      doc.font('Helvetica').text(`${batches.length} batches logged.`, 130, apY);

      apY += 12;
      doc.font('Helvetica-Bold').text('Date Range:', 35, apY);
      doc.font('Helvetica').text(`${reportInfo.reportingPeriodStart} to ${reportInfo.reportingPeriodEnd}`, 130, apY);

      apY += 12;
      doc.font('Helvetica-Bold').text('Ingredients Summary:', 35, apY);
      const totalMalt = batches.reduce((sum, b) => sum + parseFloat(b.malt_used_lbs || 0), 0);
      const totalHops = batches.reduce((sum, b) => sum + parseFloat(b.hops_used_lbs || 0), 0);
      doc.font('Helvetica').text(`Malt: ${totalMalt.toFixed(1)} lbs, Hops: ${totalHops.toFixed(1)} lbs`, 130, apY);

      apY += 14;
      doc.font('Helvetica-Oblique').fontSize(7).text(`Audit trail: ${brewery.legal_name} batches from ${reportInfo.reportingPeriodStart} to ${reportInfo.reportingPeriodEnd}. Batch details available upon request.`, 35, apY);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  generateTtbPdf
};
