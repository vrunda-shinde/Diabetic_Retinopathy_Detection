import React from 'react';
import { Eye, AlertTriangle, Shield, Activity, Brain, CheckCircle } from 'lucide-react';

const DRStageGuide = () => {
  const stages = [
    {
      id: 0,
      name: 'No DR',
      description: 'Healthy retina with no signs of diabetic retinopathy. Blood vessels appear normal with no microaneurysms, hemorrhages, or exudates.',
      color: 'green',
      icon: <CheckCircle className="w-8 h-8" />,
      findings: ['Normal blood vessels', 'No microaneurysms', 'No hemorrhages', 'Clear macula'],
      recommendation: 'Regular annual eye exams, maintain healthy blood sugar levels'
    },
    {
      id: 1,
      name: 'Mild NPDR',
      description: 'Early stage with microaneurysms present. Small red dots appear as balloon-like swellings in the tiny blood vessels of the retina.',
      color: 'yellow',
      icon: <Activity className="w-8 h-8" />,
      findings: ['Microaneurysms present', 'Few scattered dot hemorrhages', 'Normal vessel caliber'],
      recommendation: 'Schedule follow-up in 6-9 months, improve glycemic control'
    },
    {
      id: 2,
      name: 'Moderate NPDR',
      description: 'More extensive hemorrhages and microaneurysms. Some blood vessels may become blocked (cotton wool spots).',
      color: 'orange',
      icon: <AlertTriangle className="w-8 h-8" />,
      findings: ['Multiple hemorrhages', 'Cotton wool spots', 'Venous beading possible', 'Hard exudates'],
      recommendation: 'Consult ophthalmologist within 3 months, strict diabetes management'
    },
    {
      id: 3,
      name: 'Severe NPDR',
      description: 'Extensive retinal damage with many hemorrhages in all four quadrants. High risk of progression to proliferative stage.',
      color: 'red',
      icon: <Shield className="w-8 h-8" />,
      findings: ['Severe hemorrhages (4 quadrants)', 'Venous beading (2+ quadrants)', 'IRMA (1+ quadrant)', 'No neovascularization'],
      recommendation: 'Urgent ophthalmologist referral within 2 weeks, immediate intervention needed'
    },
    {
      id: 4,
      name: 'Proliferative DR',
      description: 'Most advanced stage with new abnormal blood vessels growing on the retina surface. High risk of vitreous hemorrhage and retinal detachment.',
      color: 'purple',
      icon: <Brain className="w-8 h-8" />,
      findings: ['Neovascularization', 'Vitreous hemorrhage possible', 'Fibrous proliferation', 'Tractional detachment risk'],
      recommendation: 'Emergency ophthalmologist referral, immediate laser/photocoagulation treatment'
    }
  ];

  const getColorClasses = (color) => {
    const classes = {
      green: 'border-green-500/30 bg-green-500/10',
      yellow: 'border-yellow-500/30 bg-yellow-500/10',
      orange: 'border-orange-500/30 bg-orange-500/10',
      red: 'border-red-500/30 bg-red-500/10',
      purple: 'border-purple-500/30 bg-purple-500/10'
    };
    return classes[color];
  };

  const getTextColor = (color) => {
    const classes = {
      green: 'text-green-400',
      yellow: 'text-yellow-400',
      orange: 'text-orange-400',
      red: 'text-red-400',
      purple: 'text-purple-400'
    };
    return classes[color];
  };

  return (
    <div className="space-y-6">
      <div className="bg-black/30 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Eye className="w-8 h-8 text-indigo-400" />
          <h2 className="text-2xl font-bold text-white">DR Stage Reference Guide</h2>
        </div>
        
        <p className="text-gray-300 mb-8">
          Diabetic Retinopathy (DR) progresses through five stages. Early detection and treatment can prevent vision loss.
        </p>

        <div className="grid grid-cols-1 gap-4">
          {stages.map((stage) => (
            <div key={stage.id} className={`border rounded-xl p-5 ${getColorClasses(stage.color)} transition-all hover:scale-[1.02]`}>
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${getColorClasses(stage.color)}`}>
                  {stage.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <h3 className={`text-xl font-bold ${getTextColor(stage.color)}`}>
                      Stage {stage.id}: {stage.name}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${getColorClasses(stage.color)} ${getTextColor(stage.color)}`}>
                      {stage.id === 0 ? 'Normal' : stage.id === 1 ? 'Early' : stage.id === 2 ? 'Intermediate' : stage.id === 3 ? 'Advanced' : 'Severe'}
                    </span>
                  </div>
                  <p className="text-gray-300 mb-3">{stage.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className={`text-sm font-semibold ${getTextColor(stage.color)} mb-2`}>Key Findings:</p>
                      <ul className="space-y-1">
                        {stage.findings.map((finding, idx) => (
                          <li key={idx} className="text-gray-400 text-sm flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${getTextColor(stage.color)}`} />
                            {finding}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${getTextColor(stage.color)} mb-2`}>Recommendation:</p>
                      <p className="text-gray-400 text-sm">{stage.recommendation}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-indigo-600/20 rounded-lg border border-indigo-500/30">
          <p className="text-indigo-300 text-sm text-center">
            ⚠️ This AI tool is for screening purposes only. Always consult with an ophthalmologist for definitive diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DRStageGuide;