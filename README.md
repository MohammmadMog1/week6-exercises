# Project File Structure

```text
Week6/
├── .env
├── package.json
└── src/
    ├── Exercise/
    │   ├── curl_test.txt
    │   ├── Ex1_and_Ex2.js
    │   ├── Ex3_and_Ex4.js
    │   ├── Ex5.js
    │   ├── Ex6&7-File_Storage/
    │   │   ├── data/
    │   │   │   └── items.json
    │   │   └── src/
    │   │       ├── router.js
    │   │       ├── server.js
    │   │       └── storage.js
    │   └── Ex8-API_design_first/
    │       ├── API_CONTRACT.md
    │       └── src/
    │       └── data/
    └── training/
        ├── app.js
        └── logger.js
```

## Main parts

- `Ex1_and_Ex2.js` through `Ex5.js`: exercise files.
- `Ex6&7-File_Storage/`: file-backed API exercise; `server.js` starts the app, `router.js` handles routes, `storage.js` manages file storage, and `data/items.json` stores items.
- `Ex8-API_design_first/`: API-first exercise and its contract.
- `training/`: training app and logger.
- `package.json`: project package configuration.
- `.env`: environment configuration file; its values are intentionally not shown.
