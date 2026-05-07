# Study Notes

A simple full-stack notes app built with React, Express, and PostgreSQL. It includes full Create, Read, Update, and Delete functionality.

## Features

- Create a note with a title, category, and content
- Read all saved notes from PostgreSQL
- Update existing notes
- Delete notes
- Express API served from `/api/notes`
- React frontend built with Vite
- Ready for a single-service Railway deployment

## Tech Stack

- React + Vite
- Express.js
- PostgreSQL
- `pg` Node.js database driver

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/notes` | Read all notes |
| `POST` | `/api/notes` | Create a note |
| `PUT` | `/api/notes/:id` | Update a note |
| `DELETE` | `/api/notes/:id` | Delete a note |
| `GET` | `/api/health` | Health check |

