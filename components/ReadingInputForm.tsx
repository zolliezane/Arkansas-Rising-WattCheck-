
import React, { useState, useEffect, useRef } from 'react';
import { Reading } from '../types';
import { Camera, Zap, Plus, Pencil, Trash2, X, FileUp } from 'lucide-react';

interface ManageReadingsProps {
  readings: Reading[];
  onAddReading: (reading: Omit<Reading, 'id' | 'usage'>) => void;
  onUpdateReading: (reading: Reading) => void;
  onDeleteReading: (id: string) => void;
  onAddMultipleReadings: (readings: Omit<Reading, 'id' | 'usage' | 'photoDataUrl'>[]) => void;
}

const ReadingFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reading: any) => void;
  readingToEdit: Reading | null;
}> = ({ isOpen, onClose, onSubmit, readingToEdit }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [value, setValue] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (readingToEdit) {
      setDate(readingToEdit.date);
      setValue(readingToEdit.value.toString());
      setPhotoDataUrl(readingToEdit.photoDataUrl);
    } else {
      setDate(new Date().toISOString().split('T')[0]);
      setValue('');
      setPhotoDataUrl(null);
    }
  }, [readingToEdit, isOpen]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!date || !value) {
      setError('Date and kWh value are required.');
      return;
    }
    const readingValue = parseInt(value, 10);
    if (isNaN(readingValue) || readingValue < 0) {
      setError('Please enter a valid, positive kWh value.');
      return;
    }

    if (readingToEdit) {
      onSubmit({ ...readingToEdit, date, value: readingValue, photoDataUrl });
    } else {
      onSubmit({ date, value: readingValue, photoDataUrl });
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-lg m-4 max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
                <Zap className="mr-2 text-accent" /> {readingToEdit ? 'Edit' : 'Add New'} Meter Reading
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"><X /></button>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reading Date</label>
            <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required />
          </div>
          <div>
            <label htmlFor="kwh" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Meter Reading (kWh)</label>
            <input type="number" id="kwh" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g., 12345" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm" required min="0" />
          </div>
           <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              {photoDataUrl ? (
                <img src={photoDataUrl} alt="Meter preview" className="mx-auto h-32 w-auto object-cover rounded-md"/>
              ) : (
                <Camera className="mx-auto h-12 w-12 text-gray-400" />
              )}
              <div className="flex text-sm text-gray-600 dark:text-gray-400">
                <label
                  htmlFor="file-upload"
                  className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-accent-600 hover:text-accent-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-accent-500"
                >
                  <span>{photoDataUrl ? 'Change photo' : 'Upload a photo'}</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handlePhotoChange} />
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-500">Optional: a photo for verification</p>
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">Cancel</button>
            <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700">{readingToEdit ? 'Save Changes' : 'Add Reading'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};


const ManageReadings: React.FC<ManageReadingsProps> = ({ readings, onAddReading, onUpdateReading, onDeleteReading, onAddMultipleReadings }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [readingToEdit, setReadingToEdit] = useState<Reading | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenAddModal = () => {
    setReadingToEdit(null);
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (reading: Reading) => {
    setReadingToEdit(reading);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this reading? This may affect usage calculations.')) {
        onDeleteReading(id);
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
            const newReadings: Omit<Reading, 'id' | 'usage' | 'photoDataUrl'>[] = [];
            
            // Start from 1 to skip header
            for (let i = 1; i < lines.length; i++) {
                const parts = lines[i].split(',');
                if (parts.length < 2) continue; // Skip malformed lines

                const dateStr = parts[0].trim();
                const valueStr = parts[1].trim();
                const date = new Date(dateStr);
                const value = parseInt(valueStr, 10);
                
                // Basic validation
                if (!isNaN(date.getTime()) && !isNaN(value) && value >= 0) {
                    newReadings.push({ date: date.toISOString().split('T')[0], value });
                } else {
                    console.warn(`Skipping invalid line: ${lines[i]}`);
                }
            }
            if (newReadings.length > 0) {
                onAddMultipleReadings(newReadings);
                alert(`${newReadings.length} new readings imported successfully!`);
            } else {
                alert("Could not find any valid readings in the file. Please ensure the format is 'Date,Reading (kWh)' with a header row.");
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
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Meter Readings</h2>
        <div className="flex gap-2">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".csv" />
            <button onClick={handleImportClick} className="flex items-center bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors">
                <FileUp size={20} className="mr-2" /> Import from CSV
            </button>
            <button onClick={handleOpenAddModal} className="flex items-center bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors">
            <Plus size={20} className="mr-2" /> Add Reading
            </button>
        </div>
      </div>
      
      <ReadingFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={readingToEdit ? onUpdateReading : onAddReading}
        readingToEdit={readingToEdit}
      />

      <div className="mt-6 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                        <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-0">Date</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Reading (kWh)</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Usage (kWh)</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Photo</th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-0"><span className="sr-only">Edit</span></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {readings.length > 0 ? readings.map((reading) => (
                        <tr key={reading.id}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-0">{new Date(reading.date).toLocaleDateString()}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{reading.value.toLocaleString()}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{reading.usage > 0 ? reading.usage.toLocaleString() : '-'}</td>
                             <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                {reading.photoDataUrl ? (
                                    <a href={reading.photoDataUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300">
                                        View
                                    </a>
                                ) : (
                                    '-'
                                )}
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                                <button onClick={() => handleOpenEditModal(reading)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200"><Pencil size={18} className="inline mr-3"/></button>
                                <button onClick={() => handleDelete(reading.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200"><Trash2 size={18} className="inline"/></button>
                            </td>
                        </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No readings yet. Add your first reading or import data to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ManageReadings;
