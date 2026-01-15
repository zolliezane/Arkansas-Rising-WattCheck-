
import React, { useState, useMemo, useEffect } from 'react';
import { Reading, Bill, RateStructure, Alert, AlertType } from './types';
import { mockEvents } from './data/mockEvents';
import Dashboard from './components/Dashboard';
import ManageReadings from './components/ReadingInputForm';
import ManageBills from './components/BillInputForm';
import Settings from './components/Settings';
import Reports from './components/Reports';
import ImageEditor from './components/ImageEditor';
import TheAuditor from './components/TheAuditor';
import RightsGuide from './components/RightsVault';
import TheMap from './components/TheMap';
import AlertsDashboard from './components/AlertsDashboard';
import VigilantGuardIcon from './components/VigilantGuardIcon';
import { generateSavingsTips } from './services/geminiService';

import { Zap, FileText, BarChart2, Settings as SettingsIcon, Lightbulb, Menu, X, FileBarChart, ShieldCheck, ImagePlay, Gavel, Map, ScanLine } from 'lucide-react';

// A custom hook to manage state in localStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
}

const App: React.FC = () => {
    const [readings, setReadings] = useLocalStorage<Reading[]>('readings', []);
    const [bills, setBills] = useLocalStorage<Bill[]>('bills', []);
    const [rateStructure, setRateStructure] = useLocalStorage<RateStructure>('rateStructure', {
        type: 'tiered',
        tiers: [
            { upToKwh: 500, rate: 0.09 },
            { upToKwh: 1000, rate: 0.11 },
            { upToKwh: Infinity, rate: 0.13 },
        ],
        demandCharge: 0,
        timeOfUse: [],
    });

    const [activeTab, setActiveTab] = useState('dashboard');
    const [savingsTips, setSavingsTips] = useState<string>('');
    const [isGeneratingTips, setIsGeneratingTips] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [weatherTemp, setWeatherTemp] = useState<number | null>(null);

    // Simulate fetching weather data for the Cold Weather Rule
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                () => {
                    const simulatedTemp = Math.floor(Math.random() * 101) - 10; // -10°F to 90°F
                    setWeatherTemp(simulatedTemp);
                },
                () => {
                    setWeatherTemp(null); // Handle error or denial
                }
            );
        }
    }, []);

    const updateAndRecalculateReadings = (readingsList: Reading[]) => {
        const sorted = [...readingsList].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return sorted.map((reading, index) => {
            if (index === 0) return { ...reading, usage: 0 };
            const prevReading = sorted[index - 1];
            return { ...reading, usage: Math.max(0, reading.value - prevReading.value) };
        });
    };

    const handleAddReading = (newReading: Omit<Reading, 'id' | 'usage'>) => {
        setReadings(prev => updateAndRecalculateReadings([...prev, { ...newReading, id: Date.now().toString(), usage: 0 }]));
    };
    
    const handleAddMultipleReadings = (newReadings: Omit<Reading, 'id' | 'usage' | 'photoDataUrl'>[]) => {
        setReadings(prev => {
            const existingDates = new Set(prev.map(r => r.date));
            const uniqueNewReadings = newReadings.filter(nr => !existingDates.has(nr.date));
            if (uniqueNewReadings.length === 0) {
                alert("No new readings found in the file. All dates provided already exist.");
                return prev;
            }
            const readingsToAdd = uniqueNewReadings.map(r => ({ ...r, id: Math.random().toString(36).substr(2, 9), usage: 0, photoDataUrl: null }));
            return updateAndRecalculateReadings([...prev, ...readingsToAdd]);
        });
    };

    const handleUpdateReading = (updatedReading: Reading) => {
        setReadings(prev => updateAndRecalculateReadings(prev.map(r => r.id === updatedReading.id ? updatedReading : r)));
    };

    const handleDeleteReading = (readingId: string) => {
        setReadings(prev => updateAndRecalculateReadings(prev.filter(r => r.id !== readingId)));
    };

    const handleAddBill = (newBill: Omit<Bill, 'id'>) => {
        setBills(prev => [...prev, { ...newBill, id: Date.now().toString() }].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()));
    };

    const handleAddMultipleBills = (newBills: Omit<Bill, 'id'>[]) => {
        setBills(prev => {
            const billsToAdd = newBills.map(b => ({ ...b, id: Math.random().toString(36).substr(2, 9) }));
            return [...prev, ...billsToAdd].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
        });
    };

    const handleUpdateBill = (updatedBill: Bill) => {
        setBills(prev => prev.map(b => b.id === updatedBill.id ? updatedBill : b).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()));
    };

    const handleDeleteBill = (billId: string) => {
        setBills(prev => prev.filter(b => b.id !== billId));
    };

    const handleUpdateRateStructure = (newRate: RateStructure) => {
        setRateStructure(newRate);
    };

    const handleGenerateTips = async () => {
        setIsGeneratingTips(true);
        setSavingsTips('');
        try {
            const tips = await generateSavingsTips(readings, bills, rateStructure);
            setSavingsTips(tips);
        } catch (error) {
            console.error("Failed to generate savings tips:", error);
            setSavingsTips("Sorry, I couldn't generate tips right now. Please try again later.");
        } finally {
            setIsGeneratingTips(false);
        }
    };

    const alerts = useMemo<Alert[]>(() => {
        const generatedAlerts: Alert[] = [];
        
        // Audit Alert: Bill vs Usage Discrepancy (Critical)
        bills.forEach(bill => {
            const relevantReadings = readings.filter(r => new Date(r.date) >= new Date(bill.startDate) && new Date(r.date) <= new Date(bill.endDate));
            if (relevantReadings.length >= 2) {
                const sorted = relevantReadings.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                const measuredUsage = sorted[sorted.length - 1].value - sorted[0].value;
                const discrepancy = bill.billedKwh - measuredUsage;
                if (Math.abs(discrepancy) > measuredUsage * 0.05) { // 5% tolerance
                    generatedAlerts.push({ id: `d-${bill.id}`, type: AlertType.Overcharge, date: bill.endDate, message: `Billed usage (${bill.billedKwh} kWh) is ${discrepancy > 0 ? 'higher' : 'lower'} than your measured usage (${measuredUsage.toFixed(2)} kWh) by ${Math.abs(discrepancy).toFixed(2)} kWh.` });
                }
            }
        });

        // Legal Alert: Estimated Bill Watchdog (Critical)
        let consecutiveEstimates = 0;
        const reversedBills = [...bills].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
        for (const bill of reversedBills) {
            if (bill.isEstimated) consecutiveEstimates++;
            else break;
        }
        if (consecutiveEstimates > 2) {
            generatedAlerts.push({ id: 'est-bill-violation', type: AlertType.EstimatedBillViolation, date: new Date().toISOString(), message: `You have received ${consecutiveEstimates} consecutive estimated bills, which may violate Arkansas PSC Rule 5.08.` });
        }

        // Community/Scam Alerts (Critical)
        mockEvents.filter(e => e.type === 'scam').forEach(scam => {
            generatedAlerts.push({ id: `scam-${scam.id}`, type: AlertType.ScamAlert, date: new Date().toISOString(), message: scam.title });
        });

        // Legal Alert: Cold Weather Rule (Caution)
        if (weatherTemp !== null && weatherTemp < 32) {
            generatedAlerts.push({ id: 'cold-weather-rule', type: AlertType.ColdWeatherRule, date: new Date().toISOString(), message: `The forecast is ${weatherTemp}°F. The Arkansas Cold Weather Rule is active, providing shut-off protection.` });
        }
        
        // Market Alert: Rate Hikes (Info)
        mockEvents.filter(e => e.type === 'rateHike').forEach(hike => {
            generatedAlerts.push({ id: `hike-${hike.id}`, type: AlertType.RateHikeNotice, date: new Date().toISOString(), message: hike.title });
        });

        return generatedAlerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [readings, bills, weatherTemp]);
    
    const getVigilantGuardState = () => {
        if (alerts.some(a => a.type === AlertType.Overcharge || a.type === AlertType.EstimatedBillViolation || a.type === AlertType.ScamAlert)) {
            return 'critical';
        }
        if (alerts.some(a => a.type === AlertType.ColdWeatherRule)) {
            return 'caution';
        }
        if (alerts.some(a => a.type === AlertType.RateHikeNotice)) {
            return 'info';
        }
        return 'safe';
    };
    
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard readings={readings} bills={bills} rateStructure={rateStructure} alerts={alerts} />;
            case 'alerts':
                return <AlertsDashboard alerts={alerts} setActiveTab={setActiveTab} />;
            case 'readings':
                return <ManageReadings readings={readings} onAddReading={handleAddReading} onUpdateReading={handleUpdateReading} onDeleteReading={handleDeleteReading} onAddMultipleReadings={handleAddMultipleReadings} />;
            case 'the-auditor':
                return <TheAuditor onAddReading={handleAddReading} onAddBill={handleAddBill} />;
            case 'bills':
                return <ManageBills bills={bills} onAddBill={handleAddBill} onUpdateBill={handleUpdateBill} onDeleteBill={handleDeleteBill} onAddMultipleBills={handleAddMultipleBills} />;
            case 'reports':
                return <Reports readings={readings} bills={bills} rateStructure={rateStructure} />;
            case 'rights-guide':
                return <RightsGuide />;
            case 'the-map':
                return <TheMap />;
            case 'image-editor':
                return <ImageEditor />;
            case 'tips':
                return (
                     <div className="p-4 md:p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100 flex items-center"><Lightbulb className="mr-2 text-accent" />AI-Powered Savings Tips</h2>
                        <button onClick={handleGenerateTips} disabled={isGeneratingTips} className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 disabled:bg-primary-400 transition-colors flex items-center justify-center">
                            {isGeneratingTips ? ( <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Generating...</> ) : "Generate New Tips"}
                        </button>
                        <div className="mt-6 prose prose-primary dark:prose-invert max-w-none">
                            {savingsTips ? <div dangerouslySetInnerHTML={{ __html: savingsTips.replace(/\n/g, '<br />') }} /> : <p className="text-gray-500 dark:text-gray-400">Click the button to get personalized energy-saving tips based on your usage data.</p>}
                        </div>
                    </div>
                );
            case 'settings':
                return <Settings currentRateStructure={rateStructure} onUpdateRateStructure={handleUpdateRateStructure} />;
            default:
                return <Dashboard readings={readings} bills={bills} rateStructure={rateStructure} alerts={alerts} />;
        }
    };
    
    const NavLink: React.FC<{ tabName: string; icon: React.ReactNode; label: string }> = ({ tabName, icon, label }) => (
        <button onClick={() => { setActiveTab(tabName); setIsSidebarOpen(false); }} className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors ${ activeTab === tabName ? 'bg-primary text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700' }`} >
            {icon}
            <span className="ml-3">{label}</span>
        </button>
    );

    const sidebarContent = (
      <nav className="flex flex-col p-4 space-y-2">
          <NavLink tabName="dashboard" icon={<BarChart2 size={20} />} label="Dashboard" />
          <NavLink tabName="the-auditor" icon={<ScanLine size={20} />} label="The Auditor" />
          <NavLink tabName="readings" icon={<Zap size={20} />} label="Manage Readings" />
          <NavLink tabName="bills" icon={<FileText size={20} />} label="Manage Bills" />
          <NavLink tabName="reports" icon={<FileBarChart size={20} />} label="Reports" />
          <NavLink tabName="rights-guide" icon={<Gavel size={20} />} label="Rights Guide" />
          <NavLink tabName="the-map" icon={<Map size={20} />} label="The Map" />
          <NavLink tabName="image-editor" icon={<ImagePlay size={20} />} label="Image Editor" />
          <NavLink tabName="tips" icon={<Lightbulb size={20} />} label="Savings Tips" />
          <NavLink tabName="settings" icon={<SettingsIcon size={20} />} label="Settings" />
      </nav>
    );

    return (
        <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
            <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 no-print">
                <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-700 px-2">
                    <ShieldCheck className="h-8 w-8 text-primary flex-shrink-0" />
                    <h1 className="ml-2 text-lg font-bold text-center text-primary dark:text-primary-400">Arkansas Rising WattCheck</h1>
                </div>
                {sidebarContent}
            </aside>

            {isSidebarOpen && (
                <div className="fixed inset-0 z-30 flex md:hidden">
                    <div className="fixed inset-0 bg-black opacity-50" onClick={() => setIsSidebarOpen(false)}></div>
                    <aside className="relative flex flex-col w-64 bg-white dark:bg-gray-800">
                         <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <ShieldCheck className="h-8 w-8 text-primary" />
                                <h1 className="ml-2 text-lg font-bold text-primary dark:text-primary-400">Arkansas Rising WattCheck</h1>
                            </div>
                            <button onClick={() => setIsSidebarOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"><X size={24} /></button>
                        </div>
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <main className="flex-1 flex flex-col">
                <header className="flex md:hidden items-center justify-between h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 no-print">
                     <button onClick={() => setIsSidebarOpen(true)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"><Menu size={24} /></button>
                    <div className="flex items-center">
                         <ShieldCheck className="h-6 w-6 text-primary" />
                         <h1 className="ml-2 text-base font-bold text-primary dark:text-primary-400">Arkansas Rising WattCheck</h1>
                    </div>
                    <button onClick={() => setActiveTab('alerts')} className="relative">
                        <VigilantGuardIcon state={getVigilantGuardState()} alertCount={alerts.length} />
                    </button>
                </header>

                <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                     <div className="hidden md:flex justify-end mb-4 no-print">
                        <button onClick={() => setActiveTab('alerts')} className="relative p-2 rounded-full bg-white dark:bg-gray-800 shadow">
                           <VigilantGuardIcon state={getVigilantGuardState()} alertCount={alerts.length} />
                        </button>
                    </div>
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default App;
