'use client';

import React, { useState, useEffect } from 'react';
import { Info, TrendingUp, Loader2 } from 'lucide-react';

const tabs = ['Open Deals', 'Running Deals', 'Returning Deals'];

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeal, setSelectedDeal] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('Open Deals');

  useEffect(() => {
    fetch('/api/dashboard/deals')
      .then(res => res.json())
      .then(data => {
        setDeals(data.deals || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Filter based on Tabs
  const getFilteredDeals = () => {
    if (activeTab === 'Open Deals') {
      // Show deals that are Open, regardless of investment, OR exclude invested?
      // Usually Open Deals are for new investments.
      // Let's show all Open deals here for discovery.
      return deals.filter(d => d.status === 'Open');
    }
    if (activeTab === 'Running Deals') {
      // User definition: Invested in AND not fully funded (implied by not being Closed/Returning usually, but let's check current funding)
      // And usually these are still "Active" deals.
      return deals.filter(d => d.userInvestedAmount > 0 && d.status !== 'Returning' && d.status !== 'Closed');
    }
    if (activeTab === 'Returning Deals') return deals.filter(d => d.status === 'Returning');
    return deals;
  };

  const displayDeals = getFilteredDeals();

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Investment Opportunities</h1>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-1 mb-8 border-b border-[#334155] hide-scrollbar">
        <div className="flex gap-6 min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab
                ? 'text-white border-b-2 border-[#ef4444]'
                : 'text-[#9ca3af] hover:text-white'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayDeals.length > 0 ? (
          displayDeals.map((deal) => (
            <DealCard key={deal.id} deal={deal} onInvest={setSelectedDeal} />
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-[#9ca3af]">
            <p>No investment opportunities found in this category.</p>
          </div>
        )}
      </div>

      {selectedDeal && (
        <InvestmentModal
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
          onSuccess={() => {
            setSelectedDeal(null);
            // Refresh deals to show updated progress/investment
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}

function InvestmentModal({ deal, onClose, onSuccess }: { deal: any, onClose: () => void, onSuccess: () => void }) {
  const [amount, setAmount] = useState<number>(deal.minimum);
  const [paymentType, setPaymentType] = useState<'FULL' | 'INSTALLMENT'>('FULL');
  const [commitment, setCommitment] = useState<number>(500);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch wallet balance
    fetch('/api/wallet')
      .then(res => res.json())
      .then(data => setBalance(data.available_capital))
      .catch(err => console.error('Failed to fetch balance', err));
  }, []);

  const handleInvest = async () => {
    setError('');
    setLoading(true);

    try {
      if (paymentType === 'INSTALLMENT') {
        if (commitment < 500) throw new Error('Minimum commitment is $500');
        if (commitment >= amount) throw new Error('Commitment must be less than total investment');
        if (balance !== null && commitment > balance) throw new Error('Insufficient wallet balance for commitment.');
      } else {
        if (balance !== null && amount > balance) throw new Error('Insufficient wallet balance.');
      }
      
      if (amount < (deal.minimum ?? 0)) {
        throw new Error(`Minimum investment is $${(deal.minimum ?? 0).toLocaleString()}`);
      }

      const payload = {
        dealId: deal.id,
        amount,
        paymentType,
        commitmentAmount: paymentType === 'INSTALLMENT' ? commitment : undefined
      };

      const res = await fetch('/api/invest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Investment failed');

      alert('Investment successful!');
      onSuccess();

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-[#1e293b] p-5 sm:p-6 rounded-xl max-w-md w-full border border-[#334155] shadow-2xl animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold text-white mb-4">
          {(deal.userInvestedAmount ?? 0) > 0 ? 'Invest More' : 'Confirm Investment'}
        </h3>

        <p className="text-[#9ca3af] mb-4">
          You are investing in <strong>{deal.title}</strong>.
        </p>

        <div className="mb-4">
          <label className="block text-xs text-[#64748b] mb-1">Investment Amount ($)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-[#0f172a] border border-[#334155] rounded p-2 text-white focus:border-[#ef4444] outline-none"
            min={deal.minimum ?? 0}
          />
          <p className="text-xs text-[#64748b] mt-1">Minimum: ${(deal.minimum ?? 0).toLocaleString()}</p>
        </div>

        <div className="mb-4">
          <label className="block text-xs text-[#64748b] mb-1">Payment Method</label>
          <div className="grid grid-cols-2 gap-2">
            <button
               onClick={() => setPaymentType('FULL')}
               className={`py-2 text-sm font-bold w-full rounded border transition-colors ${paymentType === 'FULL' ? 'bg-[#ef4444] border-[#ef4444] text-white' : 'bg-transparent border-[#334155] text-[#9ca3af] hover:border-[#64748b]'}`}
            >Pay in Full</button>
            <button
               onClick={() => setPaymentType('INSTALLMENT')}
               className={`py-2 text-sm font-bold w-full rounded border transition-colors ${paymentType === 'INSTALLMENT' ? 'bg-[#ef4444] border-[#ef4444] text-white' : 'bg-transparent border-[#334155] text-[#9ca3af] hover:border-[#64748b]'}`}
            >Installments</button>
          </div>
        </div>

        {paymentType === 'INSTALLMENT' && (
           <div className="mb-4 space-y-3 p-3 bg-[#0f172a] rounded border border-[#334155]">
              <div>
                 <label className="block text-xs text-[#64748b] mb-1">Commitment Fee ($)</label>
                 <input
                   type="number"
                   value={commitment}
                   onChange={(e) => setCommitment(Number(e.target.value))}
                   className="w-full bg-[#1e293b] border border-[#334155] rounded p-2 text-white focus:border-[#ef4444] outline-none"
                   min={500}
                 />
                 <p className="text-[10px] text-[#64748b] mt-1">Minimum: $500 to join the deal.</p>
              </div>
              
              {amount > (commitment || 0) && commitment >= 500 ? (
                 <div className="pt-3 mt-3 border-t border-[#334155]">
                    <p className="text-xs font-bold text-[#9ca3af] mb-2 uppercase tracking-wide">Installment Schedule</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm text-white">
                         <span className="text-[#9ca3af]">Upfront Commitment:</span>
                         <span className="font-bold">${commitment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-sm text-white">
                         <span className="text-[#9ca3af]">4 Weekly Payments:</span>
                         <span className="font-bold text-[#ef4444]">${((amount - commitment) / 4).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / week</span>
                      </div>
                    </div>
                 </div>
              ) : null}
           </div>
        )}

        <div className="mb-6 p-3 bg-[#0f172a] rounded border border-[#334155] flex justify-between items-center">
          <span className="text-sm text-[#9ca3af]">Wallet Balance</span>
          <span className="text-sm font-bold text-white">
            {balance !== null && balance !== undefined ? `$${balance.toLocaleString()}` : <Loader2 className="animate-spin h-3 w-3" />}
          </span>
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-500/10 border border-red-500/50 rounded text-red-500 text-xs">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#9ca3af] hover:text-white"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 text-sm font-bold bg-[#ef4444] text-white rounded hover:bg-[#dc2626] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            onClick={handleInvest}
            disabled={loading}
          >
            {loading && <Loader2 className="animate-spin h-4 w-4" />}
            {loading ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DealCard({ deal, onInvest }: { deal: any, onInvest: (d: any) => void }) {
  // Logic for button text
  const isInvested = (deal.userInvestedAmount ?? 0) > 0;

  let buttonText = isInvested ? 'Invest More' : 'Invest Now';
  let buttonClass = isInvested ? 'bg-[#3b82f6] hover:bg-[#2563eb] text-white' : 'bg-[#ef4444] hover:bg-[#dc2626] text-white';
  let isDisabled = false;

  if (deal.status === 'Returning') {
    buttonText = 'Fully Funded';
    buttonClass = 'bg-[#334155] text-[#9ca3af] cursor-not-allowed'; // Grayed out
    isDisabled = true;
  }

  return (
    <div className="bg-[#1e293b] rounded-lg p-6 border border-[#334155] hover:border-[#475569] transition-colors flex flex-col h-full shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded bg-[#334155] text-[#9ca3af]`}>
          {deal.category}
        </span>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border border-[#334155] bg-[#0f172a]">
          <span className={`w-1.5 h-1.5 rounded-full ${deal.accentColor === 'red' ? 'bg-red-500' : 'bg-blue-500'}`}></span>
          {deal.status}
        </div>
      </div>

      <h3 className="text-xl font-bold text-white mb-2">{deal.title}</h3>
      <div className="flex items-center gap-2 text-[#9ca3af] text-sm mb-6">
        <TrendingUp size={16} className={deal.accentColor === 'red' ? 'text-red-500' : 'text-blue-500'} />
        <span>{deal.roi}% Target ROI</span>
        <span className="mx-2">•</span>
        <span>{deal.duration} Term</span>
      </div>

      <div className="space-y-4 mt-auto">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#9ca3af]">Raised: <span className="text-white font-bold">${(deal.totalRaised ?? 0).toLocaleString()}</span></span>
            <span className="text-white font-medium">{deal.funded}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#334155] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${deal.accentColor === 'red' ? 'bg-red-500' : 'bg-blue-500'}`}
              style={{ width: `${deal.funded}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm mt-4">
          <div>
            <p className="text-[#64748b] text-xs mb-1">Target</p>
            <p className="text-white font-medium">${(deal.fundingGoal ?? 0).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[#64748b] text-xs mb-1">Min Investment</p>
            <p className="text-white font-medium">${(deal.minimum ?? 0).toLocaleString()}</p>
          </div>
        </div>

        {isInvested && (
          <div className="mt-2 text-xs text-[#22c55e] font-medium flex items-center gap-1">
            <span>✓ You have invested ${(deal.userInvestedAmount ?? 0).toLocaleString()}</span>
          </div>
        )}

        <button
          onClick={() => !isDisabled && onInvest(deal)}
          disabled={isDisabled}
          className={`w-full mt-4 py-2 font-bold rounded transition-colors ${buttonClass}`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  )
}
