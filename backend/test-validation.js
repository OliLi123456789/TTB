const assert = require('assert');
const { runValidation } = require('./validation');

function runTests() {
  console.log("Running Validation Engine Unit Tests...");

  // Mock Brewery Profile
  const validBrewery = {
    ein: '12-3456789',
    ttb_number: 'CA-12345',
    reporting_frequency: 'quarterly',
    legal_name: 'Test Brewing Co'
  };

  // Test Case 1: All Valid Batches
  const validBatches = [
    {
      id: 'b1',
      beer_name: 'IPA',
      barrels_produced: 10.0,
      barrels_packaged: 8.0,
      barrels_in_tanks: 1.0,
      barrels_lost: 1.0,
      barrels_taxable: 8.0,
      malt_used_lbs: 100.0,
      hops_used_lbs: 5.0,
      other_ingredients_lbs: 0.0
    }
  ];

  let issues = runValidation(validBatches, validBrewery);
  // Should only have the 'info' level annual production estimation
  const infoIssuesCount = issues.filter(i => i.severity === 'info').length;
  const errorIssuesCount = issues.filter(i => i.severity === 'error').length;
  const warningIssuesCount = issues.filter(i => i.severity === 'warning').length;

  assert.strictEqual(errorIssuesCount, 0, "Should have 0 errors for valid batches");
  assert.strictEqual(warningIssuesCount, 0, "Should have 0 warnings for valid batches");
  console.log("✅ Case 1 Passed: Valid batches with correct balance.");

  // Test Case 2: Production balance mismatch error
  const invalidBalanceBatches = [
    {
      id: 'b2',
      beer_name: 'Sour Stout',
      barrels_produced: 10.0,
      barrels_packaged: 12.0, // Exceeds produced
      barrels_in_tanks: 0.0,
      barrels_lost: 0.0,
      barrels_taxable: 12.0,
      malt_used_lbs: 80.0,
      hops_used_lbs: 2.0,
      other_ingredients_lbs: 0.0
    }
  ];

  issues = runValidation(invalidBalanceBatches, validBrewery);
  const balanceError = issues.find(i => i.rule === 'production_balance');
  assert.ok(balanceError, "Should catch production balance imbalance error");
  assert.strictEqual(balanceError.severity, 'error');
  console.log("✅ Case 2 Passed: Successfully flagged production balance mismatch.");

  // Test Case 3: Missing ingredients warnings
  const missingIngredientsBatches = [
    {
      id: 'b3',
      beer_name: 'Gluten Free Lager',
      barrels_produced: 5.0,
      barrels_packaged: 5.0,
      barrels_in_tanks: 0.0,
      barrels_lost: 0.0,
      barrels_taxable: 5.0,
      malt_used_lbs: 0.0, // Warning!
      hops_used_lbs: 0.0, // Warning!
      other_ingredients_lbs: 20.0
    }
  ];

  issues = runValidation(missingIngredientsBatches, validBrewery);
  const maltWarning = issues.find(i => i.rule === 'missing_malt');
  const hopsWarning = issues.find(i => i.rule === 'missing_hops');
  assert.ok(maltWarning, "Should flag missing malt warning");
  assert.ok(hopsWarning, "Should flag missing hops warning");
  console.log("✅ Case 3 Passed: Flagged missing malt and hops warnings.");

  // Test Case 4: Duplicate batch name warning
  const duplicateBatches = [
    {
      id: 'b4a',
      beer_name: 'Pilsner',
      barrels_produced: 10.0,
      barrels_packaged: 10.0,
      malt_used_lbs: 50,
      hops_used_lbs: 2
    },
    {
      id: 'b4b',
      beer_name: 'Pilsner', // Duplicate name!
      barrels_produced: 10.0,
      barrels_packaged: 10.0,
      malt_used_lbs: 50,
      hops_used_lbs: 2
    }
  ];
  issues = runValidation(duplicateBatches, validBrewery);
  const duplicateWarning = issues.filter(i => i.rule === 'duplicate_names');
  assert.strictEqual(duplicateWarning.length, 2, "Both duplicate batches should trigger a warning");
  console.log("✅ Case 4 Passed: Detected duplicate batch names.");

  // Test Case 5: TTB format check
  const badTtbBrewery = { ...validBrewery, ttb_number: '12345678' };
  issues = runValidation(validBatches, badTtbBrewery);
  const ttbWarning = issues.find(i => i.rule === 'ttb_format');
  assert.ok(ttbWarning, "Should catch bad TTB number format");
  console.log("✅ Case 5 Passed: Flagged invalid TTB format.");

  console.log("\nAll unit tests passed successfully!\n");
}

runTests();
