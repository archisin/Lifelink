# Life Link Project - Group Member Contributions

Here is the detailed breakdown of every group member's work and the technology stack/algorithms used behind their respective modules.

## 1. Sachin - Chatbot and Forecasting

### **Work Overview**
Sachin was responsible for the intelligent assistant features of the application, including the AI-powered Chatbot and the Health Forecasting/Diet Planning engine.

### **Key Features**
- **AI Chatbot**: A floating conversational assistant capable of answering health-related queries.
- **Health Forecasting**:
    - **Medication Tracker**: Schedule management for prescriptions with "Take" actions.
    - **Smart Notifications**: Browser notifications and email simulations for missed doses.
    - **AI Diet Planner**: Generates personalized 7-day diet plans based on user sickness.
- **Prescription Scanning**: Integration for uploading and processing prescriptions.

### **Technology & Logic Used**
- **Frontend**: React (State Management), **Framer Motion** (Smooth UI transitions/animations).
- **AI Integration**: **Google Gemini API** (`../lib/gemini`).
    - *Logic*: Uses prompt engineering to instruct the AI to return data in strict JSON format for the diet plan, allowing the UI to render it programmatically rather than just displaying raw text.
- **Browser APIs**: **Notification API** for real-time alerts.
- **Logic**:
    - **Context Management**: The chatbot maintains a history of the conversation to provide context-aware responses.
    - **OCR Simulation**: Handling of scanned data for medication scheduling.

---

## 2. Archi - Search Doctor Interface and Backend Algo

### **Work Overview**
Archi focused on the core Doctor Discovery functionalities, implementing the search interface and the algorithms that power sorting and filtering.

### **Key Features**
- **Advanced Search**: Ability to search by Doctor Name, City, or Symptoms.
- **Symptom Mapping**: "Backend" logic that interprets symptoms (e.g., "headache") and automatically routes to the correct specialty (e.g., "Neurologist").
- **Dynamic Sorting**: Users can sort doctors by **Distance (Nearby)**, **Rating**, **Experience**, and **Fees**.
- **Geolocation Integration**: Auto-detects user location to find the nearest specialists.

### **Technology & Logic Used**
- **Frontend**: React, Custom Hooks (`useGeolocation`).
- **Algorithms**:
    - **Symptom-to-Specialty Mapping**: A dictionary-based lookup algorithm that maps user keywords (symptoms) to medical specialties for accurate filtering.
    - **Distance Calculation**: Implements distance logic (approximate calculation) to compute the distance between the user's coordinates and the doctor's location.
    - **Multi-Filter Logic**: A composite filtering implementation that simultaneously applies text search, specialty matching, and distance thresholds.
- **Data Persistence**: Uses `localStorage` to simulate a database, allowing new doctors/appointments to be saved and retrieved dynamically.

---

## 3. Ashika - Blood Bank Interface and Backend Algo

### **Work Overview**
Ashika built the Blood Bank interface, focusing on critical availability transparency and location-based services for emergency situations.

### **Key Features**
- **Real-Time Stock Availability**: Visual indicators (Critical/Low/Medium/High) showing blood unit levels.
- **Location-Based Sorting**: Automatically sorts blood banks from nearest to farthest.
- **Interactive Map**: Integration of map views (`Leaflet`) to visualize blood banks relative to the user.
- **Emergency Request System**: A modal interface for users to submit urgent blood requests.

### **Technology & Logic Used**
- **Frontend**: React, Framer Motion (for list animations).
- **Algorithms**:
    - **Haversine Formula**: Explicit implementation of the mathematical formula to calculate the exact distance between two points on a sphere (User Lat/Long vs. Blood Bank Lat/Long) for accurate sorting.
    - **Stock Logic**: Conditional logic to determine status colors (Red for Critical < 10 units, Green for High > 70 units).
- **Backend Simulation**:
    - **Request Persistence**: Stores high-priority blood requests in local storage, which feeds into the Blood Bank Dashboard.

---

## 4. Nandini - Blood Bank Dashboard and Doctor Dashboard

### **Work Overview**
Nandini developed the administrative dashboards for both Doctors and Blood Banks, creating the "backend" management interfaces where the actual operations happen.

### **Key Features**
- **Doctor Dashboard**:
    - **Appointment Management**: View upcoming appointments, mark them as Completed or Cancelled.
    - **Profile Overview**: Displays doctor ratings, hospital affiliation, and stats.
- **Blood Bank Dashboard**:
    - **Stock Management**: Inventory system to Increment/Decrement blood units (A+, B-, etc.) which updates the public facing page in real-time.
    - **Request Handling**: Interface to Approve (Fulfill) or Reject incoming blood requests from patients.

### **Technology & Logic Used**
- **Frontend**: React, React Router (Protected Routes/Navigation).
- **Data Management (Backend Simulation)**:
    - **CRUD Operations**: Implemented Create, Read, Update functionalities using `localStorage`.
    - **Relational Logic**:
        - *Doctor Dashboard*: Filters global appointments to show ONLY those matching the logged-in doctor's name.
        - *Blood Bank Dashboard*: Updates to stock levels instantly propagate to the "current bank" object and the "global registry," ensuring Ashika's public page shows the new data immediately.
- **State Management**: Handling complex state for tab switching (Stock vs. Requests) and asynchronous data loading.
