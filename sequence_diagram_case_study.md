# Case Study for Sequence Diagram: Appointment Management Workflow

## 1. Description
This case study illustrates the interaction between a Pet Owner, the Pet Care Management System (PCMS), and the Clinic Administrator during the appointment booking process. It demonstrates how data flows from the user interface to the database and how automated notifications are triggered.

## 2. Actors and Objects
*   **Pet Owner (Actor):** The user who initiates the appointment request.
*   **Clinic Administrator (Actor):** The staff member who reviews and approves requests.
*   **PCMS Web Interface (Object):** The front-end application (React) that interacts with users.
*   **Firestore Database (Object):** The centralized data storage (NoSQL) for appointments and notifications.

## 3. The Sequence of Events
1.  **Initiation:** The Pet Owner selects a pet, service, and preferred date/time through the web interface.
2.  **Data Persistence:** The system validates the input and sends a request to Firestore to create a new appointment document with a `Pending` status.
3.  **Review:** The Clinic Administrator logs into the Admin Panel, which fetches all `Pending` appointments from Firestore.
4.  **Approval:** The Admin reviews the details and clicks the "Confirm" button.
5.  **Status Update:** The system sends an update command to Firestore to change the status from `Pending` to `Confirmed`.
6.  **Automated Notification:** Simultaneously, the system generates a notification log entry in the `notifications` collection with the channel set to `SMS` or `Email`.
7.  **Finalization:** The Pet Owner's dashboard reflects the updated status, and the owner is alerted via the notification center.

## 4. Visual Representation (Mermaid)
```mermaid
sequenceDiagram
    autonumber
    actor Owner as Pet Owner
    participant Web as PCMS Web Interface
    participant DB as Firestore Database
    actor Admin as Clinic Admin

    Owner->>Web: Select Service, Date & Time
    Web->>DB: Save Appointment (Status: Pending)
    DB-->>Web: Confirmation Received
    Web-->>Owner: Display "Request Sent"

    Admin->>Web: View Pending Appointments
    Web->>DB: Fetch Pending Requests
    DB-->>Web: Return Data
    Admin->>Web: Click "Confirm" Appointment
    Web->>DB: Update Status to "Confirmed"
    Web->>DB: Create Notification (Channel: SMS)
    DB-->>Web: Update Successful
    
    Web-->>Owner: Display Notification Alert
    Owner->>Web: View Confirmed Appointment
```
