import React, { useState, useEffect } from 'react';
import { History, Download, Trash2, Eye, Calendar, Activity, RefreshCw } from 'lucide-react';

const PredictionHistory = () => {
  const [predictions, setPredictions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [refreshKey, setRefreshKey] = useState(0);

  // Load predictions from localStorage
  const loadPredictions = () => {
    const savedPredictions = localStorage.getItem('dr_predictions');
    if (savedPredictions) {
      const parsed = JSON.parse(savedPredictions);
      setPredictions(parsed);
      console.log('📊 Loaded predictions:', parsed.length);
    } else {
      // Sample data for demo
      const samplePredictions = [
        { id: 1, date: '2024-04-16 14:30:00', imageName: 'retina_001.jpg', diagnosis: 'No DR', confidence: 94.2, confidencePercentage: '94.2%', severity: 'Normal', patientName: 'Demo Patient', recommendation: 'Regular eye checkup in 12 months' },
        { id: 2, date: '2024-04-16 10:15:00', imageName: 'retina_002.jpg', diagnosis: 'Mild NPDR', confidence: 78.5, confidencePercentage: '78.5%', severity: 'Mild', patientName: 'Demo Patient', recommendation: 'Schedule eye exam in 6 months' },
        { id: 3, date: '2024-04-15 16:45:00', imageName: 'retina_003.jpg', diagnosis: 'Moderate NPDR', confidence: 87.3, confidencePercentage: '87.3%', severity: 'Moderate', patientName: 'Demo Patient', recommendation: 'Consult ophthalmologist within 3 months' }
      ];
      setPredictions(samplePredictions);
      localStorage.setItem('dr_predictions', JSON.stringify(samplePredictions));
    }
  };

  useEffect(() => {
    loadPredictions();
    
    // Listen for storage events (if multiple tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'dr_predictions') {
        loadPredictions();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshKey]);

  const getSeverityColor = (severity) => {
    const colors = {
      'Normal': 'text-green-400 bg-green-400/10',
      'Mild': 'text-yellow-400 bg-yellow-400/10',
      'Moderate': 'text-orange-400 bg-orange-400/10',
      'Severe': 'text-red-400 bg-red-400/10',
      'Proliferative': 'text-purple-400 bg-purple-400/10'
    };
    return colors[severity] || 'text-gray-400 bg-gray-400/10';
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all prediction history?')) {
      localStorage.removeItem('dr_predictions');
      setPredictions([]);
      setRefreshKey(prev => prev + 1);
    }
  };

  const exportHistory = () => {
    const data = JSON.stringify(predictions, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr_predictions_${new Date().toISOString().slice(0,19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const refreshHistory = () => {
    loadPredictions();
    setRefreshKey(prev => prev + 1);
  };

  const filteredPredictions = filter === 'all' 
    ? predictions 
    : predictions.filter(p => p.severity?.toLowerCase() === filter.toLowerCase());

  const stats = {
    total: predictions.length,
    normal: predictions.filter(p => p.severity === 'Normal').length,
    mild: predictions.filter(p => p.severity === 'Mild').length,
    moderate: predictions.filter(p => p.severity === 'Moderate').length,
    severe: predictions.filter(p => p.severity === 'Severe').length,
    proliferative: predictions.filter(p => p.severity === 'Proliferative').length
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-black/30 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-3">
            <History className="w-8 h-8 text-indigo-400" />
            <h2 className="text-2xl font-bold text-white">Prediction History</h2>
          </div>
          <div className="flex gap-3">
            <button
              onClick={refreshHistory}
              className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg transition flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={exportHistory}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={clearHistory}
              className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total</p>
          </div>
          <div className="bg-green-500/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{stats.normal}</p>
            <p className="text-xs text-gray-400">Normal</p>
          </div>
          <div className="bg-yellow-500/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-yellow-400">{stats.mild}</p>
            <p className="text-xs text-gray-400">Mild</p>
          </div>
          <div className="bg-orange-500/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-orange-400">{stats.moderate}</p>
            <p className="text-xs text-gray-400">Moderate</p>
          </div>
          <div className="bg-red-500/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-red-400">{stats.severe + stats.proliferative}</p>
            <p className="text-xs text-gray-400">Severe+</p>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setFilter('normal')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'normal' ? 'bg-green-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            Normal ({stats.normal})
          </button>
          <button
            onClick={() => setFilter('mild')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'mild' ? 'bg-yellow-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            Mild ({stats.mild})
          </button>
          <button
            onClick={() => setFilter('moderate')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'moderate' ? 'bg-orange-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            Moderate ({stats.moderate})
          </button>
          <button
            onClick={() => setFilter('severe')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'severe' ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            Severe ({stats.severe})
          </button>
          <button
            onClick={() => setFilter('proliferative')}
            className={`px-3 py-1 rounded-full text-sm transition ${filter === 'proliferative' ? 'bg-purple-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}
          >
            Proliferative ({stats.proliferative})
          </button>
        </div>

        {/* History Table */}
        {filteredPredictions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">ID</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Date & Time</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Patient Name</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Diagnosis</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Confidence</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Severity</th>
                 </tr>
              </thead>
              <tbody>
                {filteredPredictions.map((pred) => (
                  <tr key={pred.id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="py-3 px-4 text-white">{pred.id}</td>
                    <td className="py-3 px-4 text-gray-300 text-sm">{pred.date}</td>
                    <td className="py-3 px-4 text-gray-300">{pred.patientName || 'Guest'}</td>
                    <td className="py-3 px-4 text-white">{pred.diagnosis}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-white/10 rounded-full h-1.5">
                          <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${pred.confidence || 0}%` }} />
                        </div>
                        <span className="text-white text-sm">{pred.confidencePercentage || `${pred.confidence}%`}</span>
                      </div>
                     </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${getSeverityColor(pred.severity)}`}>
                        {pred.severity}
                      </span>
                     </td>
                   </tr>
                ))}
              </tbody>
             </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400">No predictions yet</p>
            <p className="text-gray-500 text-sm mt-2">Upload an image to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionHistory;