'use client';

import React, { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/portfolio')
      .then(res => {
        if (!res.ok) { // Check for auth error
          if (res.status === 401 || res.status === 404) window.location.href = '/login';
          throw new Error('Failed to fetch');
        }
        return res.json();
      })
      .then(data => {
        if (data.holdings) {
          setHoldings(data.holdings);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const [selectedHolding, setSelectedHolding] = useState<any>(null);

  const handleWithdrawClick = (holding: any) => {
    setSelectedHolding(holding);
  };

  const handleWithdrawSuccess = () => {
    setSelectedHolding(null);
    // Refresh
    setLoading(true);
    window.location.reload();
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {/* Status Information Banner */}
      <div className="bg-[#1e293b] rounded-lg p-6 mb-8 shadow-lg flex flex-col md:flex-row gap-6 items-start">
        <div className="flex-shrink-0 pt-1 hidden md:block">
          <FileText className="text-[#1e40af]" size={24} />
        </div>
        <div className="w-full">
          <h3 className="text-white font-bold text-xl mb-4">Understanding Your Holding Status</h3>

          <div className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-start gap-2">
              <span className="text-[#dc2626] font-bold text-sm w-24 flex-shrink-0">Open:</span>
              <p className="text-[#9ca3af] text-sm leading-relaxed">
                Funding for this project is still in progress. The investment term has not yet begun, and early withdrawal is not available.
              </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-start gap-2">
              <span className="text-[#fbbf24] font-bold text-sm w-24 flex-shrink-0">Returning:</span>
              <p className="text-[#9ca3af] text-sm leading-relaxed">
                The project is 100% funded and has kicked off, but it has not yet reached the 30-day window. Early withdrawal is not yet possible.
              </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-start gap-2">
              <span className="text-[#22c55e] font-bold text-sm w-24 flex-shrink-0">Yielding:</span>
              <p className="text-[#9ca3af] text-sm leading-relaxed">
                The project is fully funded, has been active for over 30 days, and is eligible for early withdrawal requests (subject to fees).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Page Heading */}
      <div className="mb-0">
        <h2 className="text-4xl font-bold text-white mb-6">Current Holdings & Performance</h2>
        <div className="h-px w-full bg-[#334155] mb-8"></div>
      </div>

      {/* Holdings List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-[#9ca3af] text-center py-8">Loading portfolio...</div>
        ) : holdings.length > 0 ? (
          holdings.map((holding) => (
            <HoldingRow key={holding.id} holding={holding} onWithdraw={() => handleWithdrawClick(holding)} />
          ))
        ) : (
          <div className="text-[#9ca3af] text-center py-8">No active investments found.</div>
        )}
      </div>

      {selectedHolding && (
        <WithdrawalModal
          holding={selectedHolding}
          onClose={() => setSelectedHolding(null)}
          onSuccess={handleWithdrawSuccess}
        />
      )}
    </div>
  );
}

function HoldingRow({ holding, onWithdraw }: { holding: any, onWithdraw: () => void }) {
  // Status Color Logic
  let statusColor = 'text-[#dc2626]'; // Default Open
  if (holding.status === 'Yielding') statusColor = 'text-[#22c55e]';
  if (holding.status === 'Returning') statusColor = 'text-[#fbbf24]';

  // Button Class
  const buttonClass = holding.canWithdraw
    ? 'bg-[#dc2626] text-white hover:bg-[#b91c1c] active:scale-95 shadow-lg'
    : 'bg-[#334155] text-[#9ca3af] cursor-not-allowed opacity-75';

  return (
    <div className="bg-[#1e293b] rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow duration-200 flex flex-col lg:flex-row lg:items-center gap-6">
      {/* Left Block */}
      <div className="flex-1">
        <h3 className="text-white font-bold text-lg mb-2">{holding.title}</h3>
        <p className="text-[#9ca3af] text-sm">
          Type: {holding.type} | Invested: ${holding.invested.toLocaleString()}
        </p>
      </div>

      {/* Right Block */}
      <div className="flex-shrink-0 w-full lg:w-auto">
        <div className="grid grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] gap-x-4 gap-y-6 items-center">

          {/* Metrics */}
          <div className="space-y-1">
            <p className="text-[#9ca3af] text-[10px] uppercase tracking-wider mb-1" title="Interest = Principal x ROI">Value</p>
            <p className="text-[#22c55e] font-bold text-base md:text-lg">${holding.currValue.toLocaleString()}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[#9ca3af] text-[10px] uppercase tracking-wider mb-1">Locked ROI</p>
            <p className="text-white font-bold text-base md:text-lg">{holding.roi.toFixed(1)}%</p>
          </div>

          <div className="space-y-1">
            <p className="text-[#9ca3af] text-[10px] uppercase tracking-wider mb-1">Status</p>
            <p className={`${statusColor} font-bold text-base md:text-lg`}>{holding.status}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[#9ca3af] text-[10px] uppercase tracking-wider mb-1">Time Remaining</p>
            <p className="text-white font-bold text-base md:text-lg whitespace-nowrap">{holding.timeRemaining} Days</p>
          </div>

          {/* Button */}
          <div className="col-span-2 lg:col-span-1 pt-2 lg:pt-0">
            <button
              onClick={onWithdraw}
              disabled={!holding.canWithdraw}
              className={`w-full lg:w-auto px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 shadow-md ${buttonClass}`}
            >
              Early Withdraw
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

import { Loader2 } from 'lucide-react';

function WithdrawalModal({ holding, onClose, onSuccess }: { holding: any, onClose: () => void, onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Calculate Financials Logic (Must match API)
  const startDate = new Date(holding.startDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - startDate.getTime());
  const daysHeld = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Profit = Invested * (ROI/100) * (Days/365)
  // ROI is Accrued Annual ROI? Or total target ROI? Usually APY.
  // Assuming holding.roi is Annual ROI.
  const principal = holding.invested;
  const grossProfit = principal * (holding.roi / 100) * (daysHeld / 365);
  const fee = grossProfit * 0.50; // 50% early exit fee
  const currentValue = principal + grossProfit;
  const netPayout = principal + grossProfit - fee;

  const handleConfirm = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/invest/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ investmentId: holding.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Withdrawal failed');

      alert('Withdrawal request processed successfully. Funds have been credited to your wallet.');
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-[#1e293b] p-6 rounded-lg max-w-md w-full border border-[#dc2626] shadow-xl shadow-red-900/20">
        <h3 className="text-xl font-bold text-white mb-4">Confirm Early Withdrawal</h3>

        <p className="text-[#9ca3af] mb-6 text-sm">
          You are requesting an early withdrawal from <br />
          <strong className="text-white text-base">"{holding.title}"</strong>.
        </p>

        <div className="bg-[#0f172a] rounded p-4 space-y-3 mb-6 border border-[#334155]">
          <div className="flex justify-between text-sm">
            <span className="text-[#9ca3af]">Principal Invested:</span>
            <span className="text-white font-bold">${principal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#9ca3af]">Current Value:</span>
            <span className="text-white font-bold">${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#9ca3af]">Current Profit:</span>
            <span className="text-[#22c55e] font-bold">${grossProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-sm border-b border-[#334155] pb-3">
            <span className="text-[#ef4444]">Early Exit Fee (50% of profit):</span>
            <span className="text-[#ef4444] font-bold">-${fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-base pt-1">
            <span className="text-white font-bold">Amount to Wallet:</span>
            <span className="text-white font-bold text-xl">${netPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-500/10 border border-red-500/50 rounded text-red-500 text-xs text-center">
            {error}
          </div>
        )}

        <p className="text-[#64748b] text-xs text-center mb-6">
          This action is irreversible. Do you wish to proceed?
        </p>

        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-bold bg-[#334155] text-[#9ca3af] rounded hover:bg-[#475569] hover:text-white transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="px-6 py-2 text-sm font-bold bg-[#dc2626] text-white rounded hover:bg-[#b91c1c] transition-colors flex items-center gap-2"
            onClick={handleConfirm}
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
