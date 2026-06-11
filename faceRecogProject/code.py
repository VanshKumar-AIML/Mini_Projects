import numpy as np
import face_recognition
import cv2
import os
from datetime import datetime
import csv
from PIL import Image
import sys

# ==============================
# PATH TO EXTERNAL PHOTOS FOLDER
# ==============================

project_folder = os.path.dirname(os.path.abspath(__file__))
photos_folder = os.path.abspath(os.path.join(project_folder, '..', 'photos'))

if not os.path.exists(photos_folder):
    print(f"❌ 'photos' folder not found at: {photos_folder}")
    input("Press Enter to exit...")
    sys.exit()
    
# ==============================
# UNIVERSAL IMAGE LOADER FUNCTION
# ==============================

def load_any_image(image_path):
    """Load any image format and convert to RGB with dtype uint8."""
    try:
        img_array = np.fromfile(image_path, np.uint8)
        image = cv2.imdecode(img_array, cv2.IMREAD_UNCHANGED)
        if image is None:
            raise ValueError("OpenCV could not decode image")

        # Convert to RGB if needed
        if len(image.shape) == 2:  # Grayscale
            print(f"🟡 {image_path}: Converted GRAY to RGB")
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        elif image.shape[2] == 4:  # RGBA
            print(f"🟡 {image_path}: Converted RGBA to RGB")
            image = cv2.cvtColor(image, cv2.COLOR_RGBA2RGB)
        elif image.shape[2] == 3:  # BGR
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        else:
            raise ValueError("Unsupported channel format")

        image = image.astype(np.uint8)
        print(f"✅ OpenCV loaded: {image_path} | dtype: {image.dtype}")
        return image

    except Exception:
        try:
            pil_img = Image.open(image_path).convert("RGB")
            image = np.array(pil_img).astype(np.uint8)
            print(f"🟡 {image_path}: Loaded via PIL fallback | dtype: {image.dtype}")
            return image
        except Exception as e2:
            print(f"❌ {image_path}: Failed to load image - {e2}")
            return None
        
# ==============================
# SAFE FACE ENCODING
# ==============================

def safe_face_encoding(image, person_name):
    """Encode face with error handling."""
    if image is None:
        print(f"❌ {person_name}: Image is None")
        return None

    if not isinstance(image, np.ndarray):
        image = np.array(image)

    if image.dtype != np.uint8:
        image = image.astype(np.uint8)
        print(f"🟡 {person_name}: Converted dtype to uint8")

    # Ensure image is RGB
    if len(image.shape) == 2:  # Grayscale
        image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        print(f"🟡 {person_name}: Converted GRAY to RGB")
    elif image.shape[2] == 4:  # RGBA
        image = cv2.cvtColor(image, cv2.COLOR_RGBA2RGB)
        print(f"🟡 {person_name}: Converted RGBA to RGB")
    elif image.shape[2] != 3:
        print(f"❌ {person_name}: Unsupported channel format")
        return None

    print(f"🔍 {person_name}: Image shape = {image.shape}, dtype = {image.dtype}")

    try:
        encodings = face_recognition.face_encodings(image)
        if len(encodings) == 0:
            print(f"⚠ {person_name}: No face detected")
            return None
        print(f"✅ {person_name}: Face encoded")
        return encodings[0]
    except Exception as e:
        print(f"❌ {person_name}: Encoding error - {e}")
        return None

# ==============================
# LOAD AND ENCODE ALL IMAGES
# ==============================
print("=" * 60)
print(" FACE RECOGNITION ATTENDANCE SYSTEM")
print("=" * 60)
print(f"Loading faces from: {photos_folder}\n")

known_face_encoding = []
known_faces_names = []

image_files = [f for f in os.listdir(photos_folder)
               if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.heic', '.bmp'))]

if len(image_files) == 0:
    print(f"❌ No images found in '{photos_folder}' folder!")
    input("Press Enter to exit...")
    sys.exit()

for filename in image_files:
    image_path = os.path.join(photos_folder, filename)
    person_name = os.path.splitext(filename)[0]

    image = load_any_image(image_path)
    encoding = safe_face_encoding(image, person_name)

    if encoding is not None:
        known_face_encoding.append(encoding)
        known_faces_names.append(person_name)

if len(known_face_encoding) == 0:
    print("\n❌ No faces successfully encoded!")
    input("Press Enter to exit...")
    sys.exit()

print(f"\n✅ {len(known_face_encoding)} faces loaded")
print(f" Names: {', '.join(known_faces_names)}\n")

students = known_faces_names.copy()

# ==============================
# SETUP CSV
# ==============================
now = datetime.now()
current_date = now.strftime("%Y-%m-%d")
csv_filename = f"{current_date}.csv"

f = open(csv_filename, 'w+', newline='')
lnwriter = csv.writer(f)
lnwriter.writerow(['Name', 'Time'])  # Header

# ==============================
# START WEBCAM
# ==============================
print("=" * 60)
print("🎥 STARTING WEBCAM...")
print("=" * 60)

video_capture = cv2.VideoCapture(0)

if not video_capture.isOpened():
    print("❌ Cannot access webcam!")
    input("Press Enter to exit...")
    sys.exit()

print("✅ Webcam ready!")
print("\n📌 Instructions:")
print("  - Look at the camera for attendance")
print("  - Press 'q' or 'ESC' to quit\n")

face_locations = []
face_encodings = []
s = True

# ==============================
# MAIN LOOP
# ==============================
try:
    while True:
        ret, frame = video_capture.read()
        if not ret:
            print("⚠ Failed to grab frame")
            break

        small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
        rgb_small_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)

        if s:
            face_locations = face_recognition.face_locations(rgb_small_frame)
            face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)

            for face_encoding in face_encodings:
                matches = face_recognition.compare_faces(known_face_encoding, face_encoding)
                name = "Unknown"

                face_distance = face_recognition.face_distance(known_face_encoding, face_encoding)
                best_match_index = np.argmin(face_distance)

                if matches[best_match_index]:
                    name = known_faces_names[best_match_index]

                if name in known_faces_names and name in students:
                    students.remove(name)
                    current_time = datetime.now().strftime("%H:%M:%S")
                    lnwriter.writerow([name, current_time])
                    print(f"✅ {name.upper()} - Present at {current_time}")

        # Draw rectangles on faces
        for (top, right, bottom, left) in face_locations:
            top *= 4
            right *= 4
            bottom *= 4
            left *= 4
            cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)

        cv2.imshow('Attendance System - Press Q to Quit', frame)

        key = cv2.waitKey(1) & 0xFF
        if key == ord('q') or key == 27:  # q or ESC
            break

except KeyboardInterrupt:
    print("\n⚠ Interrupted by user")

finally:
    video_capture.release()
    cv2.destroyAllWindows()
    f.close()

    print("\n" + "=" * 60)
    print("🛑 ATTENDANCE SYSTEM STOPPED")
    print("=" * 60)
    print(f"📄 File: {csv_filename}")
    print(f"📊 Present: {len(known_faces_names) - len(students)}/{len(known_faces_names)}")

    if len(students) > 0:
        print(f"⚠ Absent: {', '.join(students)}")

    print("\n✅ Done!")
    input("Press Enter to exit...")