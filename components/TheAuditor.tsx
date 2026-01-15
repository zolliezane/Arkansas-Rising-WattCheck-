
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Circle, Wand2, Save, X, AlertTriangle, RefreshCw, ScanLine, UploadCloud, FileScan } from 'lucide-react';
import { readMeterFromImage, readBillFromImage } from '../services/geminiService';
import { Reading, Bill } from '../types';

interface TheAuditorProps {
    onAddReading: (reading: Omit<Reading, 'id' | 'usage'>) => void;
    onAddBill: (bill: Omit<Bill, 'id'>) => void;
}

type AuditorTab = 'meter' | 'bill';

// Renamed from MeterSnap, this is the meter scanning part of the component
const MeterScanner: React.FC<{ onAddReading: (reading: Omit<Reading, 'id' | 'usage'>) => void; }> = ({ onAddReading }) => {
    type Stage = 'idle' | 'camera' | 'captured' | 'loading' | 'confirm';
    const [stage, setStage] = useState<Stage>('idle');
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [ocrResult, setOcrResult] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Camera handling logic from original MeterSnap component
    const startCamera = async () => {
        try {
            setError(null);
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setStream(mediaStream);
            setStage('camera');
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Could not access the camera. Please check permissions and try again.");
            setStage('idle');
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };
    
    useEffect(() => {
        return () => { if (stage !== 'camera') stopCamera(); };
    }, [stage]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUrl = canvas.toDataURL('image/jpeg');
            setCapturedImage(dataUrl);
            setStage('captured');
            stopCamera();
        }
    };

    const handleExtract = async () => {
        if (!capturedImage) return;
        setStage('loading');
        setError(null);
        try {
            const blob = await (await fetch(capturedImage)).blob();
            const file = new File([blob], "meter-snapshot.jpg", { type: "image/jpeg" });
            const result = await readMeterFromImage(file);
            setOcrResult(result);
            setStage('confirm');
        } catch (e: any) {
            setError(e.message || "An unknown error occurred during extraction.");
            setStage('captured');
        }
    };
    
    const handleSave = () => {
        const value = parseFloat(ocrResult);
        if (isNaN(value) || value < 0) {
            setError("Invalid reading value. Please enter a positive number.");
            return;
        }
        onAddReading({ date: new Date().toISOString().split('T')[0], value, photoDataUrl: capturedImage });
        handleReset();
    };

    const handleReset = () => {
        stopCamera();
        setStage('idle');
        setCapturedImage(null);
        setOcrResult('');
        setError(null);
    };

    return (
        <div className="mt-6">
             <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">Use your camera to instantly read your electric meter and create a verified record.</p>
            {/* JSX for meter scanning flow */}
            {error && ( <div className="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 my-4" role="alert"><p className="font-bold">Error:</p><p>{error}</p></div> )}
            {stage === 'idle' && ( <button onClick={startCamera} className="w-full flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors"><Camera size={20} className="mr-2" /> Start Camera</button> )}
            {stage === 'camera' && (
                 <div className="space-y-4">
                    <div className="relative w-full bg-black rounded-lg overflow-hidden">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none"><div className="w-3/4 h-1/3 border-4 border-dashed border-accent rounded-lg opacity-75"></div></div>
                    </div>
                    <div className="flex gap-4">
                         <button onClick={handleReset} className="w-1/2 flex items-center justify-center bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 font-bold py-3 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"><X size={20} className="mr-2" /> Cancel</button>
                        <button onClick={handleCapture} className="w-1/2 flex items-center justify-center bg-accent text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-yellow-500 transition-colors"><Circle size={20} className="mr-2" /> Capture</button>
                    </div>
                </div>
            )}
            {(stage === 'captured' || stage === 'loading' || stage === 'confirm') && capturedImage && (
                <div className="space-y-4">
                    <img src={capturedImage} alt="Meter Snapshot" className="rounded-lg w-full" />
                    {stage === 'loading' && <div className="text-center p-4"><svg className="animate-spin h-8 w-8 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p>AI is reading...</p></div>}
                    {stage === 'captured' && (
                        <div className="flex gap-4">
                            <button onClick={handleReset} className="w-1/2 flex items-center justify-center bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 font-bold py-3 px-4 rounded-lg"><RefreshCw size={20} className="mr-2" /> Retake</button>
                            <button onClick={handleExtract} className="w-1/2 flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-lg"><Wand2 size={20} className="mr-2" /> Extract Reading</button>
                        </div>
                    )}
                    {stage === 'confirm' && (
                        <div className="p-4 bg-primary-50 dark:bg-primary-900/30 rounded-lg space-y-4">
                            <label className="block text-sm font-medium">Confirm Reading (kWh)</label>
                            <input type="number" value={ocrResult} onChange={(e) => setOcrResult(e.target.value)} className="w-full text-lg font-bold px-3 py-2 bg-white dark:bg-gray-700 border rounded-md"/>
                            <div className="flex gap-4">
                                <button onClick={() => setStage('captured')} className="w-1/2 flex items-center justify-center bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 font-bold py-3 px-4 rounded-lg"><X size={20} className="mr-2" /> Cancel</button>
                                <button onClick={handleSave} className="w-1/2 flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-lg"><Save size={20} className="mr-2" /> Save Reading</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
    );
};

// The new bill scanning part of the component
const BillScanner: React.FC<{ onAddBill: (bill: Omit<Bill, 'id'>) => void; }> = ({ onAddBill }) => {
    type Stage = 'idle' | 'loading' | 'confirm';
    const [stage, setStage] = useState<Stage>('idle');
    const [billFile, setBillFile] = useState<File | null>(null);
    const [billFileUrl, setBillFileUrl] = useState<string | null>(null);
    const [extractedData, setExtractedData] = useState<Partial<Omit<Bill, 'id'>>>({});
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles && acceptedFiles[0]) {
            const file = acceptedFiles[0];
            setBillFile(file);
            setBillFileUrl(URL.createObjectURL(file));
            setStage('idle');
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false });

    const handleExtract = async () => {
        if (!billFile) return;
        setStage('loading');
        setError(null);
        try {
            const result = await readBillFromImage(billFile);
            setExtractedData({ ...result, fileName: billFile.name });
            setStage('confirm');
        } catch(e: any) {
            setError(e.message || "Failed to extract bill data.");
            setStage('idle');
        }
    };
    
    const handleSave = () => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const billData: Omit<Bill, 'id'> = {
                startDate: extractedData.startDate!,
                endDate: extractedData.endDate!,
                billedKwh: extractedData.billedKwh!,
                amount: extractedData.amount!,
                isEstimated: extractedData.isEstimated ?? false,
                fileName: billFile?.name ?? null,
                fileDataUrl: reader.result as string,
            };
            onAddBill(billData);
            handleReset();
        };
        if (billFile) {
            reader.readAsDataURL(billFile);
        }
    };
    
    const handleReset = () => {
        setStage('idle');
        setBillFile(null);
        setBillFileUrl(null);
        setExtractedData({});
        setError(null);
    };

    const handleFieldChange = (field: keyof Bill, value: string) => {
        setExtractedData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="mt-6">
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">Upload a photo of your utility bill and let AI extract the details for you.</p>
            {error && ( <div className="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 my-4" role="alert"><p className="font-bold">Error:</p><p>{error}</p></div> )}
            
            {!billFileUrl && (
                 <div {...getRootProps()} className={`mt-1 flex justify-center px-6 pt-10 pb-12 border-2 ${isDragActive ? 'border-primary' : 'border-gray-300 dark:border-gray-600'} border-dashed rounded-md cursor-pointer`}>
                    <input {...getInputProps()} />
                    <div className="space-y-1 text-center"><UploadCloud className="mx-auto h-12 w-12 text-gray-400" /><p>Drag & drop a bill image, or click to select</p></div>
                </div>
            )}
            
            {billFileUrl && (
                <div className="space-y-4">
                     <img src={billFileUrl} alt="Bill Preview" className="rounded-lg w-full max-h-96 object-contain" />
                     {stage === 'loading' && <div className="text-center p-4"><svg className="animate-spin h-8 w-8 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p>AI is reading your bill...</p></div>}
                     {stage === 'idle' && (
                        <div className="flex gap-4">
                             <button onClick={handleReset} className="w-1/2 flex items-center justify-center bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 font-bold py-3 px-4 rounded-lg"><RefreshCw size={20} className="mr-2" /> Change File</button>
                             <button onClick={handleExtract} className="w-1/2 flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-lg"><Wand2 size={20} className="mr-2" /> Extract Details</button>
                        </div>
                    )}
                    {stage === 'confirm' && (
                        <div className="p-4 bg-primary-50 dark:bg-primary-900/30 rounded-lg space-y-4">
                            <h3 className="font-bold text-lg">Confirm Extracted Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-sm font-medium">Start Date</label><input type="date" value={extractedData.startDate || ''} onChange={(e) => handleFieldChange('startDate', e.target.value)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-700"/></div>
                                <div><label className="block text-sm font-medium">End Date</label><input type="date" value={extractedData.endDate || ''} onChange={(e) => handleFieldChange('endDate', e.target.value)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-700"/></div>
                                <div><label className="block text-sm font-medium">Billed (kWh)</label><input type="number" value={extractedData.billedKwh || ''} onChange={(e) => handleFieldChange('billedKwh', e.target.value)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-700"/></div>
                                <div><label className="block text-sm font-medium">Amount ($)</label><input type="number" value={extractedData.amount || ''} onChange={(e) => handleFieldChange('amount', e.target.value)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-700"/></div>
                            </div>
                            <div className="flex items-center"><input type="checkbox" id="is-estimated" checked={extractedData.isEstimated || false} onChange={e => handleFieldChange('isEstimated', e.target.checked.toString())} className="h-4 w-4 rounded" /><label htmlFor="is-estimated" className="ml-2">This was an estimated bill</label></div>
                            <div className="flex gap-4">
                                <button onClick={() => setStage('idle')} className="w-1/2 flex items-center justify-center bg-gray-200 dark:bg-gray-600 font-bold py-3 px-4 rounded-lg"><X size={20} className="mr-2" /> Cancel</button>
                                <button onClick={handleSave} className="w-1/2 flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-lg"><Save size={20} className="mr-2" /> Save Bill</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const TheAuditor: React.FC<TheAuditorProps> = ({ onAddReading, onAddBill }) => {
    const [activeTab, setActiveTab] = useState<AuditorTab>('meter');
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2 flex items-center justify-center">
                <ScanLine className="mr-2 text-primary" /> The Auditor
            </h2>
            <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex justify-center space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('meter')} className={`${activeTab === 'meter' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm`}>
                        <Camera className="mr-2" /> Scan Meter
                    </button>
                    <button onClick={() => setActiveTab('bill')} className={`${activeTab === 'bill' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm`}>
                       <FileScan className="mr-2" /> Scan Bill
                    </button>
                </nav>
            </div>
            {activeTab === 'meter' ? <MeterScanner onAddReading={onAddReading} /> : <BillScanner onAddBill={onAddBill} />}
        </div>
    );
};

export default TheAuditor;
