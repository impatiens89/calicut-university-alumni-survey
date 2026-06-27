# University of Calicut Alumni Association Survey Form

A professional, high-fidelity interactive web application for the **University of Calicut** to collect comprehensive details about Department Alumni Association activities over the last five academic years.

This application serves as a central hub for department officials to fill out, validate, and download survey data, as well as generate officially formatted printouts/PDFs for institutional archives and accreditation.

## Features

1. **Structured Multi-Section Stepper (Sections A to N)**:
   - Easily navigate through all 14 designated survey sections.
   - Interactive progress bar and sidebar index with completion checkmarks.
   - Next/Previous controls with local real-time validation for required fields.

2. **University of Calicut Branding & Premium UI/UX**:
   - Palette inspired by the university's traditional colors (Calicut Emerald Green & Academical Gold).
   - Modern typography ("Outfit" for headings, "Inter" for body) loaded from Google Fonts.
   - Subtle hover effects, card layout, and smooth section transitions.

3. **Dynamic Group Input Fields**:
   - Add, duplicate, and remove entries for dynamic arrays (e.g., Office Bearers, Meetings, Activities, Scholarships, Distinguished Alumni, Future Plans).
   - Fluid adding/removing of entries.

4. **Reliable Data Backups**:
   - **Auto-Save**: The form automatically saves changes to `localStorage`, so if the browser is closed or refreshed, no progress is lost.
   - **JSON Export/Import**: Download your responses as a structured JSON file. You can upload this file later to restore your draft and continue editing.

5. **Official Print/PDF Engine**:
   - Pressing **Print Form** formats the completed survey into an official university dossier (sans buttons, sidebar, and progress indicators) suitable for direct printing or saving as a PDF.

6. **Google Forms & Microsoft Forms Integration Hub**:
   - Built-in compatibility inspector showing how to recreate each field and section in Google Forms or Microsoft Forms.
   - Provides a mapping of field types (e.g., checkboxes, dropdowns, file uploads) and settings.

## File Structure

- [index.html](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/calicut-university-alumni-survey/index.html): Layout, forms, modals, SVGs, and templates.
- [styles.css](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/calicut-university-alumni-survey/styles.css): Complete custom styling system, micro-animations, variables, and `@media print` rules.
- [app.js](file:///C:/Users/ADMIN/.gemini/antigravity/scratch/calicut-university-alumni-survey/app.js): Core state engine, page transitions, validation, file upload mocking, local storage preservation, and JSON backup.

## How to Run

1. Simply double-click `index.html` to open the application in any modern web browser.
2. No backend, database, or build steps are required. Everything runs locally in the browser sandbox.
3. Recommended workspace: set `C:\Users\ADMIN\.gemini\antigravity\scratch\calicut-university-alumni-survey` as your active workspace for code edits.
