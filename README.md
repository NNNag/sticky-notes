🗒️ Sticky Notes – React + TypeScript

A single-page Sticky Notes web application built with React and TypeScript, featuring draggable notes, persistence, accessibility checks, and automated testing.

This project was implemented without third-party UI libraries to demonstrate core front-end engineering skills, state management, event handling, and testability.

✨ Features
Core Requirements (Implemented)

✅ Create a new note at a predefined position and size

✅ Move notes by dragging

✅ Delete notes by dragging them into a trash zone

Bonus Features (Implemented)

🎨 Change note colors

✍️ Edit note text

🧱 Bring notes to front when clicked (z-index handling)

💾 Persist notes using localStorage

🌐 Mock asynchronous REST API for saving/loading notes

♿ Accessibility testing using axe-core

🧪 End-to-end testing using Cypress

🛠️ Tech Stack

Language: TypeScript

Framework: React

Build Tool: Vite

Testing: Cypress (E2E), cypress-axe (Accessibility)

Storage: localStorage

Mock API: Asynchronous mock using setTimeout

🖥️ Browser Support

The application targets modern desktop browsers and has been validated using automated tests.

Browser	Support
Google Chrome	✅ Latest versions
Mozilla Firefox	✅ Latest versions
Microsoft Edge	✅ Latest versions

ℹ️ Cypress runs tests in Chromium-based browsers. Firefox compatibility is ensured by using standard, well-supported web APIs.

♿ Accessibility

Accessibility checks are integrated using axe-core:

Keyboard-accessible controls

Proper ARIA labels

Semantic interactive elements

Automated accessibility tests via Cypress

Run accessibility tests to detect violations early and keep the UI accessible.

🧪 Testing
End-to-End Tests (Cypress)

The test suite covers:

Note creation

Editing text

Color changes

Dragging notes

Deleting notes via trash zone

Z-index (bring to front)

Persistence after reload

Accessibility checks (axe)

All tests are stable and deterministic, handling async behavior correctly.

🚀 Getting Started
Prerequisites

Node.js 18+

npm or yarn

Installation
npm install

Run the App
npm run dev


The app will be available at:

http://localhost:5173

🧪 Run Tests
Cypress (E2E + Accessibility)
npx cypress open


or

npx cypress run