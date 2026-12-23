# create_large_dataset.py - Create 2000+ training images
import os
import numpy as np
import cv2
from tqdm import tqdm
import pandas as pd
import math

def create_realistic_retina_image(class_id, size=224):
    """Create realistic synthetic retina image with DR features"""
    
    img = np.zeros((size, size, 3), dtype=np.uint8)
    center = size // 2
    
    # Create fundus-like background with radial gradient
    for y in range(size):
        for x in range(size):
            dist = np.sqrt((x - center)**2 + (y - center)**2)
            # Simulate fundus illumination (brighter in center)
            intensity = max(0, 255 - int(dist * 1.0))
            # Add some color variation (reddish fundus)
            img[y, x] = [
                int(intensity * 0.3),   # Blue
                int(intensity * 0.4),   # Green  
                int(intensity * 0.8)    # Red
            ]
    
    # Add optic disc (bright yellow/orange circle)
    cv2.circle(img, (center, center), 35, (180, 160, 140), -1)
    cv2.circle(img, (center, center), 28, (200, 180, 160), -1)
    cv2.circle(img, (center, center), 15, (220, 200, 180), -1)
    
    # Add fovea (darker spot)
    cv2.circle(img, (center - 15, center - 10), 8, (100, 80, 70), -1)
    
    # Draw blood vessels (more realistic)
    for angle in range(0, 360, 8):
        rad = math.radians(angle)
        # Main vessel
        end_x = int(center + 85 * math.cos(rad))
        end_y = int(center + 85 * math.sin(rad))
        cv2.line(img, (center, center), (end_x, end_y), (120, 60, 60), 3)
        
        # Thinner branches
        for branch_angle in [-12, -6, 6, 12]:
            branch_rad = math.radians(angle + branch_angle)
            branch_x = int(end_x + 45 * math.cos(branch_rad))
            branch_y = int(end_y + 45 * math.sin(branch_rad))
            cv2.line(img, (end_x, end_y), (branch_x, branch_y), (120, 60, 60), 1)
            
            # Smaller branches
            for sub_branch in [-8, 8]:
                sub_rad = math.radians(angle + branch_angle + sub_branch)
                sub_x = int(branch_x + 25 * math.cos(sub_rad))
                sub_y = int(branch_y + 25 * math.sin(sub_rad))
                cv2.line(img, (branch_x, branch_y), (sub_x, sub_y), (120, 60, 60), 1)
    
    # Add DR-specific features based on severity
    if class_id >= 1:  # Mild DR - Microaneurysms (small red dots)
        num_features = 8 + (class_id * 4)
        for _ in range(num_features):
            x = np.random.randint(40, size-40)
            y = np.random.randint(40, size-40)
            # Don't place on optic disc
            if np.sqrt((x-center)**2 + (y-center)**2) > 40:
                cv2.circle(img, (x, y), np.random.randint(2, 4), (255, 50, 50), -1)
    
    if class_id >= 2:  # Moderate DR - Hemorrhages (blot/spot)
        num_features = 12 + (class_id * 5)
        for _ in range(num_features):
            x = np.random.randint(35, size-35)
            y = np.random.randint(35, size-35)
            if np.sqrt((x-center)**2 + (y-center)**2) > 45:
                w = np.random.randint(5, 15)
                h = np.random.randint(3, 8)
                cv2.rectangle(img, (x, y), (x+w, y+h), (255, 0, 0), -1)
    
    if class_id >= 3:  # Severe DR - Cotton wool spots (soft exudates)
        num_features = 15 + (class_id * 4)
        for _ in range(num_features):
            x = np.random.randint(30, size-30)
            y = np.random.randint(30, size-30)
            if np.sqrt((x-center)**2 + (y-center)**2) > 50:
                cv2.circle(img, (x, y), np.random.randint(4, 9), (255, 255, 200), -1)
        
        # Add hard exudates (bright yellow)
        num_exudates = 20 + (class_id * 3)
        for _ in range(num_exudates):
            x = np.random.randint(25, size-25)
            y = np.random.randint(25, size-25)
            cv2.circle(img, (x, y), np.random.randint(2, 5), (255, 255, 100), -1)
    
    if class_id >= 4:  # Proliferative DR - Neovascularization
        # New vessel formation
        for _ in range(15):
            x1 = np.random.randint(20, size-20)
            y1 = np.random.randint(20, size-20)
            x2 = x1 + np.random.randint(-40, 40)
            y2 = y1 + np.random.randint(-40, 40)
            cv2.line(img, (x1, y1), (x2, y2), (50, 200, 50), 2)
            
            # Add branching
            x3 = x2 + np.random.randint(-20, 20)
            y3 = y2 + np.random.randint(-20, 20)
            cv2.line(img, (x2, y2), (x3, y3), (50, 200, 50), 1)
        
        # Fibrous proliferation
        for _ in range(8):
            x = np.random.randint(15, size-15)
            y = np.random.randint(15, size-15)
            cv2.rectangle(img, (x, y), (x+12, y+8), (180, 180, 180), -1)
    
    # Add vitreous hemorrhage for severe cases
    if class_id >= 3:
        if np.random.random() > 0.7:
            hemorrhage_area = np.random.randint(0, size-50)
            cv2.rectangle(img, (hemorrhage_area, hemorrhage_area), 
                         (hemorrhage_area+30, hemorrhage_area+20), (100, 0, 0), -1)
    
    # Add some noise for realism
    noise = np.random.randint(0, 15, img.shape, dtype=np.uint8)
    img = cv2.add(img, noise)
    
    # Apply slight blur for more realistic look
    img = cv2.GaussianBlur(img, (3, 3), 0.5)
    
    return img

def create_full_dataset():
    """Create comprehensive dataset with balanced classes"""
    
    print("=" * 70)
    print("🎨 CREATING LARGE-SCALE SYNTHETIC DATASET")
    print("=" * 70)
    
    base_dir = os.path.dirname(os.path.dirname(__file__))
    
    # Use full dataset directories
    train_dir = os.path.join(base_dir, 'data', 'full_train')
    val_dir = os.path.join(base_dir, 'data', 'full_val')
    
    classes = ['0_No_DR', '1_Mild', '2_Moderate', '3_Severe', '4_Proliferative_DR']
    
    # Image counts
    train_per_class = 400  # 400 x 5 = 2000 training images
    val_per_class = 100     # 100 x 5 = 500 validation images
    
    print(f"\n📊 Dataset Configuration:")
    print(f"   Training images per class: {train_per_class}")
    print(f"   Validation images per class: {val_per_class}")
    print(f"   Total training: {train_per_class * 5}")
    print(f"   Total validation: {val_per_class * 5}")
    print(f"   Total dataset: {train_per_class * 5 + val_per_class * 5}")
    
    # Create directories
    print("\n📁 Creating directory structure...")
    for split in [train_dir, val_dir]:
        for class_name in classes:
            os.makedirs(os.path.join(split, class_name), exist_ok=True)
            print(f"   ✅ Created: {os.path.join(split, class_name)}")
    
    # Generate training images
    print("\n🎨 Generating training images...")
    for class_id, class_name in enumerate(classes):
        print(f"\n   Creating {class_name}...")
        for i in tqdm(range(train_per_class), desc=f"   Progress"):
            img = create_realistic_retina_image(class_id)
            img_path = os.path.join(train_dir, class_name, f'train_{i:05d}.jpg')
            cv2.imwrite(img_path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        print(f"   ✅ Completed {train_per_class} images for {class_name}")
    
    # Generate validation images
    print("\n🎨 Generating validation images...")
    for class_id, class_name in enumerate(classes):
        print(f"\n   Creating {class_name}...")
        for i in tqdm(range(val_per_class), desc=f"   Progress"):
            img = create_realistic_retina_image(class_id)
            img_path = os.path.join(val_dir, class_name, f'val_{i:05d}.jpg')
            cv2.imwrite(img_path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        print(f"   ✅ Completed {val_per_class} images for {class_name}")
    
    # Create labels CSV
    print("\n📝 Creating labels file...")
    labels = []
    for class_id, class_name in enumerate(classes):
        for i in range(train_per_class):
            labels.append({
                'image_path': os.path.join('full_train', class_name, f'train_{i:05d}.jpg'),
                'diagnosis': class_name,
                'diagnosis_id': class_id,
                'split': 'train'
            })
        for i in range(val_per_class):
            labels.append({
                'image_path': os.path.join('full_val', class_name, f'val_{i:05d}.jpg'),
                'diagnosis': class_name,
                'diagnosis_id': class_id,
                'split': 'val'
            })
    
    df = pd.DataFrame(labels)
    labels_path = os.path.join(base_dir, 'data', 'full_dataset_labels.csv')
    df.to_csv(labels_path, index=False)
    print(f"   ✅ Labels saved to: {labels_path}")
    
    # Summary
    print("\n" + "=" * 70)
    print("✅ DATASET CREATION COMPLETE!")
    print("=" * 70)
    print(f"📁 Location: {base_dir}\\data")
    print(f"📊 Total training images: {train_per_class * 5}")
    print(f"📊 Total validation images: {val_per_class * 5}")
    print(f"📊 Total images: {train_per_class * 5 + val_per_class * 5}")
    print("=" * 70)
    
    return train_dir, val_dir

if __name__ == "__main__":
    # Install tqdm if not installed
    try:
        from tqdm import tqdm
    except ImportError:
        print("Installing tqdm...")
        os.system("pip install tqdm")
        from tqdm import tqdm
    
    create_full_dataset()
    
    print("\n🎯 NEXT STEPS:")
    print("1. Run: python train_full.py")
    print("2. This will train on 2000+ images")
    print("3. Expected training time: 2-4 hours on CPU")