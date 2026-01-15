
import React, { useState, useEffect, useRef } from 'react';
import { Bill } from '../types';
import { FileText, Plus, Pencil, Trash2, X, Paperclip, File, FileUp } from 'lucide-react';

interface ManageBillsProps {
  bills: Bill[];
  onAddBill: (bill: Omit<Bill, 'id'>) => void;
  onUpdateBill: (bill: Bill) => void;
  onDeleteBill: (id: string) => void;
  onAddMultipleBills: (bills: Omit<Bill, 'id'>[]) => void;
}

const BillFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bill: any) => void;
  billToEdit: Bill | null;
}> = ({ isOpen, onClose, onSubmit, billToEdit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [billedKwh, setBilledKwh] = useState('');
  const [amount, setAmount] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [isEstimated, setIsEstimated] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
        if (billToEdit) {
          setStartDate(billToEdit.startDate);
          setEndDate(billToEdit.endDate);
          setBilledKwh(billToEdit.billedKwh.toString());
          setAmount(billToEdit.amount.toString());
          setFileName(billToEdit.fileName);
          setFileDataUrl(billToEdit.fileDataUrl);
          setIsEstimated(billToEdit.isEstimated ?? false);
        } else {
          setStartDate('');
          setEndDate('');
          setBilledKwh('');
          setAmount('');
          setFileName(null);
          setFileDataUrl(null);
          setIsEstimated(false);
        }
        setError(''); // Clear errors when modal opens
    }
  }, [billToEdit, isOpen]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setFileName(file.name);
        setFileDataUrl(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = () => {
    setFileName(null);
    setFileDataUrl(null);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !billedKwh || !amount) {
      setError('All fields are required.');
      return;
    }
    const kwhValue = parseFloat(billedKwh);
    const amountValue = parseFloat(amount);
    if (isNaN(kwhValue) || kwhValue < 0 || isNaN(amountValue) || amountValue < 0) {
      setError('Please enter valid, positive numbers for kWh and amount.');
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      setError('Start date must be before end date.');
      return;
    }
    
    const billData = { startDate, endDate, billedKwh: kwhValue, amount: amountValue, fileName, fileDataUrl, isEstimated };
    if (billToEdit) {
      onSubmit({ ...billToEdit, ...billData });
    } else {
      onSubmit(billData);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-lg m-4 max-h-screen overflow-y-auto">
         <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
                <FileText className="mr-2 text-accent" /> {billToEdit ? 'Edit' : 'Add New'} Bill
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"><X /></button>
        </div>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Billing Start Date</label>
                    <input type="date" id="start-date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required />
                </div>
                <div>
                    <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Billing End Date</label>
                    <input type="date" id="end-date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required />
                </div>
            </div>
            <div>
                <label htmlFor="billed-kwh" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Billed Usage (kWh)</label>
                <input type="number" id="billed-kwh" value={billedKwh} onChange={(e) => setBilledKwh(e.target.value)} placeholder="e.g., 350" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required min="0" step="0.01" />
            </div>
            <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Bill Amount ($)</label>
                <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g., 54.00" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required min="0" step="0.01" />
            </div>
             <div className="flex items-center">
                <input
                    id="is-estimated"
                    name="is-estimated"
                    type="checkbox"
                    checked={isEstimated}
                    onChange={(e) => setIsEstimated(e.target.checked)}
                    className="h-4 w-4 text-primary focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <label htmlFor="is-estimated" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">This is an estimated bill</label>
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Bill Attachment (Optional)</label>
                 {fileName ? (
                     <div className="mt-2 flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded-md">
                         <div className="flex items-center text-sm">
                            <File size={16} className="text-gray-500 mr-2" />
                            <span className="text-gray-700 dark:text-gray-200 truncate">{fileName}</span>
                         </div>
                         <button type="button" onClick={removeFile} className="text-red-500 hover:text-red-700">
                             <X size={16} />
                         </button>
                     </div>
                 ) : (
                    <div className="mt-1">
                        <label htmlFor="bill-upload" className="relative cursor-pointer bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-sm font-medium text-gray-700 dark:text-gray-300 inline-flex items-center">
                            <Paperclip size={16} className="mr-2" />
                            <span>Attach File</span>
                            <input id="bill-upload" name="bill-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,application/pdf" />
                        </label>
                    </div>
                 )}
            </div>
          <div className="flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">Cancel</button>
            <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700">{billToEdit ? 'Save Changes' : 'Add Bill'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};


const ManageBills: React.FC<ManageBillsProps> = ({ bills, onAddBill, onUpdateBill, onDeleteBill, onAddMultipleBills }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [billToEdit, setBillToEdit] = useState<Bill | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleOpenAddModal = () => {
        setBillToEdit(null);
        setIsModalOpen(true);
    };
    
    const handleOpenEditModal = (bill: Bill) => {
        setBillToEdit(bill);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this bill?')) {
            onDeleteBill(id);
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            try {
                const lines = text.split(/\r\n|\n/).filter(line => line.trim() !== '');
                if (lines.length < 2) {
                    alert("CSV file is empty or contains only a header.");
                    return;
                }
                const newBills: Omit<Bill, 'id'>[] = [];
                const headers = lines[0].split(',').map(h => h.trim());
                
                const requiredHeaders = ['startDate', 'endDate', 'billedKwh', 'amount'];
                if (!requiredHeaders.every(h => headers.includes(h))) {
                    alert(`Invalid CSV format. Header must contain '${requiredHeaders.join("', '")}'. The 'isEstimated' column is optional.`);
                    return;
                }

                const startDateIndex = headers.indexOf('startDate');
                const endDateIndex = headers.indexOf('endDate');
                const billedKwhIndex = headers.indexOf('billedKwh');
                const amountIndex = headers.indexOf('amount');
                const isEstimatedIndex = headers.indexOf('isEstimated');


                for (let i = 1; i < lines.length; i++) {
                    const parts = lines[i].split(',');
                    if (parts.length < headers.length) continue;

                    const startDateStr = parts[startDateIndex]?.trim();
                    const endDateStr = parts[endDateIndex]?.trim();
                    const billedKwhStr = parts[billedKwhIndex]?.trim();
                    const amountStr = parts[amountIndex]?.trim();
                    const isEstimatedStr = isEstimatedIndex > -1 ? parts[isEstimatedIndex]?.trim().toLowerCase() : 'false';
                    const isEstimated = isEstimatedStr === 'true' || isEstimatedStr === '1';


                    const startDate = new Date(startDateStr);
                    const endDate = new Date(endDateStr);
                    const billedKwh = parseFloat(billedKwhStr);
                    const amount = parseFloat(amountStr);

                    if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime()) && startDate < endDate && !isNaN(billedKwh) && billedKwh >= 0 && !isNaN(amount) && amount >= 0) {
                        newBills.push({ 
                            startDate: startDate.toISOString().split('T')[0], 
                            endDate: endDate.toISOString().split('T')[0], 
                            billedKwh, 
                            amount,
                            fileName: null,
                            fileDataUrl: null,
                            isEstimated
                        });
                    } else {
                        console.warn(`Skipping invalid line: ${lines[i]}`);
                    }
                }

                if (newBills.length > 0) {
                    onAddMultipleBills(newBills);
                    alert(`${newBills.length} new bills imported successfully!`);
                } else {
                    alert("Could not find any valid bills in the file. Please check the data format.");
                }
            } catch (error) {
                console.error("Failed to parse CSV file", error);
                alert("An error occurred while parsing the file. Please check the file format and try again.");
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <div className="flex flex-wrap gap-4 justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Bills</h2>
        <div className="flex gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".csv" />
            <button onClick={handleImportClick} className="flex items-center bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors">
                <FileUp size={20} className="mr-2" /> Import from CSV
            </button>
            <button onClick={handleOpenAddModal} className="flex items-center bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors">
                <Plus size={20} className="mr-2" /> Add Bill
            </button>
        </div>
      </div>
      
      <BillFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={billToEdit ? onUpdateBill : onAddBill}
        billToEdit={billToEdit}
      />

      <div className="mt-6 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                        <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-0">Billing Period</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Billed (kWh)</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Amount</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Attachment</th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-0"><span className="sr-only">Edit</span></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {bills.map((bill) => (
                        <tr key={bill.id}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-0">{new Date(bill.startDate).toLocaleDateString()} - {new Date(bill.endDate).toLocaleDateString()} {bill.isEstimated && <span className="ml-2 text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-yellow-600 bg-yellow-200">Est.</span>}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{bill.billedKwh.toLocaleString()}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">${bill.amount.toFixed(2)}</td>
                             <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                {bill.fileDataUrl && bill.fileName ? (
                                    <a 
                                        href={bill.fileDataUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        download={bill.fileName}
                                        className="inline-flex items-center text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300"
                                    >
                                        <Paperclip size={14} className="mr-1"/> 
                                        View
                                    </a>
                                ) : (
                                    <span className="text-gray-400 dark:text-gray-500">-</span>
                                )}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                                <button onClick={() => handleOpenEditModal(bill)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200"><Pencil size={18} className="inline mr-3"/></button>
                                <button onClick={() => handleDelete(bill.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200"><Trash2 size={18} className="inline"/></button>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ManageBills;
