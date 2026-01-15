
import React from 'react';
import { Alert, AlertType } from '../types';
import { ShieldAlert, AlertTriangle, Info, CheckCircle, FileWarning, Snowflake, PhoneOff, TrendingUp } from 'lucide-react';

interface AlertsDashboardProps {
    alerts: Alert[];
    setActiveTab: (tab: string) => void;
}

const AlertCard: React.FC<{ alert: Alert, onActionClick: () => void }> = ({ alert, onActionClick }) => {
    const getStyles = () => {
        switch (alert.type) {
            case AlertType.Overcharge:
            case AlertType.EstimatedBillViolation:
            case AlertType.ScamAlert:
                return {
                    icon: <AlertTriangle className="text-red-500" />,
                    borderColor: 'border-red-500',
                    bgColor: 'bg-red-50 dark:bg-red-900/20',
                    actionText: alert.type === AlertType.ScamAlert ? "See on Map" : "Get Help",
                };
            case AlertType.ColdWeatherRule:
                return {
                    icon: <Snowflake className="text-amber-500" />,
                    borderColor: 'border-amber-500',
                    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
                    actionText: "View Rule",
                };
            case AlertType.RateHikeNotice:
                 return {
                    icon: <TrendingUp className="text-teal-500" />,
                    borderColor: 'border-teal-500',
                    bgColor: 'bg-teal-50 dark:bg-teal-900/20',
                    actionText: "Learn More",
                };
            default:
                return {
                    icon: <Info className="text-blue-500" />,
                    borderColor: 'border-blue-500',
                    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
                    actionText: "Details",
                };
        }
    };

    const { icon, borderColor, bgColor, actionText } = getStyles();

    return (
        <div className={`p-4 rounded-lg shadow-sm border-l-4 ${borderColor} ${bgColor}`}>
            <div className="flex items-start">
                <div className="flex-shrink-0">{icon}</div>
                <div className="ml-3 flex-1">
                    <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{alert.type}</p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{alert.message}</p>
                </div>
                 <button onClick={onActionClick} className="ml-4 whitespace-nowrap text-sm font-medium text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-200">
                    {actionText}
                </button>
            </div>
        </div>
    );
};

const AlertsDashboard: React.FC<AlertsDashboardProps> = ({ alerts, setActiveTab }) => {

    const handleAction = (alert: Alert) => {
        switch(alert.type) {
            case AlertType.ScamAlert:
            case AlertType.RateHikeNotice:
                setActiveTab('the-map');
                break;
            case AlertType.ColdWeatherRule:
            case AlertType.EstimatedBillViolation:
            case AlertType.Overcharge:
                setActiveTab('rights-guide');
                break;
            default:
                setActiveTab('dashboard');
        }
    };

    const sortedAlerts = [...alerts].sort((a, b) => {
        const priority: Record<string, number> = {
            [AlertType.Overcharge]: 1,
            [AlertType.EstimatedBillViolation]: 1,
            [AlertType.ScamAlert]: 1,
            [AlertType.ColdWeatherRule]: 2,
            [AlertType.RateHikeNotice]: 3,
        };
        return (priority[a.type] || 99) - (priority[b.type] || 99);
    });

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center justify-center">
                    <ShieldAlert className="mr-3 text-primary" />
                    Alerts Center
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Review active alerts and take action to protect your rights and your wallet.</p>
            </div>
            
            {sortedAlerts.length > 0 ? (
                <div className="space-y-4">
                    {sortedAlerts.map(alert => (
                        <AlertCard key={alert.id} alert={alert} onActionClick={() => handleAction(alert)} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 px-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                    <CheckCircle className="mx-auto h-12 w-12 text-primary" />
                    <h3 className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">All Clear!</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">The Vigilant Guard has not detected any issues. Your account is safe and sound.</p>
                </div>
            )}
        </div>
    );
};

export default AlertsDashboard;
