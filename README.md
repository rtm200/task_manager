# Task Manager App

A simple, minimal task manager built with a Nextjs and React Native for web app and mobile app. The app shows an interactive kanban board for moving tasks between `To Do`, `In Progress`, and `Done`. it stores tasks locally in sqlite database, keeps a trash bin for deleted items, and supports syncing between mobile and the web app over internal network by entering web device ip to mobile app.

## What it does

- Kanban-style task workflow with drag-and-drop support (web)
- Add tasks directly to any column
- Open task details in a modal
- Soft delete tasks and restore them from the trash
- Mobile-to-web or web-to-Mobile sync with merge logic (last-write-wins)
- Local storage for mobile persistence

## Screenshots

### Mobile

![Mobile App Screenshot](screenshots/mobile_1.jpg)
![Mobile App Screenshot](screenshots/mobile_2.jpg)
![Mobile App Screenshot](screenshots/mobile_3.jpg)
![Mobile App Screenshot](screenshots/mobile_4.jpg)


### Web app

![Web App Screenshot](screenshots/web.png)

## Run the web app

From the project root:

```bash
cd website
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

## Run the mobile app

mobile version supports expo you need to export an apk.
find online tutorial for expo apk generation.

## Notes

- `npm install` is only required once when dependencies change.
- The web project uses Next.js, Prisma, and a drag-and-drop kanban board.
- The mobile project uses Expo, AsyncStorage, and a shared task sync workflow.
