# NeuroCare - Android Mobile Application

NeuroCare is an **Android mobile application** developed using **React Native and Expo** as part of a final-year Computer Science project focused on the early detection of stroke risk in adults.

The application provides a mobile interface for managing patient health information, monitoring health indicators, and supporting healthcare-related workflows.

---

## Project Overview

NeuroCare was developed as the **mobile application component** of a broader stroke-risk prediction project.

The project combines:

* **Machine Learning** for stroke-risk prediction
* **Android Mobile Application Development**
* **Firebase** for authentication and backend data handling
* **Data Visualization** for presenting health-related information

---

## Features

* Patient health profile management
* Health information and vital tracking
* Health data visualization
* Daily care and scheduling functionality
* User authentication and backend data management
* Android mobile application interface

---

## Machine Learning Integration

NeuroCare forms the **mobile application component** of the broader stroke-risk prediction project.

The project consists of two main components:

### Machine Learning Model

A machine learning model was developed using **Python and Scikit-learn** to predict stroke risk based on demographic and clinical health indicators.

### NeuroCare Mobile Application

NeuroCare provides the Android interface for interacting with patient health information and the stroke-risk assessment workflow.

The two components are designed to work together as part of an end-to-end healthcare-oriented system.

---

## Technology Stack

| Technology                 | Purpose                                  |
| -------------------------- | ---------------------------------------- |
| **React Native**           | Android mobile application development   |
| **Expo**                   | Development and application tooling      |
| **TypeScript**             | Application development                  |
| **Expo Router**            | File-based navigation                    |
| **React Native Paper**     | UI components                            |
| **Firebase**               | Authentication and backend data handling |
| **React Native Chart Kit** | Data visualization                       |
| **react-native-svg**       | Chart and graphical rendering            |
| **AsyncStorage**           | Local data storage                       |
| **React Native Calendars** | Calendar and scheduling functionality    |

---

## Project Structure

```text
NEUROCARE2024/
├── app/                  # Application screens and Expo Router routes
├── assets/               # Images, fonts, and static assets
├── tsconfig.json         # TypeScript configuration
├── package.json          # Project dependencies and scripts
└── README.md             # Project documentation
```

The project uses **Expo Router** and file-based routing, with application screens developed inside the `app` directory.

---

# Getting Started

## Prerequisites

Ensure you have the following installed:

* **Node.js** v18 or higher
* **npm** or **yarn**
* **Expo Go** on an Android device, or
* An Android emulator

## Installation

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

### 2. Navigate to the Project

```bash
cd NEUROCARE2024
```

### 3. Install Dependencies

```bash
npm install
```

---

## Running the Application

Start the Expo development server:

```bash
npx expo start
```

After starting the development server, scan the generated QR code using **Expo Go on an Android device**.

Alternatively, you can launch the application on an Android emulator using:

```bash
npx expo start --android
```

---

## Backend & Environment Configuration

NeuroCare uses **Firebase** for authentication and backend data handling.

If environment variables or external backend services are required, create a `.env` file in the project root and configure the required values for local development.

**Do not commit API keys, Firebase credentials, or other sensitive configuration files to the repository.**

---

## Project Context

NeuroCare was developed as part of a **Bachelor of Science in Computer Science final-year project** investigating machine learning for the early detection of stroke risk in adults.

The project brings together:

* Machine Learning
* Android Mobile Application Development
* Database Management
* User Interface Design
* Software Engineering
* Healthcare Technology

---

## Disclaimer

NeuroCare is an **academic/research project** and is not intended to replace professional medical advice, diagnosis, or treatment.

---

## Future Development

Potential future improvements include:

* Direct integration of the trained machine learning model with the mobile application
* API-based communication between the mobile application and prediction model
* Improved offline functionality
* Expanded health monitoring features
* Additional data visualization capabilities
* Further testing and validation using locally relevant healthcare data

---

## Author

Developed as part of a Bachelor of Science in Computer Science final-year project.
