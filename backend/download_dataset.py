import os
import pandas as pd
import numpy as np
import cv2
from tqdm import tqdm

def create_synthetic_retina_image(class_id, width=224, height=224):
    """Create synthetic retinal image with DR-specific features"""
    # Create base image (dark background like fundus photo)
    img = np.zeros((height, width, 3), dtype=np.uint8)
    
    # Add radial gradient (simulating fundus illumination)
    center_y, center_x = height//2, width//2
    for y in range(height):
        for x in range(width):
            dist = np.sqrt((x - center_x)**2 + (y - center_y)**2)
            intensity = max(0, 255 - int(dist * 1.5))
            img[y, x] = [intensity//2, intensity//3, intensity]
    
    # Draw optic disc
    cv2.circle(img, (center_x, center_y), 30, (200, 180, 150), -1)
    cv2.circle(img, (center_x, center_y), 25, (220, 200, 170), -1)
    
    # Draw blood vessels
    for angle in range(0, 360, 15):
        import math
        rad = math.radians(angle)
        end_x = int(center_x + 70 * math.cos(rad))
        end_y = int(center_y + 70 * math.sin(rad))
        cv2.line(img, (center_x, center_y), (end_x, end_y), (150, 80, 80), 2)
        
        for branch_angle in [-5, 5]:
            branch_rad = math.radians(angle + branch_angle)
            branch_x = int(end_x + 30 * math.cos(branch_rad))
            branch_y = int(end_y + 30 * math.sin(branch_rad))
            cv2.line(img, (end_x, end_y), (branch_x, branch_y), (150, 80, 80), 1)
    
    # Add DR-specific features
    if class_id >= 1:
        num_lesions = 5 + (class_id * 3)
        for _ in range(num_lesions):
            x = np.random.randint(50, width-50)
            y = np.random.randint(50, height-50)
            cv2.circle(img, (x, y), 2, (255, 50, 50), -1)
    
    if class_id >= 2:
        num_hem = 8 + (class_id * 2)
        for _ in range(num_hem):
            x = np.random.randint(40, width-40)
            y = np.random.randint(40, height-40)
            cv2.rectangle(img, (x, y), (x+8, y+4), (255, 0, 0), -1)
    
    if class_id >= 3:
        num_spots = 10 + (class_id * 2)
        for _ in range(num_spots):
            x = np.random.randint(30, width-30)
            y = np.random.randint(30, height-30)
            cv2.circle(img, (x, y), 5, (255, 255, 200), -1)
    
    if class_id >= 4:
        for _ in range(8):
            start_x = np.random.randint(20, width-20)
            start_y = np.random.randint(20, height-20)
            end_x = start_x + np.random.randint(-30, 30)
            end_y = start_y + np.random.randint(-30, 30)
            cv2.line(img, (start_x, start_y), (end_x, end_y), (50, 200, 50), 2)
    
    # Add noise
    noise = np.random.randint(0, 20, img.shape, dtype=np.uint8)
    img = cv2.add(img, noise)
    
    return img

def create_sample_dataset():
    """Create sample dataset"""
    print("\n📁 Creating sample dataset structure...")
    
    base_dir = os.path.dirname(os.path.dirname(__file__))
    data_dir = os.path.join(base_dir, 'data')
    
    classes = {
        0: '0_No_DR',
        1: '1_Mild',
        2: '2_Moderate', 
        3: '3_Severe',
        4: '4_Proliferative_DR'
    }
    
    # Create directories
    for split in ['train', 'val']:
        for class_name in classes.values():
            dir_path = os.path.join(data_dir, split, class_name)
            os.makedirs(dir_path, exist_ok=True)
            print(f"✅ Created: {dir_path}")
    
    print("\n🎨 Creating synthetic retinal images...")
    
    # Create images
    for class_id, class_name in classes.items():
        for i in range(20):
            img = create_synthetic_retina_image(class_id, 224, 224)
            img_path = os.path.join(data_dir, 'train', class_name, f'img_{i:03d}.jpg')
            cv2.imwrite(img_path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
            
            if i < 5:
                val_path = os.path.join(data_dir, 'val', class_name, f'img_{i:03d}.jpg')
                cv2.imwrite(val_path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        
        print(f"✅ Created 20 images for {class_name}")
    
    # Create labels.csv
    labels_data = []
    for class_id, class_name in classes.items():
        for i in range(20):
            labels_data.append({
                'image_path': os.path.join('train', class_name, f'img_{i:03d}.jpg'),
                'diagnosis': class_name,
                'diagnosis_id': class_id
            })
    
    labels_df = pd.DataFrame(labels_data)
    labels_df.to_csv(os.path.join(data_dir, 'labels.csv'), index=False)
    print(f"\n✅ Created labels.csv with {len(labels_df)} entries")
    
    return data_dir

if __name__ == "__main__":
    print("=" * 60)
    print("🩺 DIABETIC RETINOPATHY DATASET SETUP")
    print("=" * 60)
    
    print("\nCreating sample synthetic dataset...")
    data_dir = create_sample_dataset()
    
    print("\n" + "=" * 60)
    print("✅ DATASET CREATED SUCCESSFULLY!")
    print(f"📍 Location: {data_dir}")
    print("📊 Dataset contains:")
    print("   - 100 training images (20 per DR stage)")
    print("   - 25 validation images (5 per DR stage)")
    print("   - labels.csv with annotations")
    print("=" * 60)
    
    print("\n🎯 NEXT STEPS:")
    print("1. Run: python train.py")
    print("2. Then run: python app.py")
    print("3. Finally start frontend: cd ../frontend && npm run dev")