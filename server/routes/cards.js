const express = require('express');
const router = express.Router();
const Card = require('../models/Card');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// GET all cards for a board
router.get('/:boardId', async (req, res) => {
  try {
    const cards = await Card.find({ boardId: req.params.boardId })
      .sort({ position: 1 });
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE card
router.post('/', async (req, res) => {
  try {
    const { title, listId, boardId } = req.body;
    const lastCard = await Card.findOne({ listId }).sort({ position: -1 });
    const position = lastCard ? lastCard.position + 1 : 0;

    const card = new Card({ title, listId, boardId, position });
    await card.save();

    const io = req.app.get('io');
    io.to(boardId).emit('card:created', card);

    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE card
router.patch('/:id', async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!card) return res.status(404).json({ message: 'Card not found' });

    const io = req.app.get('io');
    io.to(card.boardId.toString()).emit('card:updated', card);

    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE card
router.delete('/:id', async (req, res) => {
  try {
    const card = await Card.findByIdAndDelete(req.params.id);
    if (!card) return res.status(404).json({ message: 'Card not found' });

    const io = req.app.get('io');
    io.to(card.boardId.toString()).emit('card:deleted', {
      cardId: req.params.id,
      listId: card.listId
    });

    res.json({ message: 'Card deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;