import express from 'express';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB, readDB, writeDB, generateId, recordDownload } from './server/db';
import { optionalAuth, protect, signToken, type AuthenticatedRequest } from './server/auth';
import { buildStudyMateZip } from './server/zipBuilder';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  // Connect to MongoDB and initialize the application state before accepting requests.
  await connectDB();
  await readDB();

  // Health Check
  app.get('/api/health', async (_req, res) => {
    res.json({ status: 'ok', app: 'StudyMate API' });
  });

  // Download full VS Code Project Zip
  app.get('/api/download-project', optionalAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const buffer = await buildStudyMateZip(false);
      await recordDownload({ userId: req.user?._id, email: req.user?.email, ip: req.ip, userAgent: req.get('user-agent') });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="studymate.zip"');
      res.send(buffer);
    } catch (err) {
      console.error('Zip generation error:', err);
      res.status(500).json({ message: 'Failed to generate project zip file.' });
    }
  });

  // ==================== AUTH ROUTES ====================
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { username, email, password } = req.body || {};
      if (!username || !email || !password) {
        res.status(400).json({ message: 'Username, email, and password are required.' });
        return;
      }
      if (String(username).trim().length < 2) {
        res.status(400).json({ message: 'Username must be at least 2 characters.' });
        return;
      }
      if (String(password).length < 6) {
        res.status(400).json({ message: 'Password must be at least 6 characters.' });
        return;
      }

      const db = await readDB();
      const normalizedEmail = String(email).toLowerCase().trim();
      if (db.users.some((u) => u.email === normalizedEmail)) {
        res.status(400).json({ message: 'An account with this email already exists.' });
        return;
      }

      const hashedPassword = await bcrypt.hash(String(password), 10);
      const newUser = {
        _id: generateId('user'),
        username: String(username).trim(),
        email: normalizedEmail,
        password: hashedPassword,
        bio: 'Student using StudyMate for active recall and quizzes.',
        createdAt: new Date().toISOString(),
      };

      db.users.push(newUser);
      await writeDB(db);

      const token = signToken({ userId: newUser._id, email: newUser.email });
      res.status(201).json({
        token,
        user: {
          _id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          bio: newUser.bio,
          createdAt: newUser.createdAt,
        },
      });
    } catch (error) {
      console.error('Registration failed:', error);
      res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required.' });
        return;
      }

      const db = await readDB();
      const normalizedEmail = String(email).toLowerCase().trim();
      const user = db.users.find((u) => u.email === normalizedEmail);
      if (!user) {
        res.status(401).json({ message: 'Invalid email or password.' });
        return;
      }

      const isMatch = await bcrypt.compare(String(password), user.password);
      if (!isMatch) {
        res.status(401).json({ message: 'Invalid email or password.' });
        return;
      }

      const token = signToken({ userId: user._id, email: user.email });
      res.json({
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          bio: user.bio,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      console.error('Login failed:', error);
      res.status(500).json({ message: 'Login failed. Please try again.' });
    }
  });

  app.get('/api/auth/me', protect, async (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // ==================== STUDY SETS ROUTES ====================
  app.get('/api/sets', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const { search, subject, mine, sort } = req.query;
    const db = await readDB();

    let sets = db.studySets;

    if (mine === 'true') {
      if (!req.user) {
        res.status(401).json({ message: 'Authentication required to view your sets.' });
        return;
      }
      sets = sets.filter((s) => s.userId === req.user!._id);
    } else if (req.user) {
      sets = sets.filter((s) => s.isPublic || s.userId === req.user!._id);
    } else {
      sets = sets.filter((s) => s.isPublic);
    }

    if (typeof subject === 'string' && subject && subject !== 'All') {
      sets = sets.filter((s) => s.subject === subject);
    }

    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      sets = sets.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.subject.toLowerCase().includes(q) ||
          s.cards.some(
            (c) => c.term.toLowerCase().includes(q) || c.definition.toLowerCase().includes(q)
          )
      );
    }

    const sorted = [...sets].sort((a, b) => {
      if (sort === 'trending') {
        return b.studyCount - a.studyCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json(sorted);
  });

  app.get('/api/sets/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const db = await readDB();
    const set = db.studySets.find((s) => s._id === req.params.id);
    if (!set) {
      res.status(404).json({ message: 'Study set not found.' });
      return;
    }
    if (!set.isPublic && (!req.user || set.userId !== req.user._id)) {
      res.status(403).json({ message: 'You do not have permission to view this private study set.' });
      return;
    }
    res.json(set);
  });

  app.post('/api/sets', protect, async (req: AuthenticatedRequest, res) => {
    const { title, description, subject, cards, isPublic } = req.body || {};
    if (!title || !subject || !Array.isArray(cards) || cards.length === 0) {
      res.status(400).json({ message: 'Title, subject, and at least one flashcard are required.' });
      return;
    }

    const cleanedCards = cards
      .filter((c) => c?.term?.trim() && c?.definition?.trim())
      .map((c) => ({
        _id: generateId('card'),
        term: String(c.term).trim(),
        definition: String(c.definition).trim(),
      }));

    if (cleanedCards.length === 0) {
      res.status(400).json({ message: 'Each flashcard must include both a term and definition.' });
      return;
    }

    const now = new Date().toISOString();
    const db = await readDB();
    const newSet = {
      _id: generateId('set'),
      title: String(title).trim(),
      description: String(description || '').trim(),
      subject: String(subject).trim(),
      cards: cleanedCards,
      userId: req.user!._id,
      authorName: req.user!.username,
      isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
      studyCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.studySets.unshift(newSet);
    await writeDB(db);
    res.status(201).json(newSet);
  });

  app.put('/api/sets/:id', protect, async (req: AuthenticatedRequest, res) => {
    const db = await readDB();
    const idx = db.studySets.findIndex((s) => s._id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: 'Study set not found.' });
      return;
    }

    const existing = db.studySets[idx];
    if (existing.userId !== req.user!._id) {
      res.status(403).json({ message: 'You can only edit your own study sets.' });
      return;
    }

    const { title, description, subject, cards, isPublic } = req.body || {};
    const updatedCards =
      Array.isArray(cards) && cards.length > 0
        ? cards
            .filter((c) => c?.term?.trim() && c?.definition?.trim())
            .map((c) => ({
              _id: c._id || generateId('card'),
              term: String(c.term).trim(),
              definition: String(c.definition).trim(),
            }))
        : existing.cards;

    if (updatedCards.length === 0) {
      res.status(400).json({ message: 'A study set must have at least one valid flashcard.' });
      return;
    }

    const updated = {
      ...existing,
      title: title ? String(title).trim() : existing.title,
      description: description !== undefined ? String(description).trim() : existing.description,
      subject: subject ? String(subject).trim() : existing.subject,
      isPublic: isPublic !== undefined ? Boolean(isPublic) : existing.isPublic,
      cards: updatedCards,
      updatedAt: new Date().toISOString(),
    };

    db.studySets[idx] = updated;
    await writeDB(db);
    res.json(updated);
  });

  app.delete('/api/sets/:id', protect, async (req: AuthenticatedRequest, res) => {
    const db = await readDB();
    const existing = db.studySets.find((s) => s._id === req.params.id);
    if (!existing) {
      res.status(404).json({ message: 'Study set not found.' });
      return;
    }
    if (existing.userId !== req.user!._id) {
      res.status(403).json({ message: 'You can only delete your own study sets.' });
      return;
    }

    db.studySets = db.studySets.filter((s) => s._id !== req.params.id);
    db.progress = db.progress.filter((p) => p.studySetId !== req.params.id);
    await writeDB(db);
    res.json({ message: 'Study set deleted successfully.' });
  });

  // ==================== LEARNING PROGRESS ROUTES ====================
  app.post('/api/progress', protect, async (req: AuthenticatedRequest, res) => {
    const {
      studySetId,
      knownCards = 0,
      stillLearningCards = 0,
      totalCards,
      score = 0,
      mode = 'study',
    } = req.body || {};

    if (!studySetId || !totalCards) {
      res.status(400).json({ message: 'studySetId and totalCards are required.' });
      return;
    }

    const db = await readDB();
    const setIdx = db.studySets.findIndex((s) => s._id === studySetId);
    if (setIdx === -1) {
      res.status(404).json({ message: 'Study set not found.' });
      return;
    }

    db.studySets[setIdx].studyCount = (db.studySets[setIdx].studyCount || 0) + 1;

    const existingIdx = db.progress.findIndex(
      (p) => p.userId === req.user!._id && p.studySetId === studySetId
    );
    const now = new Date().toISOString();

    const record = {
      _id: existingIdx >= 0 ? db.progress[existingIdx]._id : generateId('prog'),
      userId: req.user!._id,
      studySetId: String(studySetId),
      knownCards: Number(knownCards),
      stillLearningCards: Number(stillLearningCards),
      totalCards: Number(totalCards),
      score: Number(score),
      mode: (['study', 'quiz', 'learn'].includes(mode) ? mode : 'study') as 'study' | 'quiz' | 'learn',
      lastStudied: now,
    };

    if (existingIdx >= 0) {
      db.progress[existingIdx] = record;
    } else {
      db.progress.unshift(record);
    }

    await writeDB(db);
    res.json(record);
  });

  app.get('/api/progress', protect, async (req: AuthenticatedRequest, res) => {
    const db = await readDB();
    const userEntries = db.progress
      .filter((p) => p.userId === req.user!._id)
      .sort((a, b) => new Date(b.lastStudied).getTime() - new Date(a.lastStudied).getTime())
      .map((entry) => {
        const setObj = db.studySets.find((s) => s._id === entry.studySetId);
        if (!setObj) return null;
        return {
          ...entry,
          studySetId: setObj,
        };
      })
      .filter(Boolean);

    const mySets = db.studySets.filter((s) => s.userId === req.user!._id);
    const totalFlashcards = mySets.reduce((sum, s) => sum + s.cards.length, 0);
    const averageScore =
      userEntries.length > 0
        ? Math.round(
            userEntries.reduce((sum, e) => sum + (e?.score || 0), 0) / userEntries.length
          )
        : 0;

    res.json({
      entries: userEntries,
      stats: {
        totalStudySets: mySets.length,
        totalFlashcards,
        setsStudied: userEntries.length,
        averageScore,
      },
    });
  });

  // ==================== USER PROFILE ROUTES ====================
  app.get('/api/users/profile', protect, async (req: AuthenticatedRequest, res) => {
    const db = await readDB();
    const mySets = db.studySets.filter((s) => s.userId === req.user!._id);
    const myProgress = db.progress.filter((p) => p.userId === req.user!._id);
    const totalFlashcards = mySets.reduce((sum, s) => sum + s.cards.length, 0);
    const averageScore =
      myProgress.length > 0
        ? Math.round(myProgress.reduce((sum, p) => sum + (p.score || 0), 0) / myProgress.length)
        : 0;

    res.json({
      user: req.user,
      stats: {
        totalStudySets: mySets.length,
        totalFlashcards,
        setsStudied: myProgress.length,
        averageScore,
      },
    });
  });

  app.put('/api/users/profile', protect, async (req: AuthenticatedRequest, res) => {
    try {
      const db = await readDB();
      const idx = db.users.findIndex((u) => u._id === req.user!._id);
      if (idx === -1) {
        res.status(404).json({ message: 'User not found.' });
        return;
      }

      const { username, email, bio, password } = req.body || {};
      const current = db.users[idx];

      if (email && String(email).toLowerCase().trim() !== current.email) {
        const normalized = String(email).toLowerCase().trim();
        if (db.users.some((u) => u.email === normalized && u._id !== current._id)) {
          res.status(400).json({ message: 'That email address is already in use.' });
          return;
        }
        current.email = normalized;
      }

      if (username && String(username).trim().length >= 2) {
        current.username = String(username).trim();
        // Update authorName on user's study sets
        db.studySets = db.studySets.map((s) =>
          s.userId === current._id ? { ...s, authorName: current.username } : s
        );
      }

      if (bio !== undefined) {
        current.bio = String(bio).trim();
      }

      if (password && String(password).length >= 6) {
        current.password = await bcrypt.hash(String(password), 10);
      }

      db.users[idx] = current;
      await writeDB(db);

      res.json({
        user: {
          _id: current._id,
          username: current.username,
          email: current.email,
          bio: current.bio,
          createdAt: current.createdAt,
        },
      });
    } catch {
      res.status(500).json({ message: 'Failed to update profile.' });
    }
  });

  // ==================== VITE / STATIC SERVING ====================
  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Pre-build studymate.zip asynchronously after startup so it is ready immediately
  buildStudyMateZip(true).catch((err) => {
    console.error('Failed to pre-build studymate.zip:', err);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyMate server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
