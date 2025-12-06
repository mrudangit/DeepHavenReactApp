# DeepHaven IrisGrid Table Viewer

A React application that connects to a DeepHaven server and displays tables using the IrisGrid component.

## Features

- Connect to a DeepHaven server
- Display DeepHaven tables using the IrisGrid component
- Interactive table viewer with all IrisGrid features (sorting, filtering, etc.)

## Prerequisites

- Node.js (v18 or higher recommended)
- A running DeepHaven server (default: http://localhost:10000)

## Installation

```bash
npm install
```

## Running the Application

```bash
npm run dev
```

This will start the development server, typically at http://localhost:5173

## Usage

1. Make sure your DeepHaven server is running
2. Enter the server URL (default: http://localhost:10000)
3. Enter the table name you want to display
4. Click "Load Table" to view the table in IrisGrid

## Project Structure

- `src/components/DeephavenTable.tsx` - Main component that connects to DeepHaven and renders the IrisGrid
- `src/App.tsx` - Main application with UI controls
- `src/main.tsx` - Application entry point with DeepHaven styles imported

## DeepHaven Setup

If you don't have a DeepHaven server running, you can start one using Docker:

```bash
docker run --rm -p 10000:10000 ghcr.io/deephaven/server:latest
```

Then create a sample table in the DeepHaven console:

```python
from deephaven import empty_table

# Create a sample table
my_table = empty_table(100).update([
    "ID = i",
    "Value = i * 2",
    "Name = `Item ` + i"
])
```

## Technologies Used

- React + TypeScript
- Vite
- DeepHaven IrisGrid
- DeepHaven JS API

## License

MIT
