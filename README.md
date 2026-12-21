# File Share

Simple file sharing app built with Node.js, Express, MongoDB and Multer.

## Features

- upload files
- optional password protection
- download counter
- simple web UI

## Setup

1. Install dependencies

```bash
npm install
```

2. Create a `.env` file

```env
PORT=3000
DATABASE_URL=mongodb://127.0.0.1:27017/fileshare
```

3. Start the app

```bash
npm run devStart
```

Open `http://localhost:3000`
