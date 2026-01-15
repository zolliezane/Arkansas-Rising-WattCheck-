
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { editImage } from '../services/geminiService';
import { UploadCloud, Wand2, Download, RefreshCw, AlertTriangle } from 'lucide-react';

const ImageEditor: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<File | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles && acceptedFiles[0]) {
            const file = acceptedFiles[0];
            setOriginalImage(file);
            setOriginalImageUrl(URL.createObjectURL(file));
            setEditedImageUrl(null);
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.gif'] },
        multiple: false,
    });

    const handleGenerate = async () => {
        if (!originalImage || !prompt) {
            setError("Please upload an image and enter a prompt.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setEditedImageUrl(null);

        try {
            const resultUrl = await editImage(originalImage, prompt);
            setEditedImageUrl(resultUrl);
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleReset = () => {
        setOriginalImage(null);
        setOriginalImageUrl(null);
        setEditedImageUrl(null);
        setPrompt('');
        setError(null);
        setIsLoading(false);
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                <Wand2 className="mr-2 text-accent" /> AI Image Editor
            </h2>
            
            {!originalImageUrl ? (
                <div {...getRootProps()} className={`mt-1 flex justify-center px-6 pt-10 pb-12 border-2 ${isDragActive ? 'border-primary' : 'border-gray-300 dark:border-gray-600'} border-dashed rounded-md cursor-pointer`}>
                    <input {...getInputProps()} />
                    <div className="space-y-1 text-center">
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 dark:text-gray-400">
                            <p className="relative bg-white dark:bg-gray-800 rounded-md font-medium text-primary hover:text-primary-700 focus-within:outline-none">
                                <span>Upload a file</span>
                            </p>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold mb-2">Original Image</h3>
                            <img src={originalImageUrl} alt="Original" className="rounded-lg shadow-md max-h-96 mx-auto" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg font-semibold mb-2">Edited Image</h3>
                            <div className="w-full aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg shadow-md flex items-center justify-center">
                                {isLoading ? (
                                    <div className="flex flex-col items-center">
                                        <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Editing in progress...</p>
                                    </div>
                                ) : editedImageUrl ? (
                                    <img src={editedImageUrl} alt="Edited" className="rounded-lg shadow-md max-h-96 mx-auto" />
                                ) : (
                                    <p className="text-gray-500 dark:text-gray-400">Your edited image will appear here</p>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {error && (
                        <div className="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4" role="alert">
                           <div className="flex">
                                <div className="py-1"><AlertTriangle className="h-5 w-5 text-red-500 mr-3"/></div>
                                <div>
                                    <p className="font-bold">Error</p>
                                    <p className="text-sm">{error}</p>
                                </div>
                           </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Edit Prompt</label>
                            <input
                                type="text"
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., Add a retro filter"
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                             <button
                                onClick={handleGenerate}
                                disabled={isLoading || !prompt}
                                className="w-full flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-300 dark:disabled:bg-primary-800 disabled:cursor-not-allowed"
                            >
                                <Wand2 className="mr-2 -ml-1 h-5 w-5" />
                                {isLoading ? 'Generating...' : 'Generate Edit'}
                            </button>
                            {editedImageUrl && (
                                <a
                                    href={editedImageUrl}
                                    download="edited-image.png"
                                    className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                                >
                                    <Download className="mr-2 -ml-1 h-5 w-5" />
                                    Download
                                </a>
                            )}
                            <button
                                onClick={handleReset}
                                className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                            >
                                <RefreshCw className="mr-2 -ml-1 h-5 w-5" />
                                Start Over
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageEditor;
