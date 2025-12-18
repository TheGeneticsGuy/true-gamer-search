

# True Gamer Search

**True Gamer Search** is a full-stack web application built on the MEAN stack (MongoDB, Express, Angular, Node.js) designed to help Steam users rediscover their gaming libraries and decide what to play next. It acts as a smart "Discovery Queue" for your own games by connecting to the Steam Web API, syncing your owned games and wishlist, and guiding you through a dynamic questionnaire to find the perfect game for your current mood and hardware.

![Example Profile](https://i.imgur.com/qrlAM2X.jpeg)

![Example Search 2](https://i.imgur.com/tD73q5T.jpeg)

![Example Search 3](https://i.imgur.com/VnlfiYG.jpeg)

The application serves as a demonstration of modern web development principles, including:
- **Component-based Architecture** with Angular for a reactive and modular UI.
- **RESTful API Design** using Node.js and Express to handle data logic and third-party API communication.
- **NoSQL Database Persistence** with MongoDB (Atlas) to store user profiles and game metadata.
- **Reactive State Management** using RxJS `BehaviorSubject` to create a seamless, real-time user experience between components.

---

## Features

- **Steam Library Sync:** Authenticates users via their public Steam ID or Steam Gamer Tag and syncs their entire game library and wishlist.
- **Dynamic Wizard:** A multi-step questionnaire that filters games based on platform (PC/Deck/VR), player type (Solo/Co-op/Multiplayer), time commitment, genres, and review scores.
- **Smart Game Queue:** Generates a curated queue of game recommendations based on your filters, fetching rich metadata like cover art, descriptions, and review scores just-in-time.

## Tech Stack

- **Frontend:** Angular 18+, TypeScript, Bootstrap 5
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **APIs:** Steam Web API