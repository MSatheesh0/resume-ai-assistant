
import { type Project } from '../types';

export const projects: Project[] = [
  {
    id: 'hotel-booking-system',
    title: 'Hotel Booking System',
    subtitle: 'A full-stack web application for seamless hotel reservations.',
    about: {
      problem: 'Travelers need a simple, reliable platform to find and book hotel rooms, while hotel managers require an efficient system to manage bookings and room availability.',
      objective: 'To develop a comprehensive, user-friendly hotel booking application that serves both customers and administrators.',
      background: 'The project was conceived to apply full-stack development skills to a real-world problem, focusing on database management, user authentication, and responsive UI design.',
      solution: 'A web platform built with the MERN stack (MongoDB, Express, React, Node.js) featuring secure user authentication, real-time room availability checks, and an admin dashboard for hotel management.',
    },
    techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT for Auth', 'Tailwind CSS'],
    features: [
      'Secure user registration and login.',
      'Search and filter hotels by location and date.',
      'View detailed hotel information and room types.',
      'Real-time booking and availability calendar.',
      'Admin dashboard for managing rooms, bookings, and users.',
      'Responsive design for mobile and desktop.',
    ],
    workflow: [
        'User signs up or logs into their account.',
        'User searches for available rooms for specific dates.',
        'The system queries the MongoDB database to check for room availability.',
        'User selects a room and proceeds to a secure (mock) payment gateway.',
        'Upon successful booking, the room status is updated, and a confirmation is sent.',
        'Administrators can log in to the dashboard to view and manage all bookings.',
    ],
    images: [
      'https://placehold.co/600x400/1a202c/93c5fd?text=Hotel+Listing',
      'https://placehold.co/600x400/1a202c/93c5fd?text=Booking+Form',
    ],
    githubUrl: 'https://github.com/your-username/hotel-booking-system', // Replace with actual URL
  },
  {
    id: 'chronic-disease-prediction',
    title: 'Machine Learning–Driven Prediction of Multiple Chronic Diseases',
    subtitle: 'A predictive model to identify risks of chronic diseases from health data.',
    about: {
        problem: 'Early detection of chronic diseases like diabetes and heart disease is critical for effective treatment. Healthcare providers need tools to identify at-risk patients proactively.',
        objective: 'To build and deploy a machine learning model that accurately predicts the likelihood of multiple chronic diseases based on patient health metrics.',
        background: 'This project leverages data science skills to address a pressing healthcare challenge, exploring various classification algorithms to find the most accurate predictive model.',
        solution: 'A Python-based application using Scikit-learn for model training and Streamlit for creating an interactive web interface where users can input health data and receive a risk assessment.',
    },
    techStack: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Streamlit', 'Jupyter Notebook'],
    features: [
      'Predicts risk for Diabetes, Heart Disease, and Kidney Disease.',
      'Interactive web interface for data input.',
      'Uses a trained Random Forest Classifier for high accuracy.',
      'Data preprocessing and feature scaling for model optimization.',
      'Clear visualization of prediction results.',
    ],
    workflow: [
        'A dataset containing patient health records is collected and preprocessed.',
        'Various machine learning models are trained and evaluated; the best-performing model is selected.',
        'The trained model is saved using pickle.',
        'A Streamlit application loads the model and presents a form for user input.',
        'User inputs their health metrics (e.g., glucose level, blood pressure).',
        'The model processes the input and returns a prediction with a confidence score.',
    ],
    images: [
      'https://placehold.co/600x400/1a202c/93c5fd?text=Prediction+Input',
      'https://placehold.co/600x400/1a202c/93c5fd?text=Result+Dashboard',
    ],
    githubUrl: 'https://github.com/your-username/disease-prediction', // Replace with actual URL
  },
  {
    id: 'holistic-harmony-ayurveda',
    title: 'Holistic Harmony: Customized Ayurveda for Modern Living',
    subtitle: 'A mobile application for personalized Ayurvedic wellness plans.',
    about: {
        problem: 'Many people are interested in Ayurveda but find it difficult to apply its principles to their modern, busy lifestyles. They need a simple, accessible guide.',
        objective: 'To create a mobile app that provides users with personalized Ayurvedic diet, lifestyle, and yoga recommendations based on their unique body type (dosha).',
        background: 'This project combines an interest in traditional wellness with mobile app development skills to create a practical, user-centric health application.',
        solution: 'A cross-platform mobile app built with Flutter and Firebase. It features a dosha assessment quiz, personalized daily routines, recipe suggestions, and yoga tutorials, with all user data stored securely in Firestore.',
    },
    techStack: ['Flutter', 'Dart', 'Firebase Firestore', 'Firebase Authentication'],
    features: [
      'Dosha assessment quiz to determine body type.',
      'Personalized daily and seasonal routine suggestions.',
      'Database of Ayurvedic recipes, filterable by dosha.',
      'Guided yoga and meditation session videos.',
      'User progress tracking and reminders.',
    ],
    workflow: [
        'New user completes a detailed questionnaire to determine their primary dosha.',
        'The app queries the Firestore database for routines and recipes that balance that dosha.',
        'A personalized dashboard is generated for the user.',
        'User can browse recipes, follow yoga tutorials, and log their daily activities.',
        'The app sends push notifications to remind the user of important daily routines.',
    ],
    images: [
      'https://placehold.co/400x600/1a202c/93c5fd?text=Dosha+Quiz',
      'https://placehold.co/400x600/1a202c/93c5fd?text=Daily+Routine',
    ],
    githubUrl: 'https://github.com/your-username/ayurveda-app', // Replace with actual URL
  },
  {
    id: 'automatic-irrigation-system',
    title: 'Automatic Irrigation System Using IoT',
    subtitle: 'A smart irrigation system that conserves water by automating watering cycles.',
    about: {
        problem: 'Manual watering of plants and agricultural fields is inefficient, leading to water wastage and suboptimal plant growth.',
        objective: 'To design and build an IoT-based system that automatically waters plants based on real-time soil moisture levels.',
        background: 'This project was developed to gain hands-on experience with IoT hardware, sensors, and cloud connectivity to solve a practical environmental problem.',
        solution: 'An Arduino-based system equipped with a soil moisture sensor, a water pump, and a Wi-Fi module. The sensor reads moisture levels and sends data to a cloud platform. The system then automatically activates the pump when moisture drops below a set threshold.',
    },
    techStack: ['Arduino', 'C++', 'ESP8266 Wi-Fi Module', 'Soil Moisture Sensor', 'ThingSpeak IoT Platform'],
    features: [
      'Real-time monitoring of soil moisture.',
      'Automatic activation/deactivation of the water pump.',
      'Data logging and visualization on a cloud dashboard.',
      'Configurable moisture threshold for different plant types.',
      'Low power consumption for long-term deployment.',
    ],
    workflow: [
        'The soil moisture sensor continuously measures the water content in the soil.',
        'The Arduino board reads the analog data from the sensor.',
        'If the moisture level is below the predefined threshold, the Arduino sends a signal to activate the water pump relay.',
        'The pump runs until the moisture level reaches the optimal point, then shuts off.',
        'Simultaneously, the ESP8266 module sends the sensor data to the ThingSpeak cloud platform for remote monitoring.',
    ],
    images: [
      'https://placehold.co/600x400/1a202c/93c5fd?text=IoT+Hardware',
      'https://placehold.co/600x400/1a202c/93c5fd?text=Cloud+Dashboard',
    ],
    githubUrl: 'https://github.com/your-username/iot-irrigation', // Replace with actual URL
  },
];
