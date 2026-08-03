const fs = require('fs');
const path = require('path');
const { generateTtbPdf } = require('./pdf-service');

async function testPdf() {
  console.log("Testing PDF Generation...");

  const brewery = {
    legal_name: 'Test Brewing Corporation',
    dba: 'TBC Beers',
    ttb_number: 'CA-12345',
    ein: '12-3456789',
    physical_address: '100 Yeast Way, Fermentation City, CA 90001',
    mailing_address: '100 Yeast Way, Fermentation City, CA 90001',
    contact_name: 'Jane Brewer',
    contact_phone: '555-9876',
    reporting_frequency: 'monthly',
    annual_production_estimate: 5000
  };

  const batches = [
    {
      beer_name: 'Cascade Pale Ale',
      production_date: '2026-06-05',
      barrels_produced: 40.0,
      barrels_packaged: 35.0,
      barrels_in_tanks: 4.0,
      barrels_lost: 1.0,
      barrels_taxable: 32.0,
      malt_used_lbs: 600.0,
      hops_used_lbs: 20.0,
      other_ingredients_lbs: 0.0
    },
    {
      beer_name: 'Noble Pilsner',
      production_date: '2026-06-12',
      barrels_produced: 50.0,
      barrels_packaged: 45.0,
      barrels_in_tanks: 3.0,
      barrels_lost: 2.0,
      barrels_taxable: 45.0,
      malt_used_lbs: 750.0,
      hops_used_lbs: 15.0,
      other_ingredients_lbs: 0.0
    }
  ];

  const reportInfo = {
    reportingPeriodStart: '2026-06-01',
    reportingPeriodEnd: '2026-06-30',
    formType: '5130.26'
  };

  try {
    const pdfBuffer = await generateTtbPdf(reportInfo, brewery, batches);
    const outputPath = path.join(__dirname, 'test-output.pdf');
    fs.writeFileSync(outputPath, pdfBuffer);
    console.log(`✅ PDF successfully generated at: ${outputPath}`);
    console.log(`PDF Size: ${pdfBuffer.length} bytes`);
  } catch (err) {
    console.error("❌ PDF generation failed:", err);
    process.exit(1);
  }
}

testPdf();
