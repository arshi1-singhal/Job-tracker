const express = require('express');
const router = express.Router();
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// GET all boards
router.get('/', async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.user.userId });
    res.json(boards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE board
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    const board = new Board({ title, owner: req.user.userId });
    await board.save();

    const defaultLists = ['Applied', 'Interviewing', 'Offer', 'Rejected'];
    for (let i = 0; i < defaultLists.length; i++) {
      const list = new List({
        title: defaultLists[i],
        boardId: board._id,
        position: i
      });
      await list.save();
    }

    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE board
router.delete('/:id', async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });

    if (board.owner.toString() !== req.user.userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Card.deleteMany({ boardId: req.params.id });
    await List.deleteMany({ boardId: req.params.id });
    await Board.findByIdAndDelete(req.params.id);

    res.json({ message: 'Board deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;