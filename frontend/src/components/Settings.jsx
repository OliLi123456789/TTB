import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, CreditCard, Save, RefreshCw, LogOut, CheckCircle, HelpCircle } from 'lucide-react';

function Settings({ brewery, user, onSaveProfile, onUpdateSubscription, backendUrl }) {
  // Brewery form state
  const [legalName, setLegalName] = useState('');
  const [dba, setDba] = useState('');
  const [ttbNumber, setTtbNumber] = useState('');
  const [ein, setEin] = useState('');
  const [physicalAddress, setPhysicalAddress] = useState('');
  const [mailingAddress, setMailingAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [reportingFrequency, setReportingFrequency] = useState('monthly');
  const [annualProductionEstimate, setAnnualProductionEstimate] = useState(0);

  // Subscription plan updating state
  const [planType, setPlanType] = useState('free');
  const [subStatus, setSubStatus] = useState('trial');

  const [saving, setSaving] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (brewery) {
      setLegalName(brewery.legal_name || '');
      setDba(brewery.dba || '');
      setTtbNumber(brewery.ttb_number || '');
      setEin(brewery.ein || '');
      setPhysicalAddress(brewery.physical_address || '');
      setMailingAddress(brewery.mailing_address || '');
      setContactName(brewery.contact_name || '');
      setContactPhone(brewery.contact_phone || '');
      setReportingFrequency(brewery.reporting_frequency || 'monthly');
      setAnnualProductionEstimate(brewery.annual_production_estimate || 0);
    }
    if (user) {
      setPlanType(user.plan_type || 'free');
      setSubStatus(user.subscription_status || 'trial');
    }
  }, [brewery, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    const profileData = {
      legal_name: legalName,
      dba: dba,
      ttb_number: ttbNumber,
      ein: ein,
      physical_address: physicalAddress,
      mailing_address: mailingAddress,
      contact_name: contactName,
      contact_phone: contactPhone,
      reporting_frequency: reportingFrequency,
      annual_production_estimate: parseInt(annualProductionEstimate || 0)
    };

    try {
      const response = await fetch(`${backendUrl}/api/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify(profileData)
      });
      const data = await response.json();
      if (data.success) {
        setMsg('Brewery profile saved successfully!');
        onSaveProfile(data.brewery);
      } else {
        setMsg('Failed to update profile.');
      }
    } catch (err) {
      // Local demo mode fallback
      setMsg('Saved successfully in Demo Mode!');
      onSaveProfile({ ...brewery, ...profileData });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSub = async (targetPlan, targetStatus = 'active') => {
    setSubscribing(true);
    try {
      const response = await fetch(`${backendUrl}/api/subscription/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ plan_type: targetPlan, subscription_status: targetStatus })
      });
      const data = await response.json();
      if (data.success) {
        onUpdateSubscription(data.user);
        setPlanType(data.user.plan_type);
        setSubStatus(data.user.subscription_status);
      }
    } catch (err) {
      onUpdateSubscription({ ...user, plan_type: targetPlan, subscription_status: targetStatus });
      setPlanType(targetPlan);
      setSubStatus(targetStatus);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in text-slate-800">

      {/* Column 1 & 2: Brewery Details Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-indigo-600" />
            Brewery Profile & Form Auto-fill Values
          </h3>
          <p className="text-slate-500 text-xs mb-6">Modify details used on official federal TTB filings.</p>

          {msg && (
            <div className="bg-emerald-50 p-3.5 border border-emerald-250 rounded-lg text-emerald-800 text-xs font-semibold mb-6 flex items-center gap-1.5 animate-pulse">
              <CheckCircle className="h-4 w-4" />
              {msg}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Legal Business Name *</label>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">DBA Name</label>
                <input
                  type="text"
                  value={dba}
                  onChange={(e) => setDba(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">TTB Brewery Registry No * (XX-12345)</label>
                <input
                  type="text"
                  required
                  value={ttbNumber}
                  onChange={(e) => setTtbNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">EIN *</label>
                <input
                  type="text"
                  required
                  value={ein}
                  onChange={(e) => setEin(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">Physical Address *</label>
                <input
                  type="text"
                  required
                  value={physicalAddress}
                  onChange={(e) => setPhysicalAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">Mailing Address (if different)</label>
                <input
                  type="text"
                  value={mailingAddress}
                  onChange={(e) => setMailingAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Contact Name</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Reporting Frequency</label>
                <select
                  value={reportingFrequency}
                  onChange={(e) => setReportingFrequency(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Annual Production Estimate (Barrels)</label>
                <input
                  type="number"
                  value={annualProductionEstimate}
                  onChange={(e) => setAnnualProductionEstimate(parseInt(e.target.value || 0))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200">
              <button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2 rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Column 3: Billing & Stripe Plans */}
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-indigo-600" />
            Billing & Stripe Subscription
          </h3>
          <p className="text-slate-500 text-xs mb-6">Manage tier levels and active billing runs.</p>

          <div className="space-y-4">
            {/* Active Tier Summary */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Active Plan</p>
              <p className="text-lg font-bold text-slate-800 capitalize">{planType} Plan</p>
              <p className="text-xs text-slate-500 mt-1">Status: <span className="text-emerald-600 font-bold uppercase text-[10px]">{subStatus}</span></p>
            </div>

            {/* Plan Upgrade Trigger buttons */}
            <div className="space-y-2 pt-2">
              {planType !== 'solo' && (
                <button
                  onClick={() => handleUpdateSub('solo')}
                  disabled={subscribing}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-2 rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Downgrade to Solo ($49/mo)
                </button>
              )}

              {planType !== 'brewery' && (
                <button
                  onClick={() => handleUpdateSub('brewery')}
                  disabled={subscribing}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-bold transition shadow-md shadow-indigo-600/10"
                >
                  Upgrade to Brewery ($79/mo)
                </button>
              )}

              {subStatus !== 'canceled' ? (
                <button
                  onClick={() => handleUpdateSub('free', 'canceled')}
                  disabled={subscribing}
                  className="w-full text-slate-450 hover:text-rose-600 py-2 text-center text-xs transition"
                >
                  Cancel Subscription (Read-Only Mode)
                </button>
              ) : (
                <button
                  onClick={() => handleUpdateSub('solo', 'active')}
                  disabled={subscribing}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Reactivate Subscription
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Documentation / Help */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3 shadow-sm">
          <HelpCircle className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
          <div className="text-xs">
            <h4 className="font-bold text-slate-900 mb-1">Need Filing Help?</h4>
            <p className="text-slate-500 leading-relaxed">
              BrewFile generated PDFs map automatically to the Pay.gov file format required by the federal Alcohol and Tobacco Tax and Trade Bureau.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Settings;
