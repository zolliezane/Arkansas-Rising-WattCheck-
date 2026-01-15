
import React from 'react';
import { Gavel, Snowflake, FileWarning, UserCheck, Phone, Sun } from 'lucide-react';

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
            {icon}
            <span className="ml-3">{title}</span>
        </h3>
        <div className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-400">{children}</div>
    </div>
);


const RightsGuide: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center justify-center">
                    <Gavel className="mr-3 text-primary" />
                    Arkansas Consumer Rights Guide
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">A simplified guide to your rights as an Arkansas utility customer. This is for informational purposes and is not legal advice. Always refer to the official rules from the Arkansas Public Service Commission (PSC).</p>
            </div>
            
            <InfoCard icon={<FileWarning className="text-orange-500" />} title="Estimated Billing (PSC Rule 5.08)">
                <p>Utilities generally cannot use an estimated reading to bill you for more than <strong>two consecutive months</strong>.</p>
                <p>If you receive a third estimated bill in a row, you have the right to request that the company obtain an actual meter reading.</p>
                <p><strong>Action:</strong> If the app flags this, you can contact your utility to schedule a reading. If they don't comply, you can file a complaint with the PSC.</p>
            </InfoCard>

            <InfoCard icon={<Snowflake className="text-blue-500" />} title="Cold Weather Rule (PSC Rule 6.15)">
                <p>Your electricity service <strong>cannot be disconnected</strong> for non-payment if the National Weather Service predicts the temperature will drop to <strong>32°F or below</strong> during the following 24-hour period.</p>
                <p>This protection is automatic and applies to all residential customers.</p>
                <p><strong>Action:</strong> The app will create a 'Legal Alert' on your dashboard when this rule is in effect.</p>
            </InfoCard>
            
            <InfoCard icon={<Sun className="text-yellow-500" />} title="Hot Weather Rule (Seniors/Disabled)">
                 <p>For customers who are 65+ or disabled (and have provided proof to the utility), service <strong>cannot be disconnected</strong> when the NWS predicts a heat index of <strong>95°F or higher</strong> in the next 24 hours.</p>
                 <p><strong>Action:</strong> Ensure your utility company has your age or disability status on file to be protected by this rule.</p>
            </InfoCard>

            <InfoCard icon={<UserCheck className="text-green-500" />} title="Extended Due Dates">
                <p>If you are 65 or older, or receive Social Security disability income, you have the right to request an "extended due date".</p>
                <p>This can help align your bill's due date with the arrival of your monthly income, helping to avoid late fees.</p>
                <p><strong>Action:</strong> Contact your utility's customer service department to request this arrangement.</p>
            </InfoCard>
            
             <InfoCard icon={<Phone className="text-red-500" />} title="Scam Protection">
                <p>Utility companies will <strong>never</strong> demand immediate payment over the phone using a gift card, cryptocurrency, or wire transfer.</p>
                <p>They will also never threaten immediate disconnection if you don't pay within minutes. You will always receive prior written notice.</p>
                <p><strong>Action:</strong> If you receive a suspicious call, hang up immediately. Do not provide any personal information. Contact your utility directly using the number on your bill, and report the scam to the Arkansas Attorney General's office.</p>
            </InfoCard>
        </div>
    );
};

export default RightsGuide;
