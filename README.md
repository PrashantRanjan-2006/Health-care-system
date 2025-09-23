Nabha Telemedicine – Healthcare for Everyone 🌐🏥

A responsive web platform designed to connect rural communities with quality healthcare services. The app focuses on telemedicine, multilingual support, and offline capabilities to ensure healthcare access for everyone.

📌 Features

Home Page (home.html)

Modern, mobile-first interface built with TailwindCSS

Hospital & pharmacy locator with real-time map (Leaflet + OpenStreetMap)

Statistics showing impact (villages served, doctors active, etc.)

Multilingual support: Punjabi, Hindi, and English

Login Page (login.html)

Secure login for Patients, Doctors, Pharmacists, and Hospital Admins

Emergency access button

Works offline with end-to-end encryption

Signup Page (signup.html)

Quick role-based registration (Patient, Doctor, Pharmacist, Admin)

Captures user details (village, district, medical info)

Password strength indicator and data-sharing consent

Offline-friendly and multilingual

Technology Stack

Frontend: HTML5, CSS3, TailwindCSS

Mapping: Leaflet.js + OpenStreetMap

Authentication & Database: Firebase (Auth + Firestore)

Responsive Design: Fully optimized for mobile and low-bandwidth usage

🚀 Getting Started

Clone the repository:

git clone https://github.com/yourusername/nabha-telemedicine.git
cd nabha-telemedicine


Open home.html in your browser to view the homepage.

Configure your Firebase project and update Firebase credentials in the <script type="module"> blocks of home.html, login.html, and signup.html.

🗂 Project Structure
nabha-telemedicine/
├── home.html      # Main landing page
├── login.html     # User login page
└── signup.html    # User signup page

📝 Roadmap / Work in Progress

Live video consultations integration

AI-powered health insights

Real-time medicine stock updates

Additional languages

🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you’d like to change.

📜 License

This project is licensed under the MIT License – see the LICENSE
 file for details.
