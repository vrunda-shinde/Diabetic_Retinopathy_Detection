import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, X, Eye, Camera, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const EnhancedImageUpload = ({ setPrediction, setLoading, loading }) => {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [backendError, setBackendError] = useState(false);
  
  // Check backend health before upload
  const checkBackendHealth = useCallback(async () => {
    try {
      await axios.get('http://localhost:5000/health', { timeout: 5000 });
      setBackendError(false);
      return true;
    } catch (error) {
      console.error('Backend not reachable:', error);
      setBackendError(true);
      toast.error('Backend server is not running. Please start it with: python app.py');
      return false;
    }
  }, []);
  
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    
    // Check if backend is running first
    const isBackendRunning = await checkBackendHealth();
    if (!isBackendRunning) {
      return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large! Maximum size is 10MB');
      return;
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    // Store the actual file object
    setUploadedFile(file);
    
    // Create preview
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setFileName(file.name);
    setUploadProgress(0);
    setLoading(true);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);
      
      const response = await axios.post('http://localhost:5000/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000 // Increased timeout to 60 seconds
      });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (response.data.success) {
        setPrediction({ 
          ...response.data, 
          uploadedImage: preview, 
          fileName: file.name,
          uploadedFile: file
        });
        toast.success('Analysis complete! Saved to history.');
      } else {
        toast.error('Analysis failed. Please try again.');
      }
    } catch (error) {
      console.error('Prediction error:', error);
      clearInterval();
      
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timeout. Backend might be busy. Please try again.');
      } else if (error.response) {
        toast.error(error.response.data?.error || 'Server error. Please try again.');
      } else if (error.code === 'ERR_NETWORK') {
        toast.error('Cannot connect to backend. Make sure it\'s running on port 5000');
        setBackendError(true);
      } else {
        toast.error('Network error. Check if backend is running.');
      }
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  }, [setPrediction, setLoading, checkBackendHealth]);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxFiles: 1,
    onDropRejected: (rejections) => {
      const error = rejections[0]?.errors[0]?.code;
      if (error === 'file-too-large') {
        toast.error('File too large! Maximum size is 10MB');
      } else if (error === 'file-invalid-type') {
        toast.error('Please upload a valid image (JPG, PNG)');
      } else {
        toast.error('Invalid file. Please try again.');
      }
    }
  });
  
  const clearPreview = () => {
    URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileName(null);
    setPrediction(null);
    setUploadProgress(0);
    setUploadedFile(null);
  };
  
  return (
    <div className="max-w-4xl mx-auto">
      {/* Backend Error Warning */}
      {backendError && (
        <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-center">
          <div className="flex items-center justify-center gap-2 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Backend not connected!</span>
          </div>
          <p className="text-red-300 text-sm mt-1">
            Please start the backend server: cd backend &amp;&amp; python app.py
          </p>
        </div>
      )}
      
      <AnimatePresence mode="wait">
        {!previewUrl ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <div
              {...getRootProps()}
              className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
                ${isDragActive 
                  ? 'border-indigo-500 bg-indigo-500/10 scale-105' 
                  : 'border-gray-600/50 bg-white/10 backdrop-blur-sm hover:border-indigo-400 hover:bg-white/20'
                }`}
            >
              <input {...getInputProps()} />
              
              <div className="p-12 md:p-16 text-center">
                {loading ? (
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-500 border-t-transparent"></div>
                      <Camera className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-400 w-6 h-6" />
                    </div>
                    <p className="mt-4 text-white text-lg font-medium">Analyzing retinal image...</p>
                    <p className="text-gray-300 text-sm">Our AI is examining the image for DR indicators</p>
                  </div>
                ) : (
                  <div>
                    <div className="mx-auto w-24 h-24 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-6">
                      <Upload className="w-12 h-12 text-indigo-400" />
                    </div>
                    <h3 className="text-2xl font-semibold text-white mb-2">
                      {isDragActive ? 'Drop your image here' : 'Upload Retinal Image'}
                    </h3>
                    <p className="text-gray-300 mb-4">
                      Drag & drop or click to select a retinal fundus image
                    </p>
                    <div className="flex justify-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">✓ JPG, PNG</span>
                      <span className="flex items-center gap-1">✓ Max 10MB</span>
                      <span className="flex items-center gap-1">✓ High quality</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg font-semibold flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-indigo-400" />
                Uploaded Image
              </h3>
              <button
                onClick={clearPreview}
                className="text-gray-400 hover:text-white transition p-1 rounded-full hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex gap-6 flex-wrap md:flex-nowrap">
              <div className="relative group">
                <img
                  src={previewUrl}
                  alt="Retina preview"
                  className="w-48 h-48 object-cover rounded-xl shadow-lg border-2 border-indigo-500/50"
                />
                <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <Eye className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                <p className="text-white font-medium">{fileName}</p>
                <p className="text-gray-300 text-sm mt-1">Image ready for analysis</p>
                
                {loading && (
                  <div className="mt-4">
                    <div className="flex items-center gap-2 text-indigo-300 mb-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-400 border-t-transparent"></div>
                      <span>Processing...</span>
                      <span className="text-sm">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5">
                      <div 
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                
                {!loading && (
                  <div className="mt-4 flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Image uploaded successfully</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnhancedImageUpload;