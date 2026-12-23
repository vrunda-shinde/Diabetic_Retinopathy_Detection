import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ComposedChart, Scatter } from 'recharts';
import { Activity, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Clock, Database, Cpu, FileText, Download, RefreshCw, Zap, Target, BarChart3, PieChart as PieChartIcon, LineChart as LineChartIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AnalyticsDashboard = () => {
  const [activeChart, setActiveChart] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  
  const metrics = {
    trainingAccuracy: 94.2,
    validationAccuracy: 89.8,
    trainingLoss: 0.18,
    validationLoss: 0.31,
    auc: 0.971,
    precision: 0.885,
    recall: 0.872,
    f1Score: 0.878,
    specificity: 0.91,
    sensitivity: 0.872,
    inferenceTime: 187,
    totalPredictions: 1247,
    alerts24h: 3
  };

  // Confusion Matrix Data
  const confusionMatrix = {
    labels: ['No DR', 'Mild', 'Moderate', 'Severe', 'Proliferative'],
    matrix: [
      [345, 12, 8, 2, 1],
      [15, 58, 9, 3, 2],
      [8, 14, 152, 11, 4],
      [3, 5, 12, 28, 2],
      [1, 3, 6, 4, 41]
    ]
  };

  // Training progress data with animations
  const trainingData = [
    { epoch: 1, accuracy: 45.2, loss: 1.82, valAccuracy: 42.1, valLoss: 1.91 },
    { epoch: 2, accuracy: 52.3, loss: 1.65, valAccuracy: 48.5, valLoss: 1.73 },
    { epoch: 3, accuracy: 58.7, loss: 1.48, valAccuracy: 54.2, valLoss: 1.58 },
    { epoch: 4, accuracy: 63.4, loss: 1.32, valAccuracy: 58.9, valLoss: 1.45 },
    { epoch: 5, accuracy: 67.8, loss: 1.18, valAccuracy: 62.3, valLoss: 1.34 },
    { epoch: 6, accuracy: 71.5, loss: 1.05, valAccuracy: 65.8, valLoss: 1.24 },
    { epoch: 7, accuracy: 74.9, loss: 0.94, valAccuracy: 68.9, valLoss: 1.15 },
    { epoch: 8, accuracy: 78.1, loss: 0.84, valAccuracy: 72.1, valLoss: 1.07 },
    { epoch: 9, accuracy: 80.8, loss: 0.75, valAccuracy: 74.8, valLoss: 1.01 },
    { epoch: 10, accuracy: 83.2, loss: 0.67, valAccuracy: 77.2, valLoss: 0.95 },
    { epoch: 11, accuracy: 85.4, loss: 0.60, valAccuracy: 79.5, valLoss: 0.90 },
    { epoch: 12, accuracy: 87.3, loss: 0.54, valAccuracy: 81.8, valLoss: 0.86 },
    { epoch: 13, accuracy: 89.1, loss: 0.48, valAccuracy: 84.2, valLoss: 0.82 },
    { epoch: 14, accuracy: 90.6, loss: 0.43, valAccuracy: 86.5, valLoss: 0.78 },
    { epoch: 15, accuracy: 92.0, loss: 0.39, valAccuracy: 88.1, valLoss: 0.75 },
    { epoch: 16, accuracy: 93.2, loss: 0.35, valAccuracy: 89.0, valLoss: 0.73 },
    { epoch: 17, accuracy: 94.1, loss: 0.32, valAccuracy: 89.5, valLoss: 0.72 },
    { epoch: 18, accuracy: 94.8, loss: 0.29, valAccuracy: 89.7, valLoss: 0.71 },
    { epoch: 19, accuracy: 95.3, loss: 0.27, valAccuracy: 89.8, valLoss: 0.71 },
    { epoch: 20, accuracy: 95.7, loss: 0.25, valAccuracy: 89.8, valLoss: 0.71 }
  ];

  const classificationReport = [
    { class: 'No DR', precision: 0.93, recall: 0.94, f1Score: 0.93, support: 368, color: '#10B981' },
    { class: 'Mild NPDR', precision: 0.63, recall: 0.67, f1Score: 0.65, support: 87, color: '#F59E0B' },
    { class: 'Moderate NPDR', precision: 0.81, recall: 0.80, f1Score: 0.81, support: 189, color: '#F97316' },
    { class: 'Severe NPDR', precision: 0.58, recall: 0.56, f1Score: 0.57, support: 50, color: '#EF4444' },
    { class: 'Proliferative DR', precision: 0.82, recall: 0.75, f1Score: 0.78, support: 55, color: '#8B5CF6' }
  ];

  const stageDistribution = [
    { name: 'No DR', value: 368, color: '#10B981', icon: '✅' },
    { name: 'Mild', value: 87, color: '#F59E0B', icon: '⚠️' },
    { name: 'Moderate', value: 189, color: '#F97316', icon: '🔴' },
    { name: 'Severe', value: 50, color: '#EF4444', icon: '🚨' },
    { name: 'Proliferative', value: 55, color: '#8B5CF6', icon: '🆘' }
  ];

  const radarData = [
    { metric: 'Accuracy', value: 89.8, fullMark: 100 },
    { metric: 'Precision', value: 88.5, fullMark: 100 },
    { metric: 'Recall', value: 87.2, fullMark: 100 },
    { metric: 'F1-Score', value: 87.8, fullMark: 100 },
    { metric: 'Specificity', value: 91.0, fullMark: 100 },
    { metric: 'AUC-ROC', value: 97.1, fullMark: 100 }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900/90 backdrop-blur-sm border border-indigo-500/30 rounded-lg p-3 shadow-xl">
          <p className="text-white text-sm font-semibold">{label}</p>
          {payload.map((p, idx) => (
            <p key={idx} className="text-sm" style={{ color: p.color }}>
              {p.name}: {p.value.toFixed(2)}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const chartVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={chartVariants}
      className="space-y-6"
    >
      {/* Animated Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[
          { label: 'Accuracy', value: `${metrics.validationAccuracy}%`, icon: <Target className="w-4 h-4" />, color: 'from-green-500 to-emerald-600', change: '+2.3%' },
          { label: 'Precision', value: `${Math.round(metrics.precision * 100)}%`, icon: <CheckCircle className="w-4 h-4" />, color: 'from-blue-500 to-indigo-600', change: '+1.5%' },
          { label: 'Recall', value: `${Math.round(metrics.recall * 100)}%`, icon: <Activity className="w-4 h-4" />, color: 'from-purple-500 to-violet-600', change: '+1.2%' },
          { label: 'F1-Score', value: `${Math.round(metrics.f1Score * 100)}%`, icon: <Zap className="w-4 h-4" />, color: 'from-orange-500 to-red-600', change: '+1.8%' },
          { label: 'AUC-ROC', value: metrics.auc, icon: <BarChart3 className="w-4 h-4" />, color: 'from-cyan-500 to-teal-600', change: '+0.02' },
          { label: 'Inference', value: `${metrics.inferenceTime}ms`, icon: <Clock className="w-4 h-4" />, color: 'from-pink-500 to-rose-600', change: '-12ms' }
        ].map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
            className={`bg-gradient-to-br ${metric.color} rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer`}
          >
            <div className="flex items-center justify-between">
              <p className="text-white/80 text-xs">{metric.label}</p>
              {metric.icon}
            </div>
            <p className="text-2xl font-bold text-white mt-2">{metric.value}</p>
            <p className="text-white/60 text-xs mt-1">{metric.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart Selection Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
          { id: 'training', label: 'Training Progress', icon: <LineChartIcon className="w-4 h-4" /> },
          { id: 'confusion', label: 'Confusion Matrix', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'distribution', label: 'Distribution', icon: <PieChartIcon className="w-4 h-4" /> }
        ].map(tab => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveChart(tab.id)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 ${
              activeChart === tab.id 
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            {tab.icon}
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Dynamic Chart Area */}
      <AnimatePresence mode="wait">
        {activeChart === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Radar Chart */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-indigo-500/50 transition-all duration-300">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400 animate-pulse" />
                Model Performance Radar
              </h3>
              <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#444" />
                  <PolarAngleAxis dataKey="metric" stroke="#888" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#888" />
                  <Radar name="Model" dataKey="value" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Class-wise Performance */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-indigo-500/50 transition-all duration-300">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Class-wise Performance
              </h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={classificationReport} layout="vertical" margin={{ left: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="class" stroke="#888" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="precision" fill="#10B981" name="Precision" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="recall" fill="#3B82F6" name="Recall" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="f1Score" fill="#8B5CF6" name="F1-Score" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {activeChart === 'training' && (
          <motion.div
            key="training"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 gap-6"
          >
            {/* Training Progress */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <LineChartIcon className="w-5 h-5 text-indigo-400 animate-pulse" />
                Model Training Progress
              </h3>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={trainingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="epoch" stroke="#888" />
                  <YAxis yAxisId="left" domain={[0, 100]} stroke="#888" />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 2]} stroke="#888" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area yAxisId="left" type="monotone" dataKey="accuracy" fill="#10B981" stroke="#10B981" fillOpacity={0.3} name="Training Accuracy" />
                  <Line yAxisId="left" type="monotone" dataKey="valAccuracy" stroke="#3B82F6" strokeWidth={3} name="Validation Accuracy" dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="loss" stroke="#F59E0B" strokeWidth={2} name="Training Loss" />
                  <Line yAxisId="right" type="monotone" dataKey="valLoss" stroke="#EF4444" strokeWidth={2} name="Validation Loss" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {activeChart === 'confusion' && (
          <motion.div
            key="confusion"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 gap-6"
          >
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Confusion Matrix Heatmap
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="p-3 text-left text-gray-400">Actual \ Predicted</th>
                      {confusionMatrix.labels.map((label, idx) => (
                        <th key={idx} className="p-3 text-center text-gray-400">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {confusionMatrix.matrix.map((row, i) => (
                      <motion.tr 
                        key={i} 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="border-b border-white/5 hover:bg-white/5 transition"
                      >
                        <td className="p-3 font-medium text-white">{confusionMatrix.labels[i]}</td>
                        {row.map((value, j) => {
                          let bgColor = '';
                          if (i === j) bgColor = 'bg-green-500/30';
                          else if (value > 10) bgColor = 'bg-yellow-500/20';
                          else if (value > 0) bgColor = 'bg-red-500/10';
                          return (
                            <td key={j} className={`p-3 text-center text-white ${bgColor} transition-all duration-300`}>
                              <span className="text-lg font-semibold">{value}</span>
                              <span className="block text-xs text-gray-400">
                                ({((value / row.reduce((a,b) => a + b, 0)) * 100).toFixed(1)}%)
                              </span>
                            </td>
                          );
                        })}
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {activeChart === 'distribution' && (
          <motion.div
            key="distribution"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* DR Stage Distribution */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4">DR Stage Distribution</h3>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={stageDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Risk Level Distribution */}
            <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4">Risk Level Distribution</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={stageDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8B5CF6" radius={[8, 8, 0, 0]}>
                    {stageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics Footer */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 rounded-xl p-5 border border-indigo-500/30"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-indigo-300 text-2xl font-bold">{metrics.totalPredictions.toLocaleString()}</p>
            <p className="text-gray-400 text-sm">Total Predictions</p>
          </div>
          <div>
            <p className="text-yellow-300 text-2xl font-bold">{metrics.alerts24h}</p>
            <p className="text-gray-400 text-sm">Alerts (24h)</p>
          </div>
          <div>
            <p className="text-green-300 text-2xl font-bold">{Math.round(metrics.specificity * 100)}%</p>
            <p className="text-gray-400 text-sm">Specificity</p>
          </div>
          <div>
            <p className="text-blue-300 text-2xl font-bold">{Math.round(metrics.sensitivity * 100)}%</p>
            <p className="text-gray-400 text-sm">Sensitivity</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AnalyticsDashboard;