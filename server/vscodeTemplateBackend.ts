import { SAMPLE_STUDY_SETS } from './seedData';

export function getBackendFiles(): Record<string, string> {
  const cleanSeedSets = SAMPLE_STUDY_SETS.map((set) => ({
    title: set.title,
    description: set.description,
    subject: set.subject,
    isPublic: true,
    studyCount: set.studyCount,
    cards: set.cards.map((c) => ({ term: c.term, definition: c.definition })),
  }));

  return {
    'backend/package.json': `{
  "name": "studymate-backend",
  "version": "1.0.0",
  "description": "StudyMate Smart Learning Platform REST API",
  "main": "server.js",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seed/sampleSets.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.5.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}
`,
    'backend/.env.example': `PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/studymate
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
`,
    'backend/config/db.js': `import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error(\`MongoDB Connection Error: \${error.message}\`);
    process.exit(1);
  }
};

export default connectDB;
`,
    'backend/models/User.js': `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    minlength: [2, 'Username must be at least 2 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  bio: {
    type: String,
    default: 'Student using StudyMate for smarter active recall.',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
`,
    'backend/models/StudySet.js': `import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema({
  term: {
    type: String,
    required: [true, 'Card term or question is required'],
    trim: true,
  },
  definition: {
    type: String,
    required: [true, 'Card definition or answer is required'],
    trim: true,
  },
});

const studySetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Study set title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    cards: {
      type: [flashcardSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'A study set must contain at least one flashcard',
      },
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: {
      type: String,
      default: 'StudyMate Student',
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    studyCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const StudySet = mongoose.model('StudySet', studySetSchema);
export default StudySet;
`,
    'backend/models/Progress.js': `import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  studySetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudySet',
    required: true,
  },
  knownCards: {
    type: Number,
    default: 0,
  },
  stillLearningCards: {
    type: Number,
    default: 0,
  },
  totalCards: {
    type: Number,
    required: true,
  },
  score: {
    type: Number,
    default: 0,
  },
  mode: {
    type: String,
    enum: ['study', 'quiz', 'learn'],
    default: 'study',
  },
  lastStudied: {
    type: Date,
    default: Date.now,
  },
});

progressSchema.index({ userId: 1, studySetId: 1 }, { unique: true });

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;
`,
    'backend/middleware/authMiddleware.js': `import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User account not found' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch {
      req.user = null;
    }
  }
  next();
};
`,
    'backend/middleware/errorMiddleware.js': `export const notFound = (req, res, next) => {
  const error = new Error(\`Route not found - \${req.originalUrl}\`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
`,
    'backend/controllers/authController.js': `import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const registerUser = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide username, email, and password' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: req.user });
};
`,
    'backend/controllers/setController.js': `import StudySet from '../models/StudySet.js';
import Progress from '../models/Progress.js';

export const createStudySet = async (req, res, next) => {
  try {
    const { title, description, subject, cards, isPublic } = req.body;
    if (!title || !subject || !Array.isArray(cards) || cards.length === 0) {
      return res.status(400).json({ message: 'Title, subject, and at least one flashcard are required' });
    }

    const cleanedCards = cards
      .filter((c) => c.term?.trim() && c.definition?.trim())
      .map((c) => ({ term: c.term.trim(), definition: c.definition.trim() }));

    if (cleanedCards.length === 0) {
      return res.status(400).json({ message: 'Each flashcard must include both a term and definition' });
    }

    const studySet = await StudySet.create({
      title: title.trim(),
      description: (description || '').trim(),
      subject: subject.trim(),
      cards: cleanedCards,
      userId: req.user._id,
      authorName: req.user.username,
      isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
    });

    res.status(201).json(studySet);
  } catch (error) {
    next(error);
  }
};

export const getStudySets = async (req, res, next) => {
  try {
    const { search, subject, mine, sort } = req.query;
    const query = {};

    if (mine === 'true') {
      if (!req.user) return res.status(401).json({ message: 'Authentication required' });
      query.userId = req.user._id;
    } else if (req.user) {
      query.$or = [{ isPublic: true }, { userId: req.user._id }];
    } else {
      query.isPublic = true;
    }

    if (subject && subject !== 'All') {
      query.subject = subject;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            { title: regex },
            { description: regex },
            { subject: regex },
            { 'cards.term': regex },
          ],
        },
      ];
    }

    const sortOption = sort === 'trending' ? { studyCount: -1, createdAt: -1 } : { createdAt: -1 };
    const sets = await StudySet.find(query).sort(sortOption);
    res.json(sets);
  } catch (error) {
    next(error);
  }
};

export const getStudySetById = async (req, res, next) => {
  try {
    const set = await StudySet.findById(req.params.id);
    if (!set) {
      return res.status(404).json({ message: 'Study set not found' });
    }
    if (!set.isPublic && (!req.user || set.userId.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'You do not have permission to view this private set' });
    }
    res.json(set);
  } catch (error) {
    next(error);
  }
};

export const updateStudySet = async (req, res, next) => {
  try {
    const set = await StudySet.findById(req.params.id);
    if (!set) {
      return res.status(404).json({ message: 'Study set not found' });
    }
    if (set.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own study sets' });
    }

    const { title, description, subject, cards, isPublic } = req.body;
    if (title) set.title = title.trim();
    if (description !== undefined) set.description = description.trim();
    if (subject) set.subject = subject.trim();
    if (isPublic !== undefined) set.isPublic = Boolean(isPublic);
    if (Array.isArray(cards) && cards.length > 0) {
      set.cards = cards
        .filter((c) => c.term?.trim() && c.definition?.trim())
        .map((c) => ({ term: c.term.trim(), definition: c.definition.trim() }));
    }

    const updated = await set.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteStudySet = async (req, res, next) => {
  try {
    const set = await StudySet.findById(req.params.id);
    if (!set) {
      return res.status(404).json({ message: 'Study set not found' });
    }
    if (set.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own study sets' });
    }

    await Progress.deleteMany({ studySetId: set._id });
    await set.deleteOne();
    res.json({ message: 'Study set deleted successfully' });
  } catch (error) {
    next(error);
  }
};
`,
    'backend/controllers/progressController.js': `import Progress from '../models/Progress.js';
import StudySet from '../models/StudySet.js';

export const saveProgress = async (req, res, next) => {
  try {
    const { studySetId, knownCards = 0, stillLearningCards = 0, totalCards, score = 0, mode = 'study' } = req.body;
    if (!studySetId || !totalCards) {
      return res.status(400).json({ message: 'studySetId and totalCards are required' });
    }

    const set = await StudySet.findById(studySetId);
    if (!set) {
      return res.status(404).json({ message: 'Study set not found' });
    }

    set.studyCount = (set.studyCount || 0) + 1;
    await set.save();

    const progress = await Progress.findOneAndUpdate(
      { userId: req.user._id, studySetId },
      {
        knownCards,
        stillLearningCards,
        totalCards,
        score,
        mode,
        lastStudied: new Date(),
      },
      { new: true, upsert: true }
    );

    res.json(progress);
  } catch (error) {
    next(error);
  }
};

export const getProgress = async (req, res, next) => {
  try {
    const entries = await Progress.find({ userId: req.user._id })
      .populate('studySetId', 'title subject cards authorName description')
      .sort({ lastStudied: -1 });

    const validEntries = entries.filter((item) => item.studySetId !== null);
    const mySets = await StudySet.find({ userId: req.user._id });
    const totalFlashcards = mySets.reduce((sum, s) => sum + s.cards.length, 0);
    const avgScore =
      validEntries.length > 0
        ? Math.round(validEntries.reduce((sum, e) => sum + (e.score || 0), 0) / validEntries.length)
        : 0;

    res.json({
      entries: validEntries,
      stats: {
        totalStudySets: mySets.length,
        totalFlashcards,
        setsStudied: validEntries.length,
        averageScore: avgScore,
      },
    });
  } catch (error) {
    next(error);
  }
};
`,
    'backend/controllers/userController.js': `import User from '../models/User.js';
import StudySet from '../models/StudySet.js';
import Progress from '../models/Progress.js';

export const getUserProfile = async (req, res, next) => {
  try {
    const mySets = await StudySet.find({ userId: req.user._id });
    const progressEntries = await Progress.find({ userId: req.user._id });
    const totalFlashcards = mySets.reduce((sum, s) => sum + s.cards.length, 0);
    const averageScore =
      progressEntries.length > 0
        ? Math.round(progressEntries.reduce((sum, p) => sum + (p.score || 0), 0) / progressEntries.length)
        : 0;

    res.json({
      user: req.user,
      stats: {
        totalStudySets: mySets.length,
        totalFlashcards,
        setsStudied: progressEntries.length,
        averageScore,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { username, email, bio, password } = req.body;
    if (username && username.trim().length >= 2) user.username = username.trim();
    if (email) user.email = email.toLowerCase().trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (password && password.length >= 6) user.password = password;

    await user.save();
    res.json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
`,
    'backend/routes/authRoutes.js': `import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

export default router;
`,
    'backend/routes/setRoutes.js': `import express from 'express';
import {
  createStudySet,
  getStudySets,
  getStudySetById,
  updateStudySet,
  deleteStudySet,
} from '../controllers/setController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(optionalAuth, getStudySets).post(protect, createStudySet);
router
  .route('/:id')
  .get(optionalAuth, getStudySetById)
  .put(protect, updateStudySet)
  .delete(protect, deleteStudySet);

export default router;
`,
    'backend/routes/progressRoutes.js': `import express from 'express';
import { saveProgress, getProgress } from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getProgress).post(protect, saveProgress);

export default router;
`,
    'backend/routes/userRoutes.js': `import express from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

export default router;
`,
    'backend/seed/sampleSets.js': `import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import StudySet from '../models/StudySet.js';

dotenv.config();

const sampleSets = ${JSON.stringify(cleanSeedSets, null, 2)};

const seedDatabase = async () => {
  try {
    await connectDB();

    let curator = await User.findOne({ email: 'curators@studymate.edu' });
    if (!curator) {
      curator = await User.create({
        username: 'StudyMate Curators',
        email: 'curators@studymate.edu',
        password: 'StudyMate123!',
        bio: 'Academic curriculum team creating verified study sets.',
      });
    }

    let demoStudent = await User.findOne({ email: 'student@studymate.edu' });
    if (!demoStudent) {
      demoStudent = await User.create({
        username: 'Alex Rivera',
        email: 'student@studymate.edu',
        password: 'StudyMate123!',
        bio: 'Computer Science undergraduate preparing for exams.',
      });
    }

    const existingCount = await StudySet.countDocuments();
    if (existingCount === 0) {
      const docs = sampleSets.map((s) => ({
        ...s,
        userId: curator._id,
        authorName: curator.username,
      }));
      await StudySet.insertMany(docs);
      console.log('Seeded 8 sample StudySets successfully!');
    } else {
      console.log('StudySets already exist; skipping duplicate seed.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
`,
    'backend/server.js': `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import setRoutes from './routes/setRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();
connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'StudyMate API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/sets', setRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(\`StudyMate backend running at http://localhost:\${PORT}\`);
});
`,
  };
}
