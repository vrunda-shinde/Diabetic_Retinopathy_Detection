# train_full.py - Train on the complete 2500 image dataset
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB3
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import os
import datetime
import matplotlib.pyplot as plt
import numpy as np

# Suppress warnings for cleaner output
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

def train_full_model():
    """Train model on complete dataset (2000 training + 500 validation images)"""
    
    print("=" * 70)
    print("🚀 TRAINING ON COMPLETE DATASET (2500 IMAGES)")
    print("=" * 70)
    
    # Paths
    base_dir = os.path.dirname(os.path.dirname(__file__))
    train_dir = os.path.join(base_dir, 'data', 'full_train')
    val_dir = os.path.join(base_dir, 'data', 'full_val')
    
    # Check if datasets exist
    if not os.path.exists(train_dir):
        print("❌ Training directory not found!")
        print("Please run: python create_large_dataset.py first")
        return
    
    if not os.path.exists(val_dir):
        print("❌ Validation directory not found!")
        return
    
    # Count images
    train_count = sum([len(files) for r,d,files in os.walk(train_dir)])
    val_count = sum([len(files) for r,d,files in os.walk(val_dir)])
    
    print(f"\n📊 Dataset Statistics:")
    print(f"   Training images: {train_count}")
    print(f"   Validation images: {val_count}")
    print(f"   Total images: {train_count + val_count}")
    
    # Data augmentation for training (more aggressive for better generalization)
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=360,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        vertical_flip=True,
        fill_mode='nearest',
        brightness_range=[0.8, 1.2]
    )
    
    # Only rescale for validation
    val_datagen = ImageDataGenerator(rescale=1./255)
    
    # Create generators
    train_generator = train_datagen.flow_from_directory(
        train_dir,
        target_size=(224, 224),
        batch_size=32,
        class_mode='categorical',
        shuffle=True
    )
    
    val_generator = val_datagen.flow_from_directory(
        val_dir,
        target_size=(224, 224),
        batch_size=32,
        class_mode='categorical',
        shuffle=False
    )
    
    print(f"\n📊 Classes found: {train_generator.class_indices}")
    
    # Build model
    print("\n🏗️ Building EfficientNetB3 model...")
    
    # Load pre-trained base model
    base_model = EfficientNetB3(
        weights='imagenet',
        include_top=False,
        input_shape=(224, 224, 3)
    )
    
    # Freeze base model initially
    base_model.trainable = False
    
    # Add custom head
    inputs = tf.keras.Input(shape=(224, 224, 3))
    x = base_model(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(512, activation='relu')(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(256, activation='relu')(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(5, activation='softmax')(x)
    
    model = models.Model(inputs, outputs)
    
    # Compile model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')]
    )
    
    model.summary()
    
    # Create callbacks
    os.makedirs('models', exist_ok=True)
    
    callbacks = [
        EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.2,
            patience=5,
            min_lr=1e-7,
            verbose=1
        ),
        ModelCheckpoint(
            'models/full_dataset_best.h5',
            monitor='val_accuracy',
            save_best_only=True,
            verbose=1
        )
    ]
    
    # Phase 1: Train only top layers (20 epochs)
    print("\n" + "=" * 70)
    print("📚 PHASE 1: Training top layers (20 epochs)")
    print("=" * 70)
    
    history1 = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=20,
        callbacks=callbacks,
        verbose=1
    )
    
    # Phase 2: Fine-tuning (unfreeze some layers)
    print("\n" + "=" * 70)
    print("🔧 PHASE 2: Fine-tuning model (15 epochs)")
    print("=" * 70)
    
    # Unfreeze the last 50 layers of base model
    base_model.trainable = True
    for layer in base_model.layers[:-50]:
        layer.trainable = False
    
    # Recompile with lower learning rate for fine-tuning
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')]
    )
    
    history2 = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=15,
        callbacks=callbacks,
        verbose=1
    )
    
    # Save final model
    model.save('models/final_full_dataset_model.h5')
    print("\n✅ Final model saved to: models/final_full_dataset_model.h5")
    
    # Plot training history
    plot_training_history(history1, history2)
    
    # Final evaluation
    print("\n📈 FINAL EVALUATION:")
    val_loss, val_acc, val_auc = model.evaluate(val_generator)
    print(f"   Validation Accuracy: {val_acc:.4f} ({val_acc*100:.2f}%)")
    print(f"   Validation Loss: {val_loss:.4f}")
    print(f"   Validation AUC: {val_auc:.4f}")
    
    # Save training summary
    with open('models/training_summary.txt', 'w') as f:
        f.write(f"Training completed on: {datetime.datetime.now()}\n")
        f.write(f"Dataset: {train_count} train, {val_count} val images\n")
        f.write(f"Final Validation Accuracy: {val_acc:.4f}\n")
        f.write(f"Final Validation AUC: {val_auc:.4f}\n")
    
    print("\n✅ Training complete! Summary saved to models/training_summary.txt")
    
    return model, history1, history2

def plot_training_history(history1, history2):
    """Plot and save training history"""
    
    # Combine histories
    combined_history = {}
    for key in history1.history.keys():
        combined_history[key] = history1.history[key] + history2.history[key]
    
    # Create plots
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    
    epochs = range(1, len(combined_history['accuracy']) + 1)
    
    # Accuracy plot
    axes[0, 0].plot(epochs, combined_history['accuracy'], 'b-', label='Training', linewidth=2)
    axes[0, 0].plot(epochs, combined_history['val_accuracy'], 'r-', label='Validation', linewidth=2)
    axes[0, 0].set_title('Model Accuracy', fontsize=14, fontweight='bold')
    axes[0, 0].set_xlabel('Epoch')
    axes[0, 0].set_ylabel('Accuracy')
    axes[0, 0].legend()
    axes[0, 0].grid(True, alpha=0.3)
    
    # Loss plot
    axes[0, 1].plot(epochs, combined_history['loss'], 'b-', label='Training', linewidth=2)
    axes[0, 1].plot(epochs, combined_history['val_loss'], 'r-', label='Validation', linewidth=2)
    axes[0, 1].set_title('Model Loss', fontsize=14, fontweight='bold')
    axes[0, 1].set_xlabel('Epoch')
    axes[0, 1].set_ylabel('Loss')
    axes[0, 1].legend()
    axes[0, 1].grid(True, alpha=0.3)
    
    # AUC plot
    if 'auc' in combined_history:
        axes[1, 0].plot(epochs, combined_history['auc'], 'b-', label='Training', linewidth=2)
        axes[1, 0].plot(epochs, combined_history['val_auc'], 'r-', label='Validation', linewidth=2)
        axes[1, 0].set_title('AUC-ROC Score', fontsize=14, fontweight='bold')
        axes[1, 0].set_xlabel('Epoch')
        axes[1, 0].set_ylabel('AUC')
        axes[1, 0].legend()
        axes[1, 0].grid(True, alpha=0.3)
    
    # Summary box
    axes[1, 1].axis('off')
    summary_text = f"""
    TRAINING SUMMARY
    ─────────────────────────
    Total Epochs: {len(combined_history['accuracy'])}
    Best Accuracy: {max(combined_history['val_accuracy']):.4f}
    Final Accuracy: {combined_history['val_accuracy'][-1]:.4f}
    Best Loss: {min(combined_history['val_loss']):.4f}
    Final Loss: {combined_history['val_loss'][-1]:.4f}
    ─────────────────────────
    Dataset: 2000 Train / 500 Val
    Model: EfficientNetB3
    """
    axes[1, 1].text(0.1, 0.5, summary_text, fontsize=12, 
                    verticalalignment='center', fontfamily='monospace')
    axes[1, 1].set_title('Training Summary', fontsize=14, fontweight='bold')
    
    plt.tight_layout()
    plt.savefig('models/training_history_full.png', dpi=100, bbox_inches='tight')
    plt.show()
    print("✅ Training plot saved to: models/training_history_full.png")

if __name__ == "__main__":
    # Check for GPU
    gpus = tf.config.experimental.list_physical_devices('GPU')
    if gpus:
        try:
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
            print(f"✅ GPU detected: {len(gpus)} GPU(s) available")
            print(f"   Training will be faster!")
        except RuntimeError as e:
            print(f"GPU error: {e}")
    else:
        print("⚠️ No GPU detected. Training on CPU (will take 2-4 hours)")
    
    print("\n⏰ Training will take 2-4 hours on CPU")
    print("   You can let it run overnight or while you're away\n")
    
    # Start training
    train_full_model()