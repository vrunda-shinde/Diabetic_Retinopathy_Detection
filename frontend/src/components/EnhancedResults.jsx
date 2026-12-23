import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Printer, Share2, Activity, Brain, Heart, Eye, FileText, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { generatePDFReceipt } from './PDFReceipt';
import toast from 'react-hot-toast';

// Helper function to save prediction to history
const saveToHistory = (prediction, imageFile, patientName) => {
  try {
    // Get existing history
    const existingHistory = localStorage.getItem('dr_predictions');
    let history = existingHistory ? JSON.parse(existingHistory) : [];
    
    // Create new prediction record
    const newRecord = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      imageName: imageFile?.name || 'uploaded_image.jpg',
      diagnosis: prediction.prediction.class,
      confidence: prediction.prediction.confidence,
      confidencePercentage: prediction.prediction.confidence_percentage,
      severity: getSeverityLevel(prediction.prediction.class_id),
      patientName: patientName || 'Guest',
      recommendation: prediction.recommendation,
      affectedAreas: prediction.affected_areas
    };
    
    // Add to beginning of array (newest first)
    history.unshift(newRecord);
    
    // Keep only last 100 records
    if (history.length > 100) {
      history = history.slice(0, 100);
    }
    
    // Save back to localStorage
    localStorage.setItem('dr_predictions', JSON.stringify(history));
    console.log('✅ Prediction saved to history:', newRecord);
    
    return true;
  } catch (error) {
    console.error('Error saving to history:', error);
    return false;
  }
};

// Helper function to get severity level
const getSeverityLevel = (classId) => {
  const levels = {
    0: 'Normal',
    1: 'Mild',
    2: 'Moderate',
    3: 'Severe',
    4: 'Proliferative'
  };
  return levels[classId] || 'Unknown';
};

const EnhancedResults = ({ prediction, setPrediction, uploadedImageFile, uploadedFileName }) => {
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    gender: ''
  });
  
  const getSeverityColor = (classId) => {
    const colors = {
      0: 'from-green-500 to-emerald-600',
      1: 'from-yellow-500 to-amber-600',
      2: 'from-orange-500 to-red-600',
      3: 'from-red-500 to-rose-600',
      4: 'from-purple-500 to-violet-600'
    };
    return colors[classId] || 'from-gray-500 to-gray-600';
  };
  
  const getSeverityIcon = (classId) => {
    const icons = {
      0: <CheckCircle className="w-8 h-8" />,
      1: <AlertTriangle className="w-8 h-8" />,
      2: <Activity className="w-8 h-8" />,
      3: <Heart className="w-8 h-8" />,
      4: <AlertTriangle className="w-8 h-8" />
    };
    return icons[classId];
  };
  
  const getSeverityLevelText = (classId) => {
    const levels = {
      0: { text: 'Normal', color: 'text-green-400' },
      1: { text: 'Mild', color: 'text-yellow-400' },
      2: { text: 'Moderate', color: 'text-orange-400' },
      3: { text: 'Severe', color: 'text-red-400' },
      4: { text: 'Proliferative', color: 'text-purple-400' }
    };
    return levels[classId];
  };
  
  const getPatientSummary = () => {
    const summaries = {
      0: {
        title: "Normal Retina",
        description: "Your retinal examination shows no signs of diabetic retinopathy. The blood vessels appear normal with no microaneurysms, hemorrhages, or exudates detected.",
        action: "Schedule next screening in 12 months",
        lifestyle: "Continue healthy diet and exercise routine",
        risk: "Low risk of developing DR",
        prognosis: "Excellent"
      },
      1: {
        title: "Mild Non-Proliferative DR",
        description: "Early signs of diabetic retinopathy detected with microaneurysms present in the retina. Strict blood sugar control can prevent progression to more severe stages.",
        action: "Schedule follow-up in 6 months",
        lifestyle: "Improve glycemic control, monitor blood pressure",
        risk: "Moderate risk of progression",
        prognosis: "Good with proper management"
      },
      2: {
        title: "Moderate Non-Proliferative DR",
        description: "Multiple retinal hemorrhages and microaneurysms detected. Active intervention needed to prevent vision loss. Some areas of the retina show capillary dropout.",
        action: "Consult ophthalmologist within 3 months",
        lifestyle: "Strict diabetes management, control cholesterol",
        risk: "High risk of progression",
        prognosis: "Guarded - requires active treatment"
      },
      3: {
        title: "Severe Non-Proliferative DR",
        description: "Extensive retinal damage with cotton wool spots, venous abnormalities, and intraretinal microvascular abnormalities. High risk of progression to proliferative DR.",
        action: "Urgent ophthalmologist referral (within 2 weeks)",
        lifestyle: "Immediate medical attention required",
        risk: "Very high risk of vision loss",
        prognosis: "Serious - immediate intervention needed"
      },
      4: {
        title: "Proliferative Diabetic Retinopathy",
        description: "Neovascularization detected on the retina and/or optic disc. High risk of vitreous hemorrhage and tractional retinal detachment. Emergency treatment required.",
        action: "Emergency ophthalmologist referral (immediate)",
        lifestyle: "Emergency medical intervention required",
        risk: "Critical - immediate vision threat",
        prognosis: "Emergency - urgent treatment needed"
      }
    };
    return summaries[prediction.prediction.class_id] || summaries[0];
  };
  
  const handleDownloadPDF = () => {
    setShowPatientForm(true);
  };
  
  const handleGeneratePDF = async () => {
    if (!patientInfo.name) {
      toast.error('Please enter patient name');
      return;
    }
    
    const loadingToast = toast.loading('Generating PDF report...');
    
    try {
      // Create image file from the uploaded image URL
      let imageFile = null;
      if (prediction.uploadedImage) {
        const response = await fetch(prediction.uploadedImage);
        const blob = await response.blob();
        imageFile = new File([blob], prediction.fileName || 'retinal_image.jpg', { type: 'image/jpeg' });
      }
      
      // Save to history with patient name
      saveToHistory(prediction, imageFile, patientInfo.name);
      
      await generatePDFReceipt(prediction, imageFile, patientInfo.name);
      toast.success('PDF Report downloaded and saved to history!', { id: loadingToast });
      setShowPatientForm(false);
      
      // Reset form
      setPatientInfo({ name: '', age: '', gender: '' });
      
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF', { id: loadingToast });
    }
  };
  
  // Save to history automatically when prediction loads (without PDF)
  React.useEffect(() => {
    if (prediction && !prediction.savedToHistory) {
      // Create a dummy file object from the uploaded image
      const saveToHistoryAuto = async () => {
        let imageFile = null;
        if (prediction.uploadedImage) {
          try {
            const response = await fetch(prediction.uploadedImage);
            const blob = await response.blob();
            imageFile = new File([blob], prediction.fileName || 'retinal_image.jpg', { type: 'image/jpeg' });
          } catch (e) {
            console.log('Could not create file for history');
          }
        }
        saveToHistory(prediction, imageFile, 'Guest');
        prediction.savedToHistory = true; // Mark as saved
      };
      saveToHistoryAuto();
    }
  }, [prediction]);
  
  const summary = getPatientSummary();
  const severityLevel = getSeverityLevelText(prediction.prediction.class_id);
  
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-8"
      >
        {/* Main Result Card */}
        <div className={`bg-gradient-to-br ${getSeverityColor(prediction.prediction.class_id)} rounded-2xl shadow-2xl overflow-hidden`}>
          {/* Header */}
          <div className="px-6 md:px-8 py-6 bg-black/20 backdrop-blur-sm">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-xl">
                  {getSeverityIcon(prediction.prediction.class_id)}
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">Diagnosis Result</h2>
                  <p className="text-white/80 text-sm">AI-powered analysis complete</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadPDF}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition flex items-center gap-2 text-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Save Report</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition flex items-center gap-2 text-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Image and Main Prediction */}
              <div>
                {prediction.uploadedImage && (
                  <div className="mb-6">
                    <img
                      src={prediction.uploadedImage}
                      alt="Retinal scan"
                      className="w-full rounded-xl shadow-lg border-2 border-white/20"
                    />
                    <p className="text-white/70 text-sm mt-2 text-center">Uploaded Retinal Image</p>
                  </div>
                )}
                
                <div className="bg-black/20 backdrop-blur-sm rounded-xl p-6 text-center">
                  <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                    {prediction.prediction.confidence_percentage}
                  </div>
                  <div className={`text-xl md:text-2xl font-semibold mb-2 ${severityLevel.color}`}>
                    {prediction.prediction.class}
                  </div>
                  <div className="text-white/80 text-sm mb-4">Confidence Score</div>
                  
                  <div className="w-full bg-white/20 rounded-full h-3">
                    <div
                      className="bg-white h-3 rounded-full transition-all duration-1000"
                      style={{ width: `${prediction.prediction.confidence_percentage}` }}
                    />
                  </div>
                  
                  <div className="mt-4 flex items-center justify-center gap-2 text-white/80 text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>Severity Level: {severityLevel.text}</span>
                  </div>
                </div>
                
                {/* Top Predictions */}
                <div className="mt-4 bg-black/20 backdrop-blur-sm rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-3 text-sm">Top 3 Predictions</h4>
                  <div className="space-y-2">
                    {prediction.top_3_predictions.map((pred, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="text-white/80 text-sm">{pred.class}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-white/20 rounded-full h-1.5">
                            <div 
                              className="bg-white h-1.5 rounded-full"
                              style={{ width: pred.percentage }}
                            />
                          </div>
                          <span className="text-white text-xs font-medium">{pred.percentage}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Right Column - Patient Summary */}
              <div>
                <div className="bg-black/20 backdrop-blur-sm rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Patient Summary
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-white/60 text-xs uppercase tracking-wider">Condition</p>
                      <p className="text-white font-semibold text-lg">{summary.title}</p>
                    </div>
                    
                    <div>
                      <p className="text-white/60 text-xs uppercase tracking-wider">Analysis</p>
                      <p className="text-white text-sm leading-relaxed">{summary.description}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-white/60 text-xs uppercase tracking-wider">Risk Level</p>
                        <p className={`font-semibold text-sm ${severityLevel.color}`}>{summary.risk}</p>
                      </div>
                      <div>
                        <p className="text-white/60 text-xs uppercase tracking-wider">Prognosis</p>
                        <p className="text-white font-semibold text-sm">{summary.prognosis}</p>
                      </div>
                    </div>
                    
                    <div className="border-t border-white/20 pt-3">
                      <p className="text-white/60 text-xs uppercase tracking-wider">Recommended Action</p>
                      <p className="text-yellow-300 font-semibold text-sm">{summary.action}</p>
                    </div>
                    
                    <div>
                      <p className="text-white/60 text-xs uppercase tracking-wider">Lifestyle Advice</p>
                      <p className="text-white text-sm">{summary.lifestyle}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Detected Features */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(prediction.affected_areas).map(([area, score]) => (
                <div key={area} className="bg-black/20 backdrop-blur-sm rounded-xl p-4">
                  <p className="text-white/70 text-sm capitalize mb-2">{area.replace('_', ' ')}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white/20 rounded-full h-2">
                      <div
                        className="bg-white h-2 rounded-full"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <span className="text-white font-bold text-sm">{score}%</span>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Action Buttons */}
            <div className="mt-6 flex gap-4 justify-end">
              <button
                onClick={() => {
                  setPrediction(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-lg transition font-medium"
              >
                New Analysis
              </button>
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* Patient Info Modal */}
      <AnimatePresence>
        {showPatientForm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 rounded-2xl max-w-md w-full p-6 border border-gray-700"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-600 p-2 rounded-xl">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Patient Information</h3>
              </div>
              <p className="text-gray-400 text-sm mb-6">Enter patient details for the medical report</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Patient Name *</label>
                  <input
                    type="text"
                    value={patientInfo.name}
                    onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition"
                    placeholder="Enter patient name"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Age</label>
                  <input
                    type="number"
                    value={patientInfo.age}
                    onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition"
                    placeholder="Enter age"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-300 text-sm mb-2">Gender</label>
                  <select
                    value={patientInfo.gender}
                    onChange={(e) => setPatientInfo({...patientInfo, gender: e.target.value})}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowPatientForm(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGeneratePDF}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg transition font-medium"
                >
                  Generate Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EnhancedResults;