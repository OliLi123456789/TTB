import React, { useState } from 'react';
import { Landmark, Briefcase, FileText, User, Lock, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

function Onboarding({ onComplete, backendUrl }) {
  const [step, setStep] = useState(1); // 1: Account, 2: Brewery Info, 3: Stripe Subscription
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    legal_name: '',
    dba: '',
    ttb_number: '',
    ein: '',
    physical_address: '',
    mailing_address: '',
    contact_name: '',
    contact_phone: '',
    reporting_frequency: 'monthly',
    annual_production_estimate: 2500,
    plan_type: 'solo' // default plan selected
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.email || !formData.password) {
        setError('Please enter both email and password.');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!formData.legal_name || !formData.ttb_number || !formData.ein || !formData.physical_address) {
        setError('Missing critical brewery fields (Legal Name, TTB Number, EIN, Physical Address).');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const handleSelectPlan = (plan) => {
    handleInputChange('plan_type', plan);
  };

  const handleCompleteSubscription = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${backendUrl}/api/onboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        onComplete({ userId: data.userId, breweryId: data.breweryId, planType: formData.plan_type });
      } else {
        setError(data.error || 'Onboarding failed.');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to backend server. Proceeding in Offline Demo Mode.');
      onComplete({ userId: 'demo-user', breweryId: 'demo-brewery', planType: formData.plan_type, demoData: formData });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center py-12 px-6">
      <div className="max-w-xl w-full mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="flex items-center space-x-2 justify-center mb-8">
          <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center font-bold text-white text-lg">B</div>
          <span className="font-bold text-xl text-slate-900">BrewFile Setup Wizard</span>
        </div>

        {/* Progress Tracker */}
        <div className="flex justify-between mb-8 text-xs text-slate-400">
          <span className={`pb-2 border-b-2 ${step >= 1 ? 'text-indigo-600 border-indigo-600 font-bold' : 'border-transparent'}`}>1. Create Account</span>
          <span className={`pb-2 border-b-2 ${step >= 2 ? 'text-indigo-600 border-indigo-600 font-bold' : 'border-transparent'}`}>2. Brewery Profile</span>
          <span className={`pb-2 border-b-2 ${step >= 3 ? 'text-indigo-600 border-indigo-600 font-bold' : 'border-transparent'}`}>3. Stripe Payment</span>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg text-sm mb-6">
            {error}
          </div>
        )}

        {/* STEP 1: Account Creation */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-2 text-slate-900">Start your 14-day free trial</h2>
            <p className="text-slate-500 mb-6 text-sm">Create your admin account. No commitments, cancel anytime.</p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><User className="h-4 w-4" /></span>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="you@brewery.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-2">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Lock className="h-4 w-4" /></span>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleNextStep}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
            >
              Next: Brewery Profile
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Brewery Info */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-2 text-slate-900">Brewery Details</h2>
            <p className="text-slate-500 mb-6 text-sm">This information is used to auto-populate your official TTB forms.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">Legal Business Name *</label>
                <input
                  type="text"
                  value={formData.legal_name}
                  onChange={(e) => handleInputChange('legal_name', e.target.value)}
                  placeholder="Golden Valley Brewing LLC"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">DBA (if applicable)</label>
                <input
                  type="text"
                  value={formData.dba}
                  onChange={(e) => handleInputChange('dba', e.target.value)}
                  placeholder="GV Beer Co"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">TTB Brewery Number * (XX-12345)</label>
                <input
                  type="text"
                  value={formData.ttb_number}
                  onChange={(e) => handleInputChange('ttb_number', e.target.value)}
                  placeholder="CA-12345"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">EIN * (Tax ID)</label>
                <input
                  type="text"
                  value={formData.ein}
                  onChange={(e) => handleInputChange('ein', e.target.value)}
                  placeholder="12-3456789"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-700 text-xs font-semibold mb-1">Physical Address *</label>
                <input
                  type="text"
                  value={formData.physical_address}
                  onChange={(e) => handleInputChange('physical_address', e.target.value)}
                  placeholder="123 Brewery Lane, Santa Rosa, CA 95401"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-700 text-xs font-semibold mb-1">Mailing Address (if different)</label>
                <input
                  type="text"
                  value={formData.mailing_address}
                  onChange={(e) => handleInputChange('mailing_address', e.target.value)}
                  placeholder="Same as physical address"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">Contact Name</label>
                <input
                  type="text"
                  value={formData.contact_name}
                  onChange={(e) => handleInputChange('contact_name', e.target.value)}
                  placeholder="John Brewer"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={formData.contact_phone}
                  onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                  placeholder="555-0192"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">Reporting Frequency</label>
                <select
                  value={formData.reporting_frequency}
                  onChange={(e) => handleInputChange('reporting_frequency', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 text-xs font-semibold mb-1">Annual Production Est. (Barrels)</label>
                <input
                  type="number"
                  value={formData.annual_production_estimate}
                  onChange={(e) => handleInputChange('annual_production_estimate', parseInt(e.target.value || 0))}
                  placeholder="1500"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2.5 rounded-lg transition"
              >
                Back
              </button>
              <button
                onClick={handleNextStep}
                className="w-2/3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
              >
                Next: Select Plan
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Stripe Checkout Simulator */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold mb-2 text-slate-900">Select Subscription Plan</h2>
            <p className="text-slate-500 mb-6 text-sm">All plans include a 14-day free trial. You will not be billed today.</p>

            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {/* SOLO PLAN */}
              <div
                onClick={() => handleSelectPlan('solo')}
                className={`p-5 rounded-xl border cursor-pointer transition flex flex-col justify-between ${formData.plan_type === 'solo' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg text-slate-800">Solo Plan</span>
                    {formData.plan_type === 'solo' && <CheckCircle2 className="h-5 w-5 text-indigo-600" />}
                  </div>
                  <p className="text-2xl font-black text-slate-900">$49<span className="text-sm font-normal text-slate-500">/mo</span></p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Perfect for smaller breweries. Includes manual batch entry, CSV parsing, compliance reporting, and email deadline alerts.
                  </p>
                </div>
              </div>

              {/* BREWERY PLAN */}
              <div
                onClick={() => handleSelectPlan('brewery')}
                className={`p-5 rounded-xl border cursor-pointer transition flex flex-col justify-between ${formData.plan_type === 'brewery' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg text-slate-800">Brewery Plan</span>
                    {formData.plan_type === 'brewery' && <CheckCircle2 className="h-5 w-5 text-indigo-600" />}
                  </div>
                  <p className="text-2xl font-black text-slate-900">$79<span className="text-sm font-normal text-slate-500">/mo</span></p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Includes all Solo features plus multi-brewery management and direct QuickBooks Online automated sync integrations.
                  </p>
                </div>
              </div>
            </div>

            {/* Simulated Payment Card fields */}
            <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-200">
              <span className="text-xs text-indigo-600 font-bold tracking-wider block mb-3">SECURE STRIPE CHECKOUT</span>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Card Number (e.g. 4242 •••• •••• 4242)"
                  className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none"
                  disabled
                  value="4242 4242 4242 4242"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="MM / YY"
                    className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none"
                    disabled
                    value="12 / 28"
                  />
                  <input
                    type="text"
                    placeholder="CVC"
                    className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs focus:outline-none"
                    disabled
                    value="123"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(2)}
                className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-2.5 rounded-lg transition"
              >
                Back
              </button>
              <button
                onClick={handleCompleteSubscription}
                disabled={loading}
                className="w-2/3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Starting Trial...' : 'Start 14-Day Free Trial'}
                <ShieldCheck className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Onboarding;
