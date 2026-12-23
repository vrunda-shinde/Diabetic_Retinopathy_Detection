# create_test_images.py - Create test images for all 5 DR stages
import cv2
import numpy as np
import os
import math

def create_test_image(class_id, class_name):
    """Create a test image for specific DR stage"""
    size = 224
    img = np.zeros((size, size, 3), dtype=np.uint8)
    center = size // 2
    
    # Background with gradient
    for y in range(size):
        for x in range(size):
            dist = np.sqrt((x - center)**2 + (y - center)**2)
            intensity = max(0, 255 - int(dist * 1.2))
            img[y, x] = [int(intensity * 0.3), int(intensity * 0.4), int(intensity * 0.8)]
    
    # Optic disc
    cv2.circle(img, (center, center), 35, (180, 160, 140), -1)
    cv2.circle(img, (center, center), 28, (200, 180, 160), -1)
    
    # Blood vessels
    for angle in range(0, 360, 10):
        rad = math.radians(angle)
        end_x = int(center + 80 * math.cos(rad))
        end_y = int(center + 80 * math.sin(rad))
        cv2.line(img, (center, center), (end_x, end_y), (120, 60, 60), 2)
    
    # Add DR-specific features
    if class_id >= 1:  # Mild - Microaneurysms
        for _ in range(10):
            x = np.random.randint(40, size-40)
            y = np.random.randint(40, size-40)
            cv2.circle(img, (x, y), 3, (255, 50, 50), -1)
    
    if class_id >= 2:  # Moderate - Hemorrhages
        for _ in range(15):
            x = np.random.randint(35, size-35)
            y = np.random.randint(35, size-35)
            cv2.rectangle(img, (x, y), (x+10, y+5), (255, 0, 0), -1)
    
    if class_id >= 3:  # Severe - Exudates
        for _ in range(20):
            x = np.random.randint(30, size-30)
            y = np.random.randint(30, size-30)
            cv2.circle(img, (x, y), 6, (255, 255, 200), -1)
    
    if class_id >= 4:  # Proliferative - New vessels
        for _ in range(10):
            x1 = np.random.randint(20, size-20)
            y1 = np.random.randint(20, size-20)
            x2 = x1 + np.random.randint(-30, 30)
            y2 = y1 + np.random.randint(-30, 30)
            cv2.line(img, (x1, y1), (x2, y2), (50, 200, 50), 2)
    
    # Save image
    os.makedirs('test_images', exist_ok=True)
    filename = f'test_images/{class_name}.jpg'
    cv2.imwrite(filename, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
    print(f"✅ Created: {filename}")
    return filename

# Create all 5 test images
test_cases = [
    (0, "0_No_DR"),
    (1, "1_Mild_DR"),
    (2, "2_Moderate_DR"),
    (3, "3_Severe_DR"),
    (4, "4_Proliferative_DR")
]

print("=" * 60)
print("📸 Creating Test Images for All DR Stages")
print("=" * 60)

for class_id, class_name in test_cases:
    create_test_image(class_id, class_name)

print("\n" + "=" * 60)
print("✅ Test images created successfully!")
print("📁 Location: backend/test_images/")
print("\n📋 Test Cases:")
print("   1. 0_No_DR.jpg - Healthy retina")
print("   2. 1_Mild_DR.jpg - Mild NPDR")
print("   3. 2_Moderate_DR.jpg - Moderate NPDR")
print("   4. 3_Severe_DR.jpg - Severe NPDR")
print("   5. 4_Proliferative_DR.jpg - Proliferative DR")
print("=" * 60)