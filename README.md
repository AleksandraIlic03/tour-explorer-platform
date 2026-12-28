# Tour Explorer Platform

A full-stack web application for creating, discovering and experiencing guided tours.
Authors build and publish tours, tourists buy them and follow them on a map, and
administrators manage the platform.

## Features

- **Tours**: authoring, search, purchase, execution, reviews, manuals and bundles
- **Challenges**: location-based challenges, badges and streaks
- **Shopping**: cart, wallet, coupons, sales, gifts and premium payments
- **Community**: clubs, blogs with comments, profiles, following and messages
- **Trip planning**: planner, diary, tour requests and an AI chatbot
- **Administration**: equipment, facilities, monuments and app ratings

## Tech stack

| Part | Technologies |
|---|---|
| Backend | C#, ASP.NET Core (.NET 8), PostgreSQL, modular architecture |
| Frontend | Angular 16, TypeScript, Leaflet maps, Chart.js |

## Project structure

```
backend/    ASP.NET Core API and modules (Stakeholders, Tours, Blog, Payments, Encounters)
frontend/   Angular application
```

## Running locally

Backend (needs a PostgreSQL database, see `backend/src/Explorer.API/appsettings.json`):

```
cd backend/src/Explorer.API
dotnet run
```

Frontend:

```
cd frontend/Explorer
npm install
npm start
```

## About

Team project for a software engineering course at the Faculty of Technical Sciences,
University of Novi Sad. This repository combines the team's original backend and
frontend repositories, with the full commit history of both.
