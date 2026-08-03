const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { initDb, run, get, all } = require('./db');
const { runValidation } = require('./validation');
const { generateTtbPdf } = require('./pdf-service');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize DB
initDb().then(() => {
  console.log("Database initialized successfully.");
}).catch(err => {
  console.error("Database initialization failed:", err);
});

// Mock user/auth middleware
async function getActiveUserAndBrewery(req) {
  const userId = req.headers['x-user-id'] || 'user-mock-123';
  const user = await get("SELECT * FROM users WHERE id = ?", [userId]);
  if (!user) {
    throw new Error("User not found");
  }
  const brewery = await get("SELECT * FROM breweries WHERE user_id = ?", [userId]);
  return { user, brewery };
}

// User & Brewery Onboarding/Profile
app.get('/api/profile', async (req, res) => {
  try {
    const { user, brewery } = await getActiveUserAndBrewery(req);
    res.json({ user, brewery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/onboard', async (req, res) => {
  try {
    const {
      email, password, legal_name, dba, ttb_number, ein,
      physical_address, mailing_address, contact_name, contact_phone,
      reporting_frequency, annual_production_estimate, plan_type
    } = req.body;

    const userId = 'user-' + Math.random().toString(36).substr(2, 9);
    const breweryId = 'brewery-' + Math.random().toString(36).substr(2, 9);

    const trialEnd = new Date(Date.now() + 14*24*60*60*1000).toISOString();

    // Insert user
    await run(`
      INSERT INTO users (id, email, password_hash, stripe_customer_id, plan_type, subscription_status, trial_end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [userId, email, 'hashedpassword', 'cus_' + Math.random().toString(36).substr(2, 9), plan_type || 'free', 'trial', trialEnd]);

    // Insert brewery
    await run(`
      INSERT INTO breweries (id, user_id, legal_name, dba, ttb_number, ein, physical_address, mailing_address, contact_name, contact_phone, reporting_frequency, annual_production_estimate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      breweryId, userId, legal_name, dba, ttb_number, ein,
      physical_address, mailing_address, contact_name, contact_phone,
      reporting_frequency || 'monthly', annual_production_estimate || 0
    ]);

    res.json({ success: true, userId, breweryId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/profile', async (req, res) => {
  try {
    const { user, brewery } = await getActiveUserAndBrewery(req);
    const {
      legal_name, dba, ttb_number, ein, physical_address, mailing_address,
      contact_name, contact_phone, reporting_frequency, annual_production_estimate
    } = req.body;

    await run(`
      UPDATE breweries SET
        legal_name = ?, dba = ?, ttb_number = ?, ein = ?,
        physical_address = ?, mailing_address = ?, contact_name = ?, contact_phone = ?,
        reporting_frequency = ?, annual_production_estimate = ?
      WHERE id = ?
    `, [
      legal_name, dba, ttb_number, ein, physical_address, mailing_address,
      contact_name, contact_phone, reporting_frequency, annual_production_estimate,
      brewery.id
    ]);

    const updated = await get("SELECT * FROM breweries WHERE id = ?", [brewery.id]);
    res.json({ success: true, brewery: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Subscription status / Stripe mockup
app.post('/api/subscription/update', async (req, res) => {
  try {
    const { user } = await getActiveUserAndBrewery(req);
    const { plan_type, subscription_status } = req.body;

    await run(`
      UPDATE users SET plan_type = ?, subscription_status = ? WHERE id = ?
    `, [plan_type, subscription_status, user.id]);

    const updated = await get("SELECT * FROM users WHERE id = ?", [user.id]);
    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Batches API
app.get('/api/batches', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    if (!brewery) return res.json([]);
    const batches = await all("SELECT * FROM batches WHERE brewery_id = ? ORDER BY production_date DESC", [brewery.id]);
    res.json(batches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/batches', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const {
      beer_name, production_date, barrels_produced, barrels_in_tanks,
      barrels_lost, malt_used_lbs, hops_used_lbs, other_ingredients_lbs,
      barrels_taxable, notes
    } = req.body;

    const id = 'batch-' + Math.random().toString(36).substr(2, 9);

    // Auto calculate: packaged = produced - in_tanks - lost
    const prod = parseFloat(barrels_produced || 0);
    const tanks = parseFloat(barrels_in_tanks || 0);
    const lost = parseFloat(barrels_lost || 0);
    const barrels_packaged = prod - tanks - lost;

    await run(`
      INSERT INTO batches (
        id, brewery_id, beer_name, production_date, barrels_produced,
        barrels_in_tanks, barrels_lost, barrels_packaged, barrels_taxable,
        malt_used_lbs, hops_used_lbs, other_ingredients_lbs, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, brewery.id, beer_name, production_date, prod,
      tanks, lost, barrels_packaged, parseFloat(barrels_taxable || 0),
      parseFloat(malt_used_lbs || 0), parseFloat(hops_used_lbs || 0),
      parseFloat(other_ingredients_lbs || 0), notes
    ]);

    const inserted = await get("SELECT * FROM batches WHERE id = ?", [id]);
    res.json(inserted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/batches/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      beer_name, production_date, barrels_produced, barrels_in_tanks,
      barrels_lost, malt_used_lbs, hops_used_lbs, other_ingredients_lbs,
      barrels_taxable, notes
    } = req.body;

    const prod = parseFloat(barrels_produced || 0);
    const tanks = parseFloat(barrels_in_tanks || 0);
    const lost = parseFloat(barrels_lost || 0);
    const barrels_packaged = prod - tanks - lost;

    await run(`
      UPDATE batches SET
        beer_name = ?, production_date = ?, barrels_produced = ?,
        barrels_in_tanks = ?, barrels_lost = ?, barrels_packaged = ?,
        barrels_taxable = ?, malt_used_lbs = ?, hops_used_lbs = ?,
        other_ingredients_lbs = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      beer_name, production_date, prod, tanks, lost, barrels_packaged,
      parseFloat(barrels_taxable || 0), parseFloat(malt_used_lbs || 0),
      parseFloat(hops_used_lbs || 0), parseFloat(other_ingredients_lbs || 0),
      notes, id
    ]);

    const updated = await get("SELECT * FROM batches WHERE id = ?", [id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/batches/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await run("DELETE FROM batches WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Import batches in bulk (CSV mapping confirmation)
app.post('/api/batches/bulk', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const { batches } = req.body; // Array of mapped batch records

    if (!Array.isArray(batches)) {
      return res.status(400).json({ error: "Batches should be an array" });
    }

    for (const b of batches) {
      const id = 'batch-' + Math.random().toString(36).substr(2, 9);
      const prod = parseFloat(b.barrels_produced || 0);
      const tanks = parseFloat(b.barrels_in_tanks || 0);
      const lost = parseFloat(b.barrels_lost || 0);
      const barrels_packaged = prod - tanks - lost;

      await run(`
        INSERT INTO batches (
          id, brewery_id, beer_name, production_date, barrels_produced,
          barrels_in_tanks, barrels_lost, barrels_packaged, barrels_taxable,
          malt_used_lbs, hops_used_lbs, other_ingredients_lbs, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id, brewery.id, b.beer_name, b.production_date, prod,
        tanks, lost, barrels_packaged, parseFloat(b.barrels_taxable || 0),
        parseFloat(b.malt_used_lbs || 0), parseFloat(b.hops_used_lbs || 0),
        parseFloat(b.other_ingredients_lbs || 0), b.notes || ''
      ]);
    }

    res.json({ success: true, count: batches.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validation Engine endpoint
app.post('/api/validate', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const { startDate, endDate } = req.body; // Filter by reporting period

    // Fetch batches in active period
    const batches = await all(`
      SELECT * FROM batches
      WHERE brewery_id = ?
        AND production_date >= ?
        AND production_date <= ?
    `, [brewery.id, startDate, endDate]);

    // Check outside reporting period batches to flag them if imported
    const allBatches = await all("SELECT * FROM batches WHERE brewery_id = ?", [brewery.id]);
    const outsidePeriodBatches = allBatches.filter(b => b.production_date < startDate || b.production_date > endDate);

    // Run custom rules
    const issues = runValidation(batches, brewery, []); // empty prev for simplicity or query if needed

    // Flag dates outside reporting period for imported batches
    outsidePeriodBatches.forEach(b => {
      issues.push({
        rule: 'outside_period',
        trigger: 'Batch import',
        severity: 'error',
        message: `Batch '${b.beer_name || 'Unnamed'}' date (${b.production_date}) is outside the current reporting period.`,
        batchId: b.id
      });
    });

    res.json({
      batchesInPeriod: batches,
      issues
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PDF Generation
app.get('/api/reports/generate', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const { startDate, endDate, formType } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "startDate and endDate queries are required" });
    }

    const batches = await all(`
      SELECT * FROM batches
      WHERE brewery_id = ?
        AND production_date >= ?
        AND production_date <= ?
    `, [brewery.id, startDate, endDate]);

    const reportInfo = {
      reportingPeriodStart: startDate,
      reportingPeriodEnd: endDate,
      formType: formType || '5130.9'
    };

    const pdfBuffer = await generateTtbPdf(reportInfo, brewery, batches);

    // Save report metadata into SQLite
    const reportId = 'report-' + Math.random().toString(36).substr(2, 9);
    await run(`
      INSERT INTO reports (id, brewery_id, reporting_period_start, reporting_period_end, form_type, validation_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [reportId, brewery.id, startDate, endDate, formType || '5130.9', 'generated']);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="TTB_Form_${formType || '5130.9'}_${startDate}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List historical reports
app.get('/api/reports', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const reports = await all("SELECT * FROM reports WHERE brewery_id = ? ORDER BY generated_at DESC", [brewery.id]);
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await run("DELETE FROM reports WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// QuickBooks simulated endpoints
app.get('/api/quickbooks/sales', (req, res) => {
  // Simulate pulling sales/production items
  const mockSales = [
    { id: 'qb-1', name: 'West Coast IPA - Batch #52', date: '2026-06-15', qty: 45, type: 'Production' },
    { id: 'qb-2', name: 'Hazy Pale Ale - Batch #53', date: '2026-06-18', qty: 30, type: 'Production' },
    { id: 'qb-3', name: 'Chocolate Stout - Batch #54', date: '2026-06-20', qty: 60, type: 'Production' },
    { id: 'qb-4', name: 'Pilsner - Batch #55', date: '2026-06-25', qty: 40, type: 'Production' }
  ];
  res.json(mockSales);
});

// Raw data backup download
app.get('/api/backup/csv', async (req, res) => {
  try {
    const { brewery } = await getActiveUserAndBrewery(req);
    const batches = await all("SELECT * FROM batches WHERE brewery_id = ? ORDER BY production_date DESC", [brewery.id]);

    // Simple CSV conversion
    const headers = 'beer_name,production_date,barrels_produced,barrels_in_tanks,barrels_lost,barrels_packaged,barrels_taxable,malt_used_lbs,hops_used_lbs,other_ingredients_lbs,notes\n';
    const rows = batches.map(b => {
      return `"${b.beer_name || ''}","${b.production_date || ''}",${b.barrels_produced},${b.barrels_in_tanks},${b.barrels_lost},${b.barrels_packaged},${b.barrels_taxable},${b.malt_used_lbs},${b.hops_used_lbs},${b.other_ingredients_lbs},"${b.notes || ''}"`;
    }).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="BrewFile_backup_${brewery.legal_name.replace(/\s+/g, '_')}.csv"`);
    res.send(headers + rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

module.exports = app;
