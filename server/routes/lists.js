const express = require('express');
const router = express.Router();
const List = require('../models/List');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// GET all lists for a board
router.get('/:boardId', async (req, res) => {
  try {
    const lists = await List.find({ boardId: req.params.boardId })
      .sort({ position: 1 });
    res.json(lists);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE list
router.post('/', async (req, res) => {
  try {
    const { title, boardId } = req.body;
    const lastList = await List.findOne({ boardId }).sort({ position: -1 });
    const position = lastList ? lastList.position + 1 : 0;

    const list = new List({ title, boardId, position });
    await list.save();

    const io = req.app.get('io');
    io.to(boardId).emit('list:created', list);

    res.status(201).json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE list
router.delete('/:id', async (req, res) => {
  try {
    const list = await List.findByIdAndDelete(req.params.id);
    if (!list) return res.status(404).json({ message: 'List not found' });

    const io = req.app.get('io');
    io.to(list.boardId.toString()).emit('list:deleted', { listId: req.params.id });

    res.json({ message: 'List deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;