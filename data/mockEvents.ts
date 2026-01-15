
import { MapEvent } from '../types';

// Mock data for events
export const mockEvents: MapEvent[] = [
  {
    id: '1',
    type: 'outage',
    title: 'Power Outage in West Little Rock',
    description: 'A major power outage has been reported affecting over 2,000 customers. Crews are on site and estimate restoration by 8 PM.',
    location: 'Little Rock',
    coordinates: { top: '55%', left: '48%' },
  },
  {
    id: '2',
    type: 'rateHike',
    title: 'Entergy Arkansas Rate Hike Proposal',
    description: 'Entergy has proposed a 5% rate increase for residential customers, pending PSC approval. Public comments are open until the 15th.',
    location: 'Statewide',
    coordinates: { top: '30%', left: '40%' },
  },
  {
    id: '3',
    type: 'scam',
    title: 'Phone Scam Alert in Fayetteville',
    description: 'Residents report receiving calls from someone claiming to be from the utility company, threatening shutoff unless immediate payment is made via gift card. This is a scam.',
    location: 'Fayetteville',
    coordinates: { top: '20%', left: '15%' },
  },
  {
    id: '4',
    type: 'outage',
    title: 'Scheduled Maintenance in Jonesboro',
    description: 'A brief, planned outage is scheduled for Tuesday between 2 AM and 4 AM for system upgrades.',
    location: 'Jonesboro',
    coordinates: { top: '35%', left: '80%' },
  },
  {
    id: '5',
    type: 'scam',
    title: 'Suspicious Door-to-Door Sales',
    description: 'Reports of individuals impersonating utility workers to gain access to homes. Always ask for official ID.',
    location: 'Pine Bluff',
    coordinates: { top: '75%', left: '52%' },
  },
];
