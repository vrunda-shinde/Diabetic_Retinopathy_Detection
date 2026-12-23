// Replace the import line with this complete import
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { 
  Activity, Brain, Eye, Heart, Shield, Microscope, Info, Upload, 
  FileText, BarChart3, History, BookOpen, Database, CheckCircle 
} from 'lucide-react';
import EnhancedImageUpload from './components/EnhancedImageUpload';
import EnhancedResults from './components/EnhancedResults';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import PredictionHistory from './components/PredictionHistory';
import DRStageGuide from './components/DRStageGuide';
import Background from './components/Background';

function App() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  const stats = [
    { label: 'Accuracy', value: '92.4%', icon: <Activity className="w-4 h-4" /> },
    { label: 'AUC Score', value: '0.971', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Inference', value: '<200ms', icon: <Eye className="w-4 h-4" /> },
    { label: 'Images', value: '88.7K+', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen relative">
      <Background />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid rgba(79, 70, 229, 0.3)',
          },
        }}
      />
      
      {/* Navigation */}
      <nav className="relative z-20 bg-black/40 backdrop-blur-md border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg">
                <Eye className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                RetinaAI Pro
              </span>
              <span className="hidden md:inline-block text-xs px-2 py-1 bg-indigo-600/30 rounded-full text-indigo-300 ml-2">
                Clinical Grade
              </span>
            </div>
            {/* Add floating animated elements */}
<div className="fixed bottom-10 right-10 z-20">
  <div className="relative">
    <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-75"></div>
    <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full p-3 shadow-lg">
      <Brain className="w-6 h-6 text-white animate-rotate" />
    </div>
  </div>
</div>
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'upload'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Diagnosis</span>
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'analytics'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'history'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </button>
              <button
                onClick={() => setActiveTab('guide')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'guide'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">DR Guide</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto py-8 px-4 sm:py-12 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-12">
                <motion.h1 
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="text-4xl md:text-6xl font-bold mb-4"
                >
                  <span className="bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent">
                    Detect Retinopathy
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    With Precision AI
                  </span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg text-gray-300 max-w-2xl mx-auto"
                >
                  Upload a fundus retina image for instant diabetic retinopathy staging with AI-generated clinical reports
                </motion.p>
              </div>

              <div className="flex justify-center gap-6 mb-12 flex-wrap">
                {stats.map((stat, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + idx * 0.1 }}
                    className="bg-white/5 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/10"
                  >
                    <div className="flex items-center gap-2 text-indigo-400">
                      {stat.icon}
                      <span className="text-2xl font-bold text-white">{stat.value}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
              
              <EnhancedImageUpload 
                setPrediction={setPrediction}
                setLoading={setLoading}
                loading={loading}
              />
              
              {prediction && (
                <EnhancedResults 
                  prediction={prediction}
                  setPrediction={setPrediction}
                />
              )}
            </motion.div>
          )}
          
          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AnalyticsDashboard />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PredictionHistory />
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div
              key="guide"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <DRStageGuide />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 text-center py-6 text-gray-500 text-sm border-t border-white/10 mt-12">
        <p>© 2024 RetinaAI Pro | AI-Powered Diabetic Retinopathy Detection | Clinical Decision Support System</p>
      </footer>
    </div>
  );
}

export default App;