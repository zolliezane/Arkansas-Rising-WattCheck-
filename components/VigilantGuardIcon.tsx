
import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

interface VigilantGuardIconProps {
    state: 'critical' | 'caution' | 'info' | 'safe';
    alertCount: number;
}

const VigilantGuardIcon: React.FC<VigilantGuardIconProps> = ({ state, alertCount }) => {
    const getStateStyles = () => {
        switch (state) {
            case 'critical':
                return {
                    icon: <ShieldAlert className="text-red-500" size={24} />,
                    classes: 'bg-red-100 dark:bg-red-900/50 border-red-500 animate-pulse-red',
                    glowColor: 'shadow-red-500/50',
                };
            case 'caution':
                return {
                    icon: <ShieldQuestion className="text-amber-500" size={24} />,
                    classes: 'bg-amber-100 dark:bg-amber-900/50 border-amber-500',
                    glowColor: 'shadow-amber-500/50',
                };
            case 'info':
                 return {
                    icon: <Shield className="text-teal-500" size={24} />,
                    classes: 'bg-teal-100 dark:bg-teal-900/50 border-teal-500',
                    glowColor: 'shadow-teal-500/50',
                };
            case 'safe':
            default:
                 return {
                    icon: <ShieldCheck className="text-blue-500" size={24} />,
                    classes: 'bg-blue-100 dark:bg-blue-900/50 border-blue-500',
                    glowColor: 'shadow-blue-500/50',
                };
        }
    };

    const { icon, classes, glowColor } = getStateStyles();

    return (
        <div className={`relative rounded-full p-2 transition-all duration-300 border-2 ${classes}`}>
            {icon}
            {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                    {alertCount}
                </span>
            )}
             <div className={`absolute inset-0 rounded-full -z-10 blur-md opacity-75 ${glowColor} shadow-lg`}></div>
        </div>
    );
};

export default VigilantGuardIcon;
