
import React, { useState, useEffect } from 'react';
import { RateStructure, RateTier } from '../types';
import { Settings as SettingsIcon, Plus, Trash2 } from 'lucide-react';

interface SettingsProps {
  currentRateStructure: RateStructure;
  onUpdateRateStructure: (newRateStructure: RateStructure) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentRateStructure, onUpdateRateStructure }) => {
  const [rateStructure, setRateStructure] = useState<RateStructure>(currentRateStructure);

  useEffect(() => {
    setRateStructure(currentRateStructure);
  }, [currentRateStructure]);

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value as 'flat' | 'tiered' | 'tou';
    // Reset to a default structure for the new type
    if (type === 'flat') {
        setRateStructure({ type, flatRate: 0.15 });
    } else if (type === 'tiered') {
        setRateStructure({ type, tiers: [{ upToKwh: Infinity, rate: 0.15 }] });
    } else { // TOU not fully implemented in this version
        setRateStructure({ type, timeOfUse: [] });
    }
  };

  const handleTierChange = (index: number, field: keyof RateTier, value: string) => {
    if (rateStructure.tiers) {
      const newTiers = [...rateStructure.tiers];
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
          newTiers[index] = { ...newTiers[index], [field]: numericValue };
          setRateStructure({ ...rateStructure, tiers: newTiers });
      }
    }
  };

  const addTier = () => {
    if (rateStructure.tiers) {
        // Insert a new tier before the last one (which should be 'Infinity')
        const newTiers = [...rateStructure.tiers];
        const lastTier = newTiers.pop()!;
        newTiers.push({ upToKwh: 0, rate: 0 });
        newTiers.push(lastTier);
        setRateStructure({ ...rateStructure, tiers: newTiers });
    }
  };

  const removeTier = (index: number) => {
      if (rateStructure.tiers && rateStructure.tiers.length > 1) {
          const newTiers = rateStructure.tiers.filter((_, i) => i !== index);
          setRateStructure({ ...rateStructure, tiers: newTiers });
      }
  };

  const handleSave = () => {
    onUpdateRateStructure(rateStructure);
    // Add a visual confirmation if desired
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center">
        <SettingsIcon className="mr-2 text-gray-500" /> Utility Rate Settings
      </h2>
      <div className="space-y-6">
        <div>
          <label htmlFor="rate-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Rate Structure Type
          </label>
          <select
            id="rate-type"
            value={rateStructure.type}
            onChange={handleTypeChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm rounded-md"
          >
            <option value="tiered">Tiered Rates</option>
            {/* <option value="flat">Flat Rate</option>
            <option value="tou">Time-of-Use</option> */}
          </select>
        </div>

        {rateStructure.type === 'tiered' && rateStructure.tiers && (
          <div>
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-2">Tiers</h3>
            <div className="space-y-4">
              {rateStructure.tiers.map((tier, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 dark:text-gray-400">Up to kWh</label>
                    <input
                      type="number"
                      value={tier.upToKwh === Infinity ? '' : tier.upToKwh}
                      placeholder="Infinity"
                      disabled={tier.upToKwh === Infinity}
                      onChange={(e) => handleTierChange(index, 'upToKwh', e.target.value)}
                      className="mt-1 block w-full px-2 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm disabled:bg-gray-200 dark:disabled:bg-gray-600"
                    />
                  </div>
                  <div className="flex-1">
                     <label className="block text-xs text-gray-500 dark:text-gray-400">Rate ($/kWh)</label>
                    <input
                      type="number"
                      step="0.001"
                      value={tier.rate}
                      onChange={(e) => handleTierChange(index, 'rate', e.target.value)}
                      className="mt-1 block w-full px-2 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm"
                    />
                  </div>
                  {tier.upToKwh !== Infinity && (
                    <button onClick={() => removeTier(index)} className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400">
                        <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={addTier} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300">
                <Plus size={16} className="mr-1" /> Add Tier
              </button>
            </div>
          </div>
        )}
        
        <div className="pt-5">
            <div className="flex justify-end">
                <button
                type="button"
                onClick={handleSave}
                className="w-full md:w-auto flex justify-center py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                Save Settings
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
