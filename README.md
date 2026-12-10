# LGUSync

**Know before you go.** LGUSync shows the requirements, fees and steps for local government services in one place, so citizens can prepare their documents before visiting the office.

The high-fidelity prototype covers four cities: Ormoc City, Maasin City, Candijay and Isabel. It includes a service finder with a requirements checklist, an "Ask an LGU representative" chat, light and dark mode, and a staff area for managing services.

**Live prototype:** https://thunderous-sundae-230f76.netlify.app/

## Run it locally

### 1. Install Node.js

Download the LTS version from https://nodejs.org if you don't have it yet. To check, run `node -v` in a terminal.

### 2. Clone the project

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
```

### 3. Install the dependencies

```bash
npm install
```

This creates the `node_modules` folder. It isn't stored in the repo, so every teammate has to run this once.

### 4. Start the development server

```bash
npm run dev
```

The terminal prints a local address (for example `http://localhost:5173`). Open it in your browser. The page reloads automatically when you save a file.

## Other commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates the production build in the `dist` folder |
| `npm run preview` | Previews the production build locally |

## Project structure

```
src/
  App.tsx        All pages and components
  index.css      All styles, including the dark theme
  assets/        City photos
public/          Static files
index.html       Page shell
```

## Staff login (prototype)

The staff area is a demo. On the login page, enter any name and pass key to sign in.

## Notes

- `node_modules` and `dist` are not committed. They are rebuilt by the commands above.
- If `npm run dev` fails, delete the `node_modules` folder, run `npm install` again, then retry.
- If the port is already in use, Vite picks the next free one and prints it in the terminal.
