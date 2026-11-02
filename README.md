# CSC481-Software-Dev-Project

## Running both front end and back end (Newest instructions)
1. First do npm install in both front end and back end directories to get all the dependencies
2. Then we can run npm start in the root directory of the project to start both vite and the backend server
(We can come back to this and have npm install run on startup as a script in both directories prior as it's separate command but that can come later)


## Getting started (frontend)

1. Install Node.js (LTS) — https://nodejs.org
2. Once you clone there repo you're goning to want to use the terminal to move into the frontend folder: `cd frontend`
3. Then you'll install the dependencies since they're ignored by the .gitignore: `npm install`
4. Start the dev server so you can edit the front end on the fly: `npm run dev`
5. Open the URL it prints to see changes(usually http://localhost:5173)

> Note: we will have to run `npm install` again anytime `package.json` changes (e.g. after pulling someone else's changes that added a new library).


## Getting started (backend)

1. Install Node.js (LTS) — https://nodejs.org
2. Once you clone there repo you're goning to want to use the terminal to move into the frontend folder: `cd backend`
3. Then you'll install the dependencies since they're ignored by the .gitignore: `npm install`
4. Start the node server so you can make calls to the API: `node server.js`
5. You can make calls using the `curl` command or by specifying what you want to search with the URL (usually http://localhost:3000). Example of a call that you can just view in your web browser "http://localhost:3000/api/search?q=harry". 
6. Eventually we will want to store the users info inside this DB but we will come to that point later

> Note: we will have to run `npm install` again anytime `package.json` changes (e.g. after pulling someone else's changes that added a new library).

### Our set of books we read from

We're reading from this data set [Best Books Ever](https://zenodo.org/records/4265096) since it has descriptions and everything we could possibly need. It has around 50,000 books so it's more than enough and only takes up 70mb of space. 
