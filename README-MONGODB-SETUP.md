# StudyMate — MongoDB Atlas setup

This version stores application data in MongoDB Atlas instead of the local `data/studymate.json` file. It keeps the existing API routes and stores users, study sets, learning progress and project ZIP downloads in separate MongoDB collections: `users`, `studySets`, `progress` and `downloads`.

## 1. Create a MongoDB Atlas database
1. Create a free cluster at https://www.mongodb.com/atlas.
2. In **Database Access**, create a database user and save its password.
3. In **Network Access**, add your Render service's outbound IP range if you have one; for a quick test you can temporarily allow `0.0.0.0/0` (all IPs), then tighten access later.
4. Select **Connect → Drivers**, choose Node.js, and copy the connection string. Replace `<password>` with your database user's password. URL-encode special characters in the password.

## 2. Configure Render environment variables
Open Render → your Web Service → Environment and add:
- `MONGODB_URI` = your complete Atlas connection string
- `MONGODB_DB_NAME` = `studymate`
- `JWT_SECRET` = a long random secret (do not use the example value)
- `NODE_ENV` = `production`

Do not commit the real URI or passwords to GitHub.

## 3. Render commands
- Build Command: `npm install && npm run build`
- Start Command: `npm start`

Commit and push the updated project, then trigger a Render deploy. The server will fail to start if `MONGODB_URI` is missing or Atlas cannot be reached; check the Render logs for the connection error.

## 4. Verify the database
After the service starts and a user registers, open Atlas → **Database → Browse Collections** → database `studymate`. You should see `users`, `studySets`, `progress` and `downloads`. New registrations appear as documents in `users`. After someone downloads the project ZIP, the `downloads` collection receives a separate document with the download time, optional user ID/email, IP and user-agent.

The server preserves the existing API and data model while synchronizing each entity type into its own collection. The initial database is seeded with the app's existing demo accounts and sample study sets when all three application collections are empty.
