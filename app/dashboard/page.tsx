'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/overview')
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401 || res.status === 404) {
            window.location.href = '/login';
            return;
          }
          const text = await res.text();
          console.error('Fetch Error:', res.status, res.statusText, text);
          throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  if (!data) return null;

  // Calculate chart heights
  const totalAssets =
    data.assetDistribution.privateEquity +
    data.assetDistribution.fixAndFlip +
    data.assetDistribution.commercial +
    data.assetDistribution.landDev;

  const getHeight = (val: number) => {
    if (totalAssets === 0) return '0%';
    const max = Math.max(
      data.assetDistribution.privateEquity,
      data.assetDistribution.fixAndFlip,
      data.assetDistribution.commercial,
      data.assetDistribution.landDev
    );
    if (max === 0) return '0%';
    return `${(val / max) * 90}%`;
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <h2 className="text-4xl font-bold text-white mb-8">Welcome Back, {data.username}.</h2>

      {/* Portfolio Summary */}
      <div className="mb-8">
        <h3 className="text-white font-bold text-xl mb-2">Portfolio Summary</h3>
        <div className="h-1 w-24 bg-[#dc2626] rounded"></div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Card 1 */}
        <div className="bg-[#1e293b] rounded-lg p-6 border-l-4 border-[#dc2626] shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200">
          <p className="text-[#9ca3af] text-xs uppercase font-semibold mb-3">Total Portfolio Value</p>
          <p className="text-white text-3xl font-bold mb-3">${data.totalPortfolioValue.toLocaleString()}</p>
          <div className="flex items-center gap-2 text-[#22c55e]">
            <TrendingUp size={16} />
            <span className="font-semibold text-sm">↑ {data.ytdPercent}% YTD</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-[#1e293b] rounded-lg p-6 border-l-4 border-[#1e40af] shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200">
          <p className="text-[#9ca3af] text-xs uppercase font-semibold mb-3">Total Returns Earned</p>
          <p className="text-white text-3xl font-bold mb-3">${data.totalReturnsEarned.toLocaleString()}</p>
          <p className="text-[#9ca3af] text-sm">Since Inception</p>
        </div>

        {/* Card 3 */}
        <div className="bg-[#1e293b] rounded-lg p-6 border-l-4 border-[#dc2626] shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200">
          <p className="text-[#9ca3af] text-xs uppercase font-semibold mb-3">Active Investments</p>
          <p className="text-white text-3xl font-bold mb-3">{data.activeInvestmentsCount}</p>
          <p className="text-[#9ca3af] text-sm">Diversified Across Categories</p>
        </div>

        {/* Card 4 */}
        <div className="bg-[#1e293b] rounded-lg p-6 border-l-4 border-[#1e40af] shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200">
          <p className="text-[#9ca3af] text-xs uppercase font-semibold mb-3">Available Capital</p>
          <p className="text-white text-3xl font-bold mb-3">${data.availableCapital.toLocaleString()}</p>
          <p className="text-[#9ca3af] text-sm">Ready to deploy</p>
        </div>
      </div>

      {/* Asset Distribution */}
      <div className="bg-[#1e293b] rounded-lg p-6 shadow-lg mb-8">
        <h4 className="text-white font-bold text-lg mb-6">Asset Distribution</h4>

        {/* Chart */}
        <div className="overflow-x-auto pb-4">
          <div className="flex justify-around h-64 min-w-[500px] md:min-w-full gap-4 px-2">
            <div className="flex flex-col items-center justify-end flex-1 h-full">
              <div className="w-full max-w-[60px] bg-[#1e40af] rounded-t-lg transition-all duration-500" style={{ height: getHeight(data.assetDistribution.privateEquity) }}></div>
              <p className="text-[#9ca3af] text-[10px] md:text-xs mt-3 text-center">Private Equity</p>
              <p className="text-white text-[10px] md:text-xs mt-1 font-bold">${data.assetDistribution.privateEquity.toLocaleString()}</p>
            </div>

            <div className="flex flex-col items-center justify-end flex-1 h-full">
              <div className="w-full max-w-[60px] bg-[#dc2626] rounded-t-lg transition-all duration-500" style={{ height: getHeight(data.assetDistribution.fixAndFlip) }}></div>
              <p className="text-[#9ca3af] text-[10px] md:text-xs mt-3 text-center">Fix & Flip</p>
              <p className="text-white text-[10px] md:text-xs mt-1 font-bold">${data.assetDistribution.fixAndFlip.toLocaleString()}</p>
            </div>

            <div className="flex flex-col items-center justify-end flex-1 h-full">
              <div className="w-full max-w-[60px] bg-[#dc2626] rounded-t-lg transition-all duration-500" style={{ height: getHeight(data.assetDistribution.commercial) }}></div>
              <p className="text-[#9ca3af] text-[10px] md:text-xs mt-3 text-center">Commercial</p>
              <p className="text-white text-[10px] md:text-xs mt-1 font-bold">${data.assetDistribution.commercial.toLocaleString()}</p>
            </div>

            <div className="flex flex-col items-center justify-end flex-1 h-full">
              <div className="w-full max-w-[60px] bg-[#dc2626] rounded-t-lg transition-all duration-500" style={{ height: getHeight(data.assetDistribution.landDev) }}></div>
              <p className="text-[#9ca3af] text-[10px] md:text-xs mt-3 text-center">Land Dev</p>
              <p className="text-white text-[10px] md:text-xs mt-1 font-bold">${data.assetDistribution.landDev.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
