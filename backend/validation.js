const path = require('path');
const fs = require('fs');

/**
 * Runs validation against a set of batches, current brewery profile, and optionally previous periods.
 * @param {Array} batches - List of batches in the current period.
 * @param {Object} brewery - Brewery profile object.
 * @param {Array} prevPeriodBatches - List of batches in the previous period.
 * @returns {Array} - List of warning and error objects.
 */
function runValidation(batches, brewery, prevPeriodBatches = []) {
  const issues = [];

  // Helper to add issue
  function addIssue(rule, trigger, severity, message, batchId = null) {
    issues.push({
      rule,
      trigger,
      severity, // 'error', 'warning', 'info'
      message,
      batchId
    });
  }

  // Ensure brewery profile exists
  if (!brewery) {
    addIssue('missing_brewery', 'Brewery setup', 'error', 'No brewery profile found. Please complete brewery setup.');
    return issues;
  }

  // Rule: Missing EIN or TTB number
  const missingEIN = !brewery.ein || brewery.ein.trim() === '';
  const missingTTB = !brewery.ttb_number || brewery.ttb_number.trim() === '';
  if (missingEIN || missingTTB) {
    addIssue('missing_profile_fields', 'Brewery setup', 'error', 'Missing TTB number or EIN. Please update brewery profile.');
  }

  // Rule: TTB number format
  if (brewery.ttb_number) {
    const ttbRegex = /^[A-Z]{2}-\d{5}$/;
    if (!ttbRegex.test(brewery.ttb_number.trim())) {
      addIssue('ttb_format', 'Brewery setup', 'warning', "TTB number format should be 'XX-12345'.");
    }
  }

  // If there are no batches, we can still perform annual estimation and end variance checks if applicable,
  // but most batch checks are skipped. Let's run individual batch checks first.
  let totalProducedCurrent = 0;
  let totalPackagedCurrent = 0;
  let totalTaxableCurrent = 0;

  const batchNamesSeen = new Set();
  const duplicateBatchNames = new Set();

  batches.forEach(batch => {
    const name = batch.beer_name || 'Unnamed Batch';

    // Track totals
    const produced = parseFloat(batch.barrels_produced || 0);
    const packaged = parseFloat(batch.barrels_packaged || 0);
    const lost = parseFloat(batch.barrels_lost || 0);
    const inTanks = parseFloat(batch.barrels_in_tanks || 0);
    const taxable = parseFloat(batch.barrels_taxable || 0);

    totalProducedCurrent += produced;
    totalPackagedCurrent += packaged;
    totalTaxableCurrent += taxable;

    // Rule: Total produced >= total packaged + in-tanks + lost
    if (produced < (packaged + inTanks + lost)) {
      addIssue(
        'production_balance',
        'Any batch',
        'error',
        `Batch '${name}' has packaged + in-tanks + lost exceeding produced. Please adjust.`,
        batch.id
      );
    }

    // Rule: Malt usage > 0
    const malt = parseFloat(batch.malt_used_lbs || 0);
    if (malt <= 0) {
      addIssue(
        'missing_malt',
        'Batch created',
        'warning',
        `No malt logged for batch '${name}'. Ensure this is correct.`,
        batch.id
      );
    }

    // Rule: Hops usage > 0
    const hops = parseFloat(batch.hops_used_lbs || 0);
    if (hops <= 0) {
      addIssue(
        'missing_hops',
        'Batch created',
        'warning',
        `No hops logged for batch '${name}'.`,
        batch.id
      );
    }

    // Rule: Barrels produced > 0
    if (produced <= 0) {
      addIssue(
        'zero_production',
        'Batch import',
        'error',
        `Batch '${name}' has 0 barrels produced. Please delete or correct.`,
        batch.id
      );
    }

    // Rule: Ensure all numeric fields are positive
    const numericFields = [
      { name: 'barrels_produced', label: 'barrels produced' },
      { name: 'barrels_in_tanks', label: 'barrels in tanks' },
      { name: 'barrels_lost', label: 'barrels lost' },
      { name: 'barrels_packaged', label: 'barrels packaged' },
      { name: 'barrels_taxable', label: 'taxable barrels' },
      { name: 'malt_used_lbs', label: 'malt used' },
      { name: 'hops_used_lbs', label: 'hops used' },
      { name: 'other_ingredients_lbs', label: 'other ingredients' }
    ];

    numericFields.forEach(field => {
      const val = parseFloat(batch[field.name]);
      if (isNaN(val) || val < 0) {
        addIssue(
          'negative_values',
          'Batch import',
          'error',
          `Batch '${name}' has negative or invalid value for ${field.label}.`,
          batch.id
        );
      }
    });

    // Track duplicate names
    if (name && name.trim() !== '') {
      const trimmedName = name.trim();
      if (batchNamesSeen.has(trimmedName)) {
        duplicateBatchNames.add(trimmedName);
      } else {
        batchNamesSeen.add(trimmedName);
      }
    }
  });

  // Rule: Duplicate batch names warning
  batches.forEach(batch => {
    const name = batch.beer_name || 'Unnamed Batch';
    if (name && duplicateBatchNames.has(name.trim())) {
      addIssue(
        'duplicate_names',
        'Batch import',
        'warning',
        `Batch '${name}' appears multiple times. Are these different batches or duplicates?`,
        batch.id
      );
    }
  });

  // Rule: Taxable barrels > packaged (for entire period)
  // user message: "Taxable barrels exceed packaged barrels. Please check on-premises consumption."
  if (totalTaxableCurrent > totalPackagedCurrent) {
    addIssue(
      'taxable_exceeds_packaged',
      'Report generation',
      'error',
      'Taxable barrels exceed packaged barrels. Please check on-premises consumption.'
    );
  }

  // Rule: Annual production estimation
  // Based on current period data, project annual production
  // quarterly: count * 4, monthly: count * 12
  const multiplier = (brewery.reporting_frequency === 'quarterly') ? 4 : 12;
  const annualEstimate = totalProducedCurrent * multiplier;
  if (annualEstimate < 10000) {
    addIssue(
      'annual_production_estimation',
      'Brewery setup',
      'info',
      `Based on data, your annual production is ~${annualEstimate.toFixed(1)} bbls. This qualifies for form 5130.26.`
    );
  } else {
    addIssue(
      'annual_production_estimation',
      'Brewery setup',
      'info',
      `Based on data, your annual production is ~${annualEstimate.toFixed(1)} bbls. This requires form 5130.9.`
    );
  }

  // Rule: 30% variance from previous period
  // Compare to prior period's total packaged
  if (prevPeriodBatches && prevPeriodBatches.length > 0) {
    const totalPackagedPrev = prevPeriodBatches.reduce((sum, b) => sum + parseFloat(b.barrels_packaged || 0), 0);
    if (totalPackagedPrev > 0) {
      const diff = Math.abs(totalPackagedCurrent - totalPackagedPrev);
      const variancePct = (diff / totalPackagedPrev) * 100;
      if (variancePct > 30) {
        const periodType = brewery.reporting_frequency === 'quarterly' ? 'quarter' : 'month';
        addIssue(
          'period_variance',
          'Period end',
          'warning',
          `Your total packaged this ${periodType} is ${totalPackagedCurrent.toFixed(1)}, which is ${variancePct.toFixed(1)}% different from last ${periodType}. Is this expected?`
        );
      }
    }
  }

  return issues;
}

module.exports = {
  runValidation
};
