
import React, { useState } from 'react';
import { MapEvent } from '../types';
import { mockEvents } from '../data/mockEvents';
import { Map, PowerOff, TrendingUp, PhoneOff, X } from 'lucide-react';

const EventIcon: React.FC<{ type: MapEvent['type'], className?: string }> = ({ type, className = "h-6 w-6" }) => {
    switch (type) {
        case 'outage':
            return <PowerOff className={className} />;
        case 'rateHike':
            return <TrendingUp className={className} />;
        case 'scam':
            return <PhoneOff className={className} />;
        default:
            return null;
    }
};

const TheMap: React.FC = () => {
    const [selectedEvent, setSelectedEvent] = useState<MapEvent | null>(null);

    const getMarkerClasses = (type: MapEvent['type']) => {
        const baseClasses = 'absolute transform -translate-x-1/2 -translate-y-1/2 p-2 rounded-full shadow-lg cursor-pointer transition-transform hover:scale-125';
        switch (type) {
            case 'outage':
                return `${baseClasses} bg-red-500 text-white`;
            case 'rateHike':
                return `${baseClasses} bg-orange-500 text-white`;
            case 'scam':
                return `${baseClasses} bg-yellow-400 text-gray-800`;
        }
    };
    
    const getDetailCardClasses = (type: MapEvent['type']) => {
        const baseClasses = 'border-t-4 rounded-b px-4 py-3 shadow-md';
        switch (type) {
            case 'outage':
                return `${baseClasses} bg-red-100 dark:bg-red-900/30 border-red-500 text-red-900 dark:text-red-200`;
            case 'rateHike':
                return `${baseClasses} bg-orange-100 dark:bg-orange-900/30 border-orange-500 text-orange-900 dark:text-orange-200`;
            case 'scam':
                return `${baseClasses} bg-yellow-100 dark:bg-yellow-900/30 border-yellow-400 text-yellow-900 dark:text-yellow-200`;
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                <Map className="mr-2 text-primary" /> The Map: Community Reports
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Localized reports of outages, rate hikes, and active phone scams reported by the community. (Data is for demonstration purposes).</p>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Map Area */}
                <div className="w-full md:w-2/3 h-96 md:h-[500px] relative bg-green-50 dark:bg-green-900/20 rounded-lg overflow-hidden shadow-inner">
                    {/* Simplified Arkansas SVG Map */}
                    <svg viewBox="0 0 700 625" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                      <path d="M239.3,624.9l-1.3-42.3l-28-11.7l-26.6-28.7l-4.7-33.4l-13-43.7L129,410.5l-20.9-10.3l-13.6-25.3l-13.7-41l-11.7-27.3l-35-16.3l-34.1-66.7V172l11.7-35l21.3-32l32-15.7l50.7-5.3l24,1.3l57.3,1.3l24,2.7l44-2.7l34.7,4l37.3,6.7l22.7,8l13.3,10.7l17.3,14.7l12,13.3l12,18.7l9.3,21.3l6.7,30.7l2.7,45.3l-4,34.7l-6.7,29.3l-1.3,42.7l-13.4,24l-25.3,21.3l-17.3,8l-25.3,6.7l-18.7,4l-21.3,1.3l-46.7-1.3l-37.3,1.3l-28,4l-21.3,9.3l-16,13.3l-13.3,16L239.3,624.9z" fill="#D1FAE5" stroke="#10B981" strokeWidth="2" />
                    </svg>
                    
                    {mockEvents.map(event => (
                        <button key={event.id}
                            className={getMarkerClasses(event.type)}
                            style={{ top: event.coordinates.top, left: event.coordinates.left }}
                            onClick={() => setSelectedEvent(event)}
                            aria-label={`View details for ${event.title}`}
                        >
                            <EventIcon type={event.type} />
                        </button>
                    ))}
                </div>

                {/* Details & Legend Area */}
                <div className="w-full md:w-1/3">
                    {selectedEvent ? (
                        <div className="relative">
                            <button onClick={() => setSelectedEvent(null)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                                <X size={20} />
                            </button>
                            <div className={getDetailCardClasses(selectedEvent.type)}>
                                <div className="flex items-start">
                                    <div className="p-2 rounded-full mr-3 bg-white/50">
                                       <EventIcon type={selectedEvent.type} className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold">{selectedEvent.title}</p>
                                        <p className="text-xs font-semibold">{selectedEvent.location}</p>
                                    </div>
                                </div>
                                <p className="text-sm mt-2">{selectedEvent.description}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="p-4 text-center bg-gray-50 dark:bg-gray-700/50 rounded-lg h-full flex flex-col justify-center">
                            <Map size={40} className="mx-auto text-gray-400" />
                            <p className="mt-2 text-gray-600 dark:text-gray-400">Select a marker on the map to view event details.</p>
                        </div>
                    )}
                    
                    {/* Legend */}
                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <h4 className="font-bold mb-3 text-gray-700 dark:text-gray-200">Legend</h4>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center">
                                <span className="p-1.5 rounded-full bg-red-500 mr-2"><PowerOff className="h-4 w-4 text-white" /></span>
                                <span className="text-gray-600 dark:text-gray-300">Power Outage</span>
                            </li>
                             <li className="flex items-center">
                                <span className="p-1.5 rounded-full bg-orange-500 mr-2"><TrendingUp className="h-4 w-4 text-white" /></span>
                                <span className="text-gray-600 dark:text-gray-300">Rate Hike / PSC News</span>
                            </li>
                             <li className="flex items-center">
                                <span className="p-1.5 rounded-full bg-yellow-400 mr-2"><PhoneOff className="h-4 w-4 text-gray-800" /></span>
                                <span className="text-gray-600 dark:text-gray-300">Scam Alert</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TheMap;
