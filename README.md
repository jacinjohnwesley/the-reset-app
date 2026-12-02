# Personal Health OS

A private, personal dashboard for building sustainable routines and tracking health-related patterns. This starter is designed for individual use and can be extended with nutrition, workout and secure cloud-sync modules.

## Current modules
- 90-day consistency programme
- Daily habit check-ins and reflections
- Weight, waist and sleep measurement history
- Weight trend visualisation
- Sleep logging and shift-work recovery guidance
- Health-plan reminders and activity safety prompts
- CSV export and JSON backup/restore
- Automatic migration from the earlier 90day-health-tracker-v1 browser data key

## Stack
- React 18 + TypeScript
- Vite
- Lucide React
- Browser local storage (first version)

## Run locally
Requires Node.js 20+ recommended.

- npm install
- npm run dev

## Production build
- npm run build
- npm run preview

The included netlify.toml sets the build command and dist publish directory, including a single-page-app fallback.

## Data and privacy
Application records are stored in local storage on the current browser and device. This starter does not provide authentication, encryption at rest, cloud backup or multi-device sync. Export backups regularly and protect access to the device. Before storing sensitive health information in a cloud service, add authentication, row-level access controls, private file storage, secure key handling, and a tested data export/deletion process.

Do not commit personal measurements, medical records, credentials or other sensitive user data to the repository.

## Medical scope
This is a personal tracking and habit-support tool, not a medical device, diagnostic system or substitute for professional care. Health guidance should be individualised with a qualified clinician.
