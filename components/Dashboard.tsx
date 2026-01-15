
import React, { useMemo } from 'react';
import { Reading, Bill, RateStructure, Alert, AlertType } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { GaugeCircle, Banknote, ShieldAlert, FileWarning, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { calculateEstimatedCost } from '../utils/costCalculator';

interface DashboardProps {
  readings: Reading[];
  bills: Bill[];
  rateStructure: RateStructure;
  alerts: Alert[];
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; color: string }> = ({ icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center">
        <div className={`p-3 rounded-full mr-4 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
        </div>
    </div>
);

const AlertItem: React.FC<{ alert: Alert }> = ({ alert }) => {
    const getIcon = () => {
        switch (alert.type) {
            case AlertType.Overcharge:
                return <FileWarning className="text-red-500" />;
            case AlertType.Undercharge:
                return <FileWarning className="text-yellow-500" />;
            case AlertType.UsageSpike:
                return <TrendingUp className="text-orange-500" />;
            default:
                return <ShieldAlert className="text-blue-500" />;
        }
    };

    return (
        <li className="flex items-start py-3 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <div className="mr-3 mt-1">{getIcon()}</div>
            <div>
                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{alert.type}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{alert.message}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{new Date(alert.date).toLocaleDateString()}</p>
            </div>
        </li>
    );
};

const BillVerificationCard: React.FC<{ lastBill: Bill | null, readings: Reading[] }> = ({ lastBill, readings }) => {
    const verificationData = useMemo(() => {
        if (!lastBill) return null;

        const relevantReadings = readings.filter(r => {
            const readingDate = new Date(r.date);
            return readingDate >= new Date(lastBill.startDate) && readingDate <= new Date(lastBill.endDate);
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (relevantReadings.length < 2) return { status: 'no_data' };

        const measuredUsage = relevantReadings[relevantReadings.length - 1].value - relevantReadings[0].value;
        const discrepancy = lastBill.billedKwh - measuredUsage;
        const discrepancyPercent = (discrepancy / measuredUsage) * 100;

        return {
            status: Math.abs(discrepancy) <= measuredUsage * 0.05 ? 'ok' : 'check',
            billed: lastBill.billedKwh,
            measured: measuredUsage,
            diff: discrepancy,
            diffPercent: discrepancyPercent,
            period: `${new Date(lastBill.startDate).toLocaleDateString()} - ${new Date(lastBill.endDate).toLocaleDateString()}`
        };
    }, [lastBill, readings]);

    if (!lastBill) {
        return (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Bill Verification</h3>
                <p className="text-gray-500 dark:text-gray-400">Add your latest bill to verify its accuracy.</p>
            </div>
        );
    }
    
    if (!verificationData || verificationData.status === 'no_data') {
         return (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Bill Verification</h3>
                <p className="text-gray-500 dark:text-gray-400">Not enough meter readings for the period of the last bill ({verificationData?.period || ''}) to perform verification.</p>
            </div>
        );
    }
    
    const isOk = verificationData.status === 'ok';

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Last Bill Verification</h3>
             <div className={`flex items-center p-3 rounded-md mb-4 ${isOk ? 'bg-primary-100 dark:bg-primary-900/50' : 'bg-red-100 dark:bg-red-900/50'}`}>
                {isOk ? <CheckCircle className="text-primary-600 mr-3" /> : <XCircle className="text-red-500 mr-3" />}
                <p className={`font-semibold ${isOk ? 'text-primary-700 dark:text-primary-300' : 'text-red-700 dark:text-red-300'}`}>
                    {isOk ? 'Usage matches bill' : `Discrepancy of ${verificationData.diff.toFixed(2)} kWh found!`}
                </p>
            </div>
            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Billing Period:</span>
                    <span className="font-medium">{verificationData.period}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Billed Usage:</span>
                    <span className="font-medium">{verificationData.billed.toFixed(2)} kWh</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Your Measured Usage:</span>
                    <span className="font-medium">{verificationData.measured.toFixed(2)} kWh</span>
                </div>
                 <div className="flex justify-between font-bold pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-300">Difference:</span>
                    <span className={isOk ? 'text-primary-600 dark:text-primary-400' : 'text-red-600 dark:text-red-400'}>
                        {verificationData.diff.toFixed(2)} kWh ({verificationData.diffPercent.toFixed(1)}%)
                    </span>
                </div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ readings, bills, rateStructure, alerts }) => {
    const lastReading = readings.length > 0 ? readings[readings.length - 1] : null;
    const latestUsage = lastReading ? lastReading.usage : 0;
    const estimatedCost = latestUsage > 0 ? calculateEstimatedCost(latestUsage, rateStructure) : 0;
    const lastBill = bills.length > 0 ? bills[bills.length - 1] : null;

    const chartData = readings.map(r => ({
        date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        'Usage (kWh)': r.usage > 0 ? r.usage : null,
    })).slice(1); // Remove first reading as it has no usage

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon={<GaugeCircle size={24} className="text-white" />} title="Latest Usage" value={`${latestUsage} kWh`} color="bg-primary" />
                <StatCard icon={<Banknote size={24} className="text-white" />} title="Estimated Cost" value={`$${estimatedCost.toFixed(2)}`} color="bg-accent" />
                <StatCard icon={<ShieldAlert size={24} className="text-white" />} title="Active Alerts" value={alerts.length.toString()} color="bg-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Historical Usage (kWh)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                            <XAxis dataKey="date" stroke="rgb(156 163 175)" />
                            <YAxis stroke="rgb(156 163 175)"/>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(31, 41, 55, 0.8)',
                                    borderColor: 'rgb(55 65 81)'
                                }}
                                labelStyle={{ color: 'rgb(229 231 235)' }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="Usage (kWh)" stroke="#15803d" strokeWidth={2} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="space-y-6">
                    <BillVerificationCard lastBill={lastBill} readings={readings} />
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Recent Alerts</h3>
                        {alerts.length > 0 ? (
                            <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {alerts.map(alert => <AlertItem key={alert.id} alert={alert} />)}
                            </ul>
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400 mt-4">No alerts to show. Everything looks good!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
