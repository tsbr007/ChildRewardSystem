# Joe's Reward System

A delightful, gamified full-stack web application built to encourage and track positive behavior. Features a clean React frontend dashboard and a robust FastAPI Python backend to securely manage rewards, deductions, and motivational quotes.

## 🌟 Features

*   **Interactive Dashboard:** A clean, modern UI displaying total earned amount, recent achievements, a live clock with the current date, and an inspirational quote.
*   **Parent Mode Security:** Critical features (adding rewards, recording deductions) are safely locked behind a PIN code. 
*   **Auto-Filling "Good Works":** A dynamic dropdown intelligently pre-fills the correct star rating and reward amount based on predefined good actions.
*   **Custom Reward Engine:** Supports adding entirely new, custom rewards on the fly, seamlessly adding them to the database for future auto-filling.
*   **Hidden Deductions:** Deductions secretly subtract from the total balance without publishing negative entries to the main achievement feed (saving them to a private text file instead).
*   **Centralized Configuration:** All application ports, API URLs, and the secure Parent PIN are managed dynamically through a single `app.properties` file.
*   **Lightweight Persistence:** Uses fast, local JSON and TXT files for data storage, requiring zero database setup.

## 🚀 Getting Started

### Prerequisites
*   [Python 3.8+](https://www.python.org/downloads/)
*   [Node.js (npm)](https://nodejs.org/en/)

### Installation
Simply run the automatic setup script located in the root directory:
```bash
install.bat
```
*This will create the Python virtual environment, install backend requirements, and install all Node modules for the frontend.*

### Launching the Application
The easiest way to start both the Python backend and React frontend is to run:
```bash
launch.bat
```
*This smart script reads your `app.properties` file, checks if the servers are already running, boots them up if necessary, and automatically opens the dashboard in your default web browser.*

*(Alternatively, you can run `run.bat` to simply fire up both terminal windows side-by-side).*

## ⚙️ Configuration

You can fully customize the application by editing the files listed below:

### `app.properties` (Root Directory)
Manages core system variables:
*   `BACKEND_PORT`: The port the FastAPI server runs on (Default: 8001)
*   `FRONTEND_PORT`: The port the Vite dev server runs on (Default: 5180)
*   `PARENT_PIN`: The 8-digit security PIN used to unlock the dashboard (Default: 22718558)

### `backend/good_works.txt`
A pipe-separated list of predefined achievements that map to the frontend dropdown.
**Format:** `Description | Stars | Amount`
**Example:** `Helped with chores|4|10`

### `backend/quotes.txt`
A list of motivational quotes. The frontend randomly selects one to display at the bottom of the dashboard on load. Add one quote per line.

### Avatar Image (`frontend/public/profile.jpg`)
Replace this file with any square `.jpg` image of your choice to update the avatar in the top right corner of the dashboard! If removed, it elegantly falls back to a default "J" placeholder.

## 🧹 Resetting Data

If you ever need to clear all achievements, deductions, and history:
1. Open a terminal.
2. Run `python backend/reset.py`.
3. Follow the on-screen prompt to confirm the reset.

## 🛠️ Built With
*   **Frontend:** React, Vite, Lucide Icons
*   **Backend:** Python, FastAPI, Uvicorn, Pydantic
*   **Storage:** Local JSON & TXT

## 👨‍💻 Author
**Developed by: Balaji Rajan**
