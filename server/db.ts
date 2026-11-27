
import type { DatabaseSchema } from './types';
import {
  MongoClient,
  type Db,
  type Collection,
  type Document,
  type AnyBulkWriteOperation,
} from 'mongodb';

import bcrypt from 'bcryptjs';
import type { UserRecord, StudySetRecord } from './types';
import { SAMPLE_STUDY_SETS, SEED_AUTHOR_ID } from './seedData';

// Use string IDs for MongoDB documents
type AppDocument = Document & {
  _id: string;
};

let client: MongoClient | null = null;
let database: Db | null = null;

let usersCollection: Collection<AppDocument> | null = null;
let studySetsCollection: Collection<AppDocument> | null = null;
let progressCollection: Collection<AppDocument> | null = null;
let downloadsCollection: Collection<Document> | null = null;

export async function connectDB(): Promise<void> {
  if (database) return;

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is missing. Add your MongoDB Atlas connection string to the environment variables.'
    );
  }

  client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000,
  });

  await client.connect();

  // ORIGINAL DATABASE NAME PRESERVED
  const databaseName = process.env.MONGODB_DB_NAME?.trim() || 'quizlet';

  database = client.db(databaseName);

  usersCollection = database.collection<AppDocument>('users');
  studySetsCollection = database.collection<AppDocument>('studySets');
  progressCollection = database.collection<AppDocument>('progress');
  downloadsCollection = database.collection<Document>('downloads');

  await usersCollection.createIndex({ email: 1 }, { unique: true });
  await studySetsCollection.createIndex({ userId: 1 });
  await progressCollection.createIndex({ userId: 1, studySetId: 1 });
  await downloadsCollection.createIndex({ downloadedAt: -1 });

  console.log(`Connected to MongoDB database: ${databaseName}`);
}

function initialDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync('StudyMate123!', 10);

  const curator: UserRecord = {
    _id: SEED_AUTHOR_ID,
    username: 'StudyMate Curators',
    email: 'curators@studymate.edu',
    password: passwordHash,
    bio: 'Academic curriculum team creating verified study sets across computer science, math, and sciences.',
    createdAt: now,
  };

  const demoStudent: UserRecord = {
    _id: 'user_demo_student',
    username: 'Alex Rivera',
    email: 'student@studymate.edu',
    password: passwordHash,
    bio: 'Computer Science undergraduate preparing for algorithms and systems finals.',
    createdAt: now,
  };

  const studySets: StudySetRecord[] = SAMPLE_STUDY_SETS.map((item, index) => {
    const date = new Date(
      Date.now() - index * 6 * 60 * 60 * 1000
    ).toISOString();

    return {
      ...item,
      createdAt: date,
      updatedAt: date,
    };
  });

  return {
    users: [curator, demoStudent],

    studySets,

    progress: [
      {
        _id: 'prog_demo_1',
        userId: demoStudent._id,
        studySetId: 'set_cs_dsa',
        knownCards: 6,
        stillLearningCards: 2,
        totalCards: 8,
        score: 88,
        mode: 'quiz',
        lastStudied: new Date(
          Date.now() - 90 * 60 * 1000
        ).toISOString(),
      },
      {
        _id: 'prog_demo_2',
        userId: demoStudent._id,
        studySetId: 'set_javascript_es6',
        knownCards: 5,
        stillLearningCards: 3,
        totalCards: 8,
        score: 75,
        mode: 'study',
        lastStudied: new Date(
          Date.now() - 18 * 60 * 60 * 1000
        ).toISOString(),
      },
    ],
  };
}

export async function readDB(): Promise<DatabaseSchema> {
  await connectDB();

  const [users, studySets, progress] = await Promise.all([
    usersCollection!.find({}).toArray(),
    studySetsCollection!.find({}).toArray(),
    progressCollection!.find({}).toArray(),
  ]);

  if (users.length || studySets.length || progress.length) {
    return {
      users: users as unknown as DatabaseSchema['users'],
      studySets: studySets as unknown as DatabaseSchema['studySets'],
      progress: progress as unknown as DatabaseSchema['progress'],
    };
  }

  const initial = initialDatabase();

  await writeDB(initial);

  return initial;
}

export async function writeDB(data: DatabaseSchema): Promise<void> {
  await connectDB();

  const syncCollection = async (
    collection: Collection<AppDocument>,
    records: AppDocument[]
  ): Promise<void> => {

    if (records.length) {
      const operations: AnyBulkWriteOperation<AppDocument>[] =
        records.map((record) => ({
          replaceOne: {
            filter: { _id: record._id },
            replacement: record,
            upsert: true,
          },
        }));

      await collection.bulkWrite(operations);
    }

    await collection.deleteMany({
      _id: {
        $nin: records.map((record) => record._id),
      },
    });
  };

  await Promise.all([
    syncCollection(
      usersCollection!,
      data.users as unknown as AppDocument[]
    ),

    syncCollection(
      studySetsCollection!,
      data.studySets as unknown as AppDocument[]
    ),

    syncCollection(
      progressCollection!,
      data.progress as unknown as AppDocument[]
    ),
  ]);
}

export async function recordDownload(details: {
  userId?: string;
  email?: string;
  ip?: string;
  userAgent?: string;
}): Promise<void> {
  await connectDB();

  await downloadsCollection!.insertOne({
    ...details,
    downloadedAt: new Date(),
    fileName: 'studymate.zip',
  });
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
