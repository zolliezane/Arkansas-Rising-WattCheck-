
import React from 'react';
import { Reading, Bill, RateStructure } from '../types';
import { Printer, AlertTriangle } from 'lucide-react';
import { calculateEstimatedCost } from '../utils/costCalculator';

interface ReportsProps {
  readings: Reading[];
  bills: Bill[];
  rateStructure: RateStructure;
}

const Reports: React.FC<ReportsProps> = ({ readings, bills, rateStructure }) => {

  const handlePrint = () => {
    window.print();
  };
  
  const summary = {
      totalUsage: readings.reduce((acc, r) => acc + r.usage, 0),
      totalBilledKwh: bills.reduce((acc, b) => acc + b.billedKwh, 0),
      totalBilledAmount: bills.reduce((acc, b) => acc + b.amount, 0),
      avgDailyUsage: readings.length > 1 ? readings.reduce((acc, r) => acc + r.usage, 0) / (readings.length -1) / 30 : 0, // Simplified avg
  };
  
  const discrepancies = bills.map(bill => {
    const relevantReadings = readings.filter(r => {
        const readingDate = new Date(r.date);
        return readingDate >= new Date(bill.startDate) && readingDate <= new Date(bill.endDate);
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (relevantReadings.length < 2) return null;

    const measuredUsage = relevantReadings[relevantReadings.length - 1].value - relevantReadings[0].value;
    const difference = bill.billedKwh - measuredUsage;
    
    // Only flag if discrepancy is more than 5% of measured usage
    if (Math.abs(difference) > measuredUsage * 0.05) {
        return {
            billId: bill.id,
            period: `${new Date(bill.startDate).toLocaleDateString()} to ${new Date(bill.endDate).toLocaleDateString()}`,
            billedKwh: bill.billedKwh,
            measuredKwh: measuredUsage,
            difference: difference
        };
    }
    return null;
  }).filter(d => d !== null);

  return (
    <div>
        <div className="flex justify-between items-center mb-6 no-print">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Data & Reports</h1>
            <button onClick={handlePrint} className="flex items-center bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors">
                <Printer size={20} className="mr-2" /> Print Report
            </button>
        </div>
        
        <div className="printable-area bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    <span className="text-primary dark:text-primary-400">Arkansas Rising WattCheck</span> Usage Report
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Generated on {new Date().toLocaleDateString()}</p>
            </div>
            
            {/* --- Summary Section --- */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Overall Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Measured Usage</p>
                        <p className="text-2xl font-bold">{summary.totalUsage.toLocaleString(undefined, {maximumFractionDigits: 2})}</p>
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Billed Usage</p>
                        <p className="text-2xl font-bold">{summary.totalBilledKwh.toLocaleString(undefined, {maximumFractionDigits: 2})}</p>
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Billed Amount</p>
                        <p className="text-2xl font-bold">${summary.totalBilledAmount.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Avg. Daily Usage</p>
                        <p className="text-2xl font-bold">{summary.avgDailyUsage.toFixed(2)} kWh</p>
                    </div>
                </div>
            </div>
            
             {/* --- Discrepancy Analysis --- */}
            {discrepancies.length > 0 && (
                 <div className="mb-8 p-4 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <h3 className="text-xl font-semibold text-red-800 dark:text-red-200 mb-4 flex items-center">
                        <AlertTriangle className="mr-2" /> Discrepancy Analysis (Dispute Ticket)
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-300 mb-4">The following billing periods show a significant difference between your measured usage and the usage reported on your bill. This information can be used to contact your utility provider.</p>
                    <table className="min-w-full divide-y divide-red-200 dark:divide-red-700">
                        <thead className="bg-red-100 dark:bg-red-900/30">
                             <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-800 dark:text-red-200 uppercase tracking-wider">Period</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-800 dark:text-red-200 uppercase tracking-wider">Billed (kWh)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-800 dark:text-red-200 uppercase tracking-wider">Measured (kWh)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-800 dark:text-red-200 uppercase tracking-wider">Difference (kWh)</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-red-100 dark:divide-red-800">
                           {discrepancies.map(d => d && (
                                <tr key={d.billId}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{d.period}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">{d.billedKwh.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">{d.measuredKwh.toFixed(2)}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${d.difference > 0 ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}>{d.difference.toFixed(2)}</td>
                                </tr>
                           ))}
                        </tbody>
                    </table>
                </div>
            )}


            {/* --- Readings Table --- */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Meter Readings Log</h3>
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    {/* Table Head */}
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Reading (kWh)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Usage Since Last (kWh)</th>
                        </tr>
                    </thead>
                    {/* Table Body */}
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {readings.map(r => (
                            <tr key={r.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(r.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{r.value.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{r.usage > 0 ? r.usage.toLocaleString() : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* --- Bills Table --- */}
            <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Billing History</h3>
                 <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    {/* Table Head */}
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Period</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Billed Usage (kWh)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cost per kWh</th>
                        </tr>
                    </thead>
                    {/* Table Body */}
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                         {bills.map(b => (
                            <tr key={b.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(b.startDate).toLocaleDateString()} to {new Date(b.endDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{b.billedKwh.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">${b.amount.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">${(b.amount / b.billedKwh).toFixed(4)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  );
};

export default Reports;
