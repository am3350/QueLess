# QueueLess Walkthrough & Demo Guide

QueueLess is a real-time, virtual queue and appointment token management system designed to minimize physical wait lines. This guide showcases the key user flows and administrator control desk.

---

## 📹 Demo Video

Here is a full browser-recorded video of the QueueLess application walkthrough, covering both the Customer flow and Admin dashboard sections. We provide both WebP and GIF animations to ensure compatibility across all presentation programs:

* **Animated WebP Version** (Modern web standard, optimized size):
  ![QueueLess Application Demo Walkthrough (WebP)](./demo/queueless_demo.webp)
* **Animated GIF Version** (High compatibility for PowerPoint/Slides):
  ![QueueLess Application Demo Walkthrough (GIF)](./demo/queueless_demo.gif)

---

## 👤 Customer Flow

### 1. Landing Page
The application launches to a clean, modern glassmorphic landing page designed with an aesthetic dark theme.

![QueueLess Landing Page](./demo/landing_page.png)

### 2. Customer Dashboard
After logging in, customers are greeted with an overview of their active queue tickets and quick links to book new appointments.

![Customer Dashboard Overview](./demo/customer_dashboard.png)

### 3. Step 1: Select Service
Customers can select their desired department or service. Each service card displays an estimated average duration.

![Booking Step 1: Service Selection](./demo/booking_step_1.png)

### 4. Step 4: Confirm Ticket
After picking a date and available time slot, the customer reviews their details and generates a ticket.

![Booking Step 4: Confirmation](./demo/booking_confirm.png)

### 5. Ticket Generated Successfully
A sequential token number (e.g., `AO-002`) is dynamically generated. Confetti triggers to celebrate a successful booking.

![Booking Step 5: Success Ticket](./demo/booking_success.png)

### 6. Live Dashboard Update
The active token now appears on the customer's dashboard, showing live wait position and status updates.

![Customer Dashboard with Ticket](./demo/dashboard_with_ticket.png)

---

## 🔑 Administrator Flow

### 1. Admin Dashboard
Administrative users have a dedicated overview of system-wide metrics, including total today's bookings, average wait times, active counters, and load status.

![Admin Dashboard Overview](./demo/admin_dashboard.png)

### 2. Queue Control Desk
The Queue Control desk displays the live active queue. Administrators can call the next customer, snooze tickets, or update counters.

![Queue Control Desk](./demo/admin_queue_control.png)

### 3. Manage Bookings
A searchable, filterable list allows administrators to view, edit, or cancel appointments.

![Manage Bookings panel](./demo/admin_bookings.png)

### 4. Business Analytics
High-quality visual charts generated using Recharts display traffic trends, hourly booking loads, and average waiting times.

![Business Analytics charts](./demo/admin_analytics.png)
