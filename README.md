# MIST460_Kemp

GitHub URL:     https://github.com/jrk00032-pixel/MIST460_Kemp.git
Server Name:    mist460-server-kemp
Database Name:  mist460-rdb-kemp

## Run Roomfinder locally

From the repository root, start FastAPI in one terminal:

```powershell
py -m pip install -r API/requirements.txt
py -m uvicorn main_apis:app --app-dir API --reload
```

Open [Roomfinder](http://127.0.0.1:8000/) to view the build served by FastAPI.

For frontend development, open a second terminal and run:

```powershell
cd UI
npm install
npm run dev
```

Open the URL Vite prints. The dev server forwards room requests to FastAPI on port 8000.

## Rebuild the frontend for FastAPI

From the `UI` folder, build and copy the output into `API/static`:

```powershell
npm run build
Copy-Item dist/index.html ../API/static/index.html -Force
Copy-Item dist/assets/* ../API/static/assets/ -Force
```

Edit `UI/index.html` and the files in `UI/src` when making frontend changes.
