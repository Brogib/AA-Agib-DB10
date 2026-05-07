import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT id, title, category, content, created_at, updated_at
      FROM notes
      ORDER BY created_at DESC, id DESC
    `);

    res.json({ notes: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const title = cleanText(req.body.title);
  const category = cleanText(req.body.category);
  const content = cleanText(req.body.content);

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required.' });
  }

  try {
    const result = await pool.query(
      `
        INSERT INTO notes (title, category, content)
        VALUES ($1, $2, $3)
        RETURNING id, title, category, content, created_at, updated_at
      `,
      [title, category || null, content]
    );

    res.status(201).json({ note: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  const title = cleanText(req.body.title);
  const category = cleanText(req.body.category);
  const content = cleanText(req.body.content);

  if (!id) {
    return res.status(400).json({ message: 'Invalid note id.' });
  }

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required.' });
  }

  try {
    const result = await pool.query(
      `
        UPDATE notes
        SET title = $1,
            category = $2,
            content = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING id, title, category, content, created_at, updated_at
      `,
      [title, category || null, content, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    res.json({ note: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: 'Invalid note id.' });
  }

  try {
    const result = await pool.query(
      `
        DELETE FROM notes
        WHERE id = $1
        RETURNING id
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    res.json({ deletedId: result.rows[0].id });
  } catch (error) {
    next(error);
  }
});

router.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

export default router;
