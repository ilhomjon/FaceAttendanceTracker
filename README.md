# Face Attendance Tracker

This project is a role-based attendance management system that utilizes facial recognition for secure and automated tracking. It is designed to streamline user registration and attendance reporting across different organizational levels.

---

## 🚀 Features

### **1. Role-Based Access Control (RBAC)**
The system is divided into three distinct roles, each with specific permissions:

* **SuperAdmin:** Overviews the entire system, managing global settings and high-level administrative tasks.
* **Manager:** * **User Creation:** Register new employees or members into the system.
    * **Tracking Reports:** Monitor real-time attendance logs.
    * **Advanced Analytics:** Access detailed reports on attendance trends and history.
* **User:** * **Profile Management:** Update personal information.
    * **Face Capture:** Register and update facial data via the "Capture Picture" feature to ensure accurate recognition.

### **2. Facial Recognition Engine**
The core of the application uses computer vision to identify users. Instead of traditional badges or PINs, users simply face the camera to log their presence.

---

## 🛠️ Project Structure



| Feature | SuperAdmin | Manager | User |
| :--- | :---: | :---: | :---: |
| System Configuration | ✅ | ❌ | ❌ |
| Create User/Manager | ✅ | ✅ | ❌ |
| View Attendance Reports | ✅ | ✅ | ❌ |
| Update Own Profile | ✅ | ✅ | ✅ |
| Face Capture/Registration| ✅ | ✅ | ✅ |

---

## 💻 Installation & Setup

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/your-username/face-attendance-tracker.git
    ```
2.  **Install Dependencies:**
    Ensure you have Python installed, then run:
    ```bash
    pip install -r requirements.txt
    ```
3.  **Run the Application:**
    ```bash
    python main.py
    ```

---

## 📸 Usage

### **User Registration**
1.  A **Manager** creates the user profile in the dashboard.
2.  The **User** logs in and navigates to the "Update Profile" section.
3.  Click **Capture Picture** to initialize the camera and save the facial encoding to the database.

### **Tracking Attendance**
1.  Launch the tracking module.
2.  The system identifies the face in the frame.
3.  Upon a successful match, the attendance is marked with a timestamp in the database.

---

## 🛡️ Security
* **Data Privacy:** Facial data is converted into numerical encodings (vectors) rather than storing raw images where possible.
* **Authentication:** Secure login ensures only authorized users can access the management dashboards.
