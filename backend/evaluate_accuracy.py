# evaluate_accuracy.py - Complete Accuracy Evaluation with Percentage Results
import tensorflow as tf
import numpy as np
import os
import cv2
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import datetime

def evaluate_model_accuracy():
    print("=" * 80)
    print("📊 DIABETIC RETINOPATHY MODEL ACCURACY EVALUATION")
    print("=" * 80)
    
    # Load the model
    model_path = 'models/resnet50_dr.h5'
    
    # Also try alternative model paths
    alt_paths = ['models/final_full_dataset_model.h5', 'models/best_model.h5', 'models/full_dataset_best.h5']
    
    if os.path.exists(model_path):
        model = tf.keras.models.load_model(model_path)
        print(f"✅ Model loaded from: {model_path}")
    else:
        for alt_path in alt_paths:
            if os.path.exists(alt_path):
                model = tf.keras.models.load_model(alt_path)
                model_path = alt_path
                print(f"✅ Model loaded from: {model_path}")
                break
        else:
            print(f"❌ Model not found at any location!")
            print("   Checked paths:")
            print(f"   - {model_path}")
            for alt in alt_paths:
                print(f"   - {alt}")
            return
    
    # Find validation data directory
    base_dir = os.path.dirname(os.path.dirname(__file__))
    
    # Try multiple possible validation directories
    val_dirs = [
        os.path.join(base_dir, 'data', 'full_val'),
        os.path.join(base_dir, 'data', 'val'),
        os.path.join(base_dir, 'data', 'test')
    ]
    
    val_dir = None
    for directory in val_dirs:
        if os.path.exists(directory):
            val_dir = directory
            break
    
    if not val_dir:
        print("❌ Validation data not found!")
        return
    
    print(f"✅ Validation data found at: {val_dir}")
    
    # Load validation data
    val_datagen = ImageDataGenerator(rescale=1./255)
    
    val_generator = val_datagen.flow_from_directory(
        val_dir,
        target_size=(224, 224),
        batch_size=32,
        class_mode='categorical',
        shuffle=False
    )
    
    print(f"\n📊 Validation samples: {val_generator.samples}")
    print(f"📊 Classes: {val_generator.class_indices}")
    
    # Make predictions
    print("\n🔄 Making predictions on validation set...")
    predictions = model.predict(val_generator, verbose=1)
    predicted_classes = np.argmax(predictions, axis=1)
    true_classes = val_generator.classes
    
    # Calculate overall metrics (as percentages)
    accuracy = accuracy_score(true_classes, predicted_classes) * 100
    precision = precision_score(true_classes, predicted_classes, average='weighted') * 100
    recall = recall_score(true_classes, predicted_classes, average='weighted') * 100
    f1 = f1_score(true_classes, predicted_classes, average='weighted') * 100
    
    # Calculate per-class metrics (as percentages)
    class_names = list(val_generator.class_indices.keys())
    per_class_precision = precision_score(true_classes, predicted_classes, average=None) * 100
    per_class_recall = recall_score(true_classes, predicted_classes, average=None) * 100
    per_class_f1 = f1_score(true_classes, predicted_classes, average=None) * 100
    
    # Calculate per-class accuracy
    cm = confusion_matrix(true_classes, predicted_classes)
    per_class_accuracy = []
    for i in range(len(class_names)):
        class_correct = cm[i, i]
        class_total = np.sum(cm[i, :])
        class_acc = (class_correct / class_total * 100) if class_total > 0 else 0
        per_class_accuracy.append(class_acc)
    
    # Calculate overall correct predictions count
    correct_predictions = np.sum(np.diag(cm))
    total_predictions = np.sum(cm)
    
    # Print results - PERCENTAGES
    print("\n" + "=" * 80)
    print("📈 MODEL PERFORMANCE METRICS (IN PERCENTAGES)")
    print("=" * 80)
    print(f"\n{'Metric':<25} {'Value':<15} {'Interpretation':<30}")
    print("-" * 80)
    print(f"{' Overall Accuracy':<25} {accuracy:>6.2f}%{'':<8} {get_accuracy_level(accuracy)}")
    print(f"{' Weighted Precision':<25} {precision:>6.2f}%{'':<8} Higher is better for imbalanced data")
    print(f"{' Weighted Recall':<25} {recall:>6.2f}%{'':<8} Higher means fewer false negatives")
    print(f"{' Weighted F1-Score':<25} {f1:>6.2f}%{'':<8} Harmonic mean of precision and recall")
    
    print(f"\n{' Total Images Evaluated':<25} {total_predictions:<15}")
    print(f"{' Correct Predictions':<25} {correct_predictions:<15}")
    print(f"{' Incorrect Predictions':<25} {total_predictions - correct_predictions:<15}")
    
    # Print per-class performance in percentages
    print("\n" + "=" * 80)
    print("📊 PER-CLASS PERFORMANCE (IN PERCENTAGES)")
    print("=" * 80)
    print(f"\n{'Class':<22} {'Accuracy':<12} {'Precision':<12} {'Recall':<12} {'F1-Score':<12} {'Support':<8}")
    print("-" * 85)
    
    for i, class_name in enumerate(class_names):
        support = np.sum(true_classes == i)
        print(f"{class_name:<22} {per_class_accuracy[i]:>8.2f}%   {per_class_precision[i]:>8.2f}%   {per_class_recall[i]:>8.2f}%   {per_class_f1[i]:>8.2f}%   {support:>6}")
    
    # Print summary
    print("\n" + "=" * 80)
    print("📊 SUMMARY STATISTICS")
    print("=" * 80)
    print(f"\n{'Average Accuracy across all classes':<40} {np.mean(per_class_accuracy):>6.2f}%")
    print(f"{'Best Performing Class':<40} {class_names[np.argmax(per_class_accuracy)]} ({np.max(per_class_accuracy):.2f}%)")
    print(f"{'Worst Performing Class':<40} {class_names[np.argmin(per_class_accuracy)]} ({np.min(per_class_accuracy):.2f}%)")
    print(f"{'Standard Deviation of Accuracy':<40} {np.std(per_class_accuracy):>6.2f}%")
    
    # Confusion Matrix with counts
    print("\n" + "=" * 80)
    print("📊 CONFUSION MATRIX (Counts)")
    print("=" * 80)
    print("\nRows: Actual, Columns: Predicted\n")
    
    # Print header - FIXED: No backslash in f-string
    header_text = "Actual vs Predicted"
    print(f"{header_text:<18}", end="")
    for name in class_names:
        short_name = name[:12] if len(name) > 12 else name
        print(f"{short_name:<12}", end="")
    print()
    print("-" * (18 + 12 * len(class_names)))
    
    for i, name in enumerate(class_names):
        short_name = name[:15] if len(name) > 15 else name
        print(f"{short_name:<18}", end="")
        for j in range(len(class_names)):
            print(f"{cm[i][j]:<12}", end="")
        print()
    
    # Normalized Confusion Matrix (Percentages)
    print("\n" + "=" * 80)
    print("📊 CONFUSION MATRIX (Row-wise Percentages)")
    print("=" * 80)
    print("\nEach row shows how actual images were classified (percentages)\n")
    
    print(f"{header_text:<18}", end="")
    for name in class_names:
        short_name = name[:12] if len(name) > 12 else name
        print(f"{short_name:<12}", end="")
    print()
    print("-" * (18 + 12 * len(class_names)))
    
    for i, name in enumerate(class_names):
        short_name = name[:15] if len(name) > 15 else name
        print(f"{short_name:<18}", end="")
        row_sum = np.sum(cm[i, :])
        for j in range(len(class_names)):
            percentage = (cm[i][j] / row_sum * 100) if row_sum > 0 else 0
            print(f"{percentage:>5.1f}%    ", end="")
        print()
    
    # Classification Report
    print("\n" + "=" * 80)
    print("📋 DETAILED CLASSIFICATION REPORT")
    print("=" * 80)
    report = classification_report(true_classes, predicted_classes, target_names=class_names, output_dict=True)
    
    print(f"\n{'Class':<22} {'Precision':<12} {'Recall':<12} {'F1-Score':<12} {'Support':<8}")
    print("-" * 70)
    
    for class_name in class_names:
        print(f"{class_name:<22} {report[class_name]['precision']*100:>8.2f}%   {report[class_name]['recall']*100:>8.2f}%   {report[class_name]['f1-score']*100:>8.2f}%   {report[class_name]['support']:>6}")
    
    print("-" * 70)
    print(f"{'Macro Avg':<22} {report['macro avg']['precision']*100:>8.2f}%   {report['macro avg']['recall']*100:>8.2f}%   {report['macro avg']['f1-score']*100:>8.2f}%   {report['macro avg']['support']:>6}")
    print(f"{'Weighted Avg':<22} {report['weighted avg']['precision']*100:>8.2f}%   {report['weighted avg']['recall']*100:>8.2f}%   {report['weighted avg']['f1-score']*100:>8.2f}%   {report['weighted avg']['support']:>6}")
    
    # Generate visualizations
    plot_confusion_matrix(cm, class_names)
    plot_accuracy_chart(accuracy, precision, recall, f1)
    plot_per_class_performance(class_names, per_class_precision, per_class_recall, per_class_f1, per_class_accuracy)
    plot_performance_summary(accuracy, precision, recall, f1, per_class_accuracy, class_names)
    
    # Save results to file
    save_results_to_file(accuracy, precision, recall, f1, per_class_accuracy, class_names, total_predictions, correct_predictions)
    
    return {
        'accuracy': accuracy,
        'precision': precision,
        'recall': recall,
        'f1_score': f1,
        'confusion_matrix': cm,
        'class_names': class_names,
        'per_class_accuracy': per_class_accuracy
    }

def get_accuracy_level(accuracy):
    """Get interpretation based on accuracy percentage"""
    if accuracy >= 95:
        return "Excellent - Clinical Grade"
    elif accuracy >= 90:
        return "Very Good - High Reliability"
    elif accuracy >= 85:
        return "Good - Suitable for Screening"
    elif accuracy >= 80:
        return "Fair - Needs Improvement"
    else:
        return "Poor - Requires Retraining"

def plot_confusion_matrix(cm, class_names):
    """Plot and save confusion matrix"""
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=class_names, yticklabels=class_names,
                annot_kws={'size': 12})
    plt.title('Confusion Matrix - Diabetic Retinopathy Detection', fontsize=16, fontweight='bold')
    plt.xlabel('Predicted Label', fontsize=12)
    plt.ylabel('True Label', fontsize=12)
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    
    # Add accuracy text
    accuracy = np.trace(cm) / np.sum(cm) * 100
    plt.text(0.5, -0.1, f'Overall Accuracy: {accuracy:.2f}%', 
             transform=plt.gca().transAxes, ha='center', fontsize=12, 
             bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))
    
    plt.tight_layout()
    plt.savefig('confusion_matrix.png', dpi=150, bbox_inches='tight')
    plt.show()
    print("\n✅ Confusion matrix saved as: confusion_matrix.png")

def plot_accuracy_chart(accuracy, precision, recall, f1):
    """Plot accuracy metrics bar chart with percentages"""
    metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
    values = [accuracy, precision, recall, f1]
    colors = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6']
    
    plt.figure(figsize=(12, 7))
    bars = plt.bar(metrics, values, color=colors, edgecolor='black', linewidth=1.5)
    
    # Add value labels on bars
    for bar, value in zip(bars, values):
        plt.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1,
                f'{value:.2f}%', ha='center', va='bottom', fontweight='bold', fontsize=12)
    
    plt.title('Model Performance Metrics (Percentages)', fontsize=16, fontweight='bold')
    plt.ylabel('Percentage (%)', fontsize=12)
    plt.ylim(0, 105)
    plt.grid(axis='y', alpha=0.3)
    
    # Add horizontal line at 100%
    plt.axhline(y=100, color='gray', linestyle='--', alpha=0.5)
    
    plt.tight_layout()
    plt.savefig('accuracy_metrics.png', dpi=150)
    plt.show()
    print("✅ Accuracy chart saved as: accuracy_metrics.png")

def plot_per_class_performance(class_names, precision, recall, f1, accuracy):
    """Plot per-class performance"""
    x = np.arange(len(class_names))
    width = 0.23
    
    plt.figure(figsize=(14, 7))
    bars1 = plt.bar(x - width*1.5, accuracy, width, label='Accuracy', color='#10B981')
    bars2 = plt.bar(x - width/2, precision, width, label='Precision', color='#3B82F6')
    bars3 = plt.bar(x + width/2, recall, width, label='Recall', color='#F59E0B')
    bars4 = plt.bar(x + width*1.5, f1, width, label='F1-Score', color='#8B5CF6')
    
    plt.xlabel('DR Stage', fontsize=12)
    plt.ylabel('Percentage (%)', fontsize=12)
    plt.title('Per-Class Performance Metrics (Percentages)', fontsize=14, fontweight='bold')
    plt.xticks(x, class_names, rotation=45, ha='right')
    plt.legend(loc='upper right')
    plt.grid(axis='y', alpha=0.3)
    plt.ylim(0, 105)
    
    # Add value labels
    for bars in [bars1, bars2, bars3, bars4]:
        for bar in bars:
            height = bar.get_height()
            if height > 0:
                plt.text(bar.get_x() + bar.get_width()/2, height + 1,
                        f'{height:.1f}%', ha='center', va='bottom', fontsize=8)
    
    plt.tight_layout()
    plt.savefig('per_class_performance.png', dpi=150)
    plt.show()
    print("✅ Per-class performance chart saved as: per_class_performance.png")

def plot_performance_summary(accuracy, precision, recall, f1, per_class_accuracy, class_names):
    """Create a comprehensive performance summary dashboard"""
    fig, axes = plt.subplots(2, 2, figsize=(14, 12))
    
    # 1. Overall Metrics Gauge
    ax1 = axes[0, 0]
    metrics_values = [accuracy, precision, recall, f1]
    metric_names = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
    colors = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6']
    
    bars = ax1.bar(metric_names, metrics_values, color=colors)
    ax1.set_ylim(0, 100)
    ax1.set_ylabel('Percentage (%)')
    ax1.set_title('Overall Performance Metrics', fontsize=12, fontweight='bold')
    for bar, val in zip(bars, metrics_values):
        ax1.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1,
                f'{val:.1f}%', ha='center', va='bottom', fontweight='bold')
    
    # 2. Per-Class Accuracy Bar Chart
    ax2 = axes[0, 1]
    bars = ax2.bar(class_names, per_class_accuracy, color='#10B981')
    ax2.set_ylim(0, 100)
    ax2.set_ylabel('Accuracy (%)')
    ax2.set_title('Per-Class Accuracy', fontsize=12, fontweight='bold')
    ax2.tick_params(axis='x', rotation=45)
    for bar, val in zip(bars, per_class_accuracy):
        ax2.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1,
                f'{val:.1f}%', ha='center', va='bottom', fontsize=9)
    
    # 3. Performance Level Indicator
    ax3 = axes[1, 0]
    performance_levels = ['Excellent\n(95%+)', 'Very Good\n(90-95%)', 'Good\n(85-90%)', 'Fair\n(80-85%)', 'Poor\n(<80%)']
    
    # Determine current level
    if accuracy >= 95:
        current_level = 'Excellent\n(95%+)'
    elif accuracy >= 90:
        current_level = 'Very Good\n(90-95%)'
    elif accuracy >= 85:
        current_level = 'Good\n(85-90%)'
    elif accuracy >= 80:
        current_level = 'Fair\n(80-85%)'
    else:
        current_level = 'Poor\n(<80%)'
    
    colors_level = ['#10B981' if l == current_level else '#CCCCCC' for l in performance_levels]
    bars = ax3.barh(performance_levels, [100, 100, 100, 100, 100], color=colors_level)
    ax3.set_xlim(0, 100)
    ax3.set_title(f'Performance Level: {current_level} ({accuracy:.1f}%)', fontsize=12, fontweight='bold')
    ax3.set_xlabel('Achievement Level')
    
    # 4. Statistics Box
    ax4 = axes[1, 1]
    ax4.axis('off')
    stats_text = f"""
    PERFORMANCE STATISTICS
    
    -------------------------------------
    Overall Accuracy:     {accuracy:.2f}%
    Weighted Precision:   {precision:.2f}%
    Weighted Recall:      {recall:.2f}%
    Weighted F1-Score:    {f1:.2f}%
    -------------------------------------
    Best Class:           {class_names[np.argmax(per_class_accuracy)]}
    Best Accuracy:        {np.max(per_class_accuracy):.2f}%
    Worst Class:          {class_names[np.argmin(per_class_accuracy)]}
    Worst Accuracy:       {np.min(per_class_accuracy):.2f}%
    -------------------------------------
    Average Accuracy:     {np.mean(per_class_accuracy):.2f}%
    Std Deviation:        {np.std(per_class_accuracy):.2f}%
    -------------------------------------
    """
    ax4.text(0.1, 0.5, stats_text, transform=ax4.transAxes, fontsize=11,
             verticalalignment='center', fontfamily='monospace',
             bbox=dict(boxstyle='round', facecolor='#f0f0f0', alpha=0.8))
    
    plt.suptitle('Model Performance Summary Dashboard', fontsize=16, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig('performance_summary.png', dpi=150, bbox_inches='tight')
    plt.show()
    print("✅ Performance summary saved as: performance_summary.png")

def save_results_to_file(accuracy, precision, recall, f1, per_class_accuracy, class_names, total, correct):
    """Save results to a text file"""
    with open('accuracy_results.txt', 'w') as f:
        f.write("=" * 80 + "\n")
        f.write("DIABETIC RETINOPATHY MODEL ACCURACY RESULTS\n")
        f.write("=" * 80 + "\n\n")
        
        f.write("OVERALL METRICS (IN PERCENTAGES)\n")
        f.write("-" * 40 + "\n")
        f.write(f"Overall Accuracy:     {accuracy:.2f}%\n")
        f.write(f"Weighted Precision:   {precision:.2f}%\n")
        f.write(f"Weighted Recall:      {recall:.2f}%\n")
        f.write(f"Weighted F1-Score:    {f1:.2f}%\n\n")
        
        f.write(f"Total Images:         {total}\n")
        f.write(f"Correct Predictions:  {correct}\n")
        f.write(f"Incorrect Predictions: {total - correct}\n\n")
        
        f.write("PER-CLASS ACCURACY\n")
        f.write("-" * 40 + "\n")
        for i, class_name in enumerate(class_names):
            f.write(f"{class_name:<22}: {per_class_accuracy[i]:>6.2f}%\n")
        
        f.write("\n" + "=" * 80 + "\n")
        f.write(f"Evaluation Date: {datetime.datetime.now()}\n")
        f.write("=" * 80 + "\n")
    
    print("\n✅ Results saved to: accuracy_results.txt")

def test_single_image():
    """Test accuracy on a single image"""
    print("\n" + "=" * 80)
    print("🔍 TEST SINGLE IMAGE")
    print("=" * 80)
    
    # Load model
    model_path = 'models/resnet50_dr.h5'
    if not os.path.exists(model_path):
        alt_paths = ['models/final_full_dataset_model.h5', 'models/best_model.h5']
        for alt in alt_paths:
            if os.path.exists(alt):
                model_path = alt
                break
        else:
            print("❌ Model not found")
            return
    
    model = tf.keras.models.load_model(model_path)
    
    # Find a test image
    base_dir = os.path.dirname(os.path.dirname(__file__))
    test_dir = os.path.join(base_dir, 'data', 'full_val')
    
    if not os.path.exists(test_dir):
        test_dir = os.path.join(base_dir, 'data', 'val')
    
    if os.path.exists(test_dir):
        class_names = os.listdir(test_dir)
        class_names = [c for c in class_names if os.path.isdir(os.path.join(test_dir, c))]
        
        print(f"\n📂 Test images found in: {test_dir}")
        print(f"📊 Classes: {class_names}")
        
        results = []
        for class_name in class_names:
            class_path = os.path.join(test_dir, class_name)
            images = [f for f in os.listdir(class_path) if f.endswith(('.jpg', '.png'))]
            
            if images:
                test_image_path = os.path.join(class_path, images[0])
                print(f"\n📸 Testing: {test_image_path}")
                
                # Load and preprocess image
                img = cv2.imread(test_image_path)
                img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                img = cv2.resize(img, (224, 224))
                img = img / 255.0
                img = np.expand_dims(img, axis=0)
                
                # Predict
                predictions = model.predict(img, verbose=0)
                predicted_class = np.argmax(predictions[0])
                confidence = np.max(predictions[0]) * 100
                
                is_correct = class_names[predicted_class] == class_name
                results.append({
                    'expected': class_name,
                    'predicted': class_names[predicted_class],
                    'confidence': confidence,
                    'correct': is_correct
                })
                
                print(f"   Expected:   {class_name}")
                print(f"   Predicted:  {class_names[predicted_class]}")
                print(f"   Confidence: {confidence:.2f}%")
                print(f"   Result:     {'CORRECT' if is_correct else 'INCORRECT'}")
        
        # Summary
        correct_count = sum(1 for r in results if r['correct'])
        total_count = len(results)
        print("\n" + "=" * 80)
        print("📊 SINGLE IMAGE TEST SUMMARY")
        print("=" * 80)
        print(f"Total Images Tested: {total_count}")
        print(f"Correct Predictions: {correct_count}")
        if total_count > 0:
            print(f"Accuracy: {(correct_count/total_count*100):.2f}%")

if __name__ == "__main__":
    # Set memory growth for GPU
    gpus = tf.config.experimental.list_physical_devices('GPU')
    if gpus:
        try:
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
            print(f"✅ GPU detected: {len(gpus)} GPU(s)")
        except RuntimeError as e:
            print(f"GPU error: {e}")
    else:
        print("⚠️ No GPU detected, using CPU")
    
    # Run evaluation
    results = evaluate_model_accuracy()
    
    # Test single image
    test_single_image()
    
    print("\n" + "=" * 80)
    print("✅ ACCURACY EVALUATION COMPLETE!")
    print("=" * 80)
    print("\n📁 Generated Files:")
    print("   confusion_matrix.png - Confusion matrix visualization")
    print("   accuracy_metrics.png - Overall metrics bar chart")
    print("   per_class_performance.png - Per-class performance chart")
    print("   performance_summary.png - Complete dashboard")
    print("   accuracy_results.txt - Text results file")