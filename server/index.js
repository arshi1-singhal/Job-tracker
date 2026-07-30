require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const app = express();

const Board = require('./models/Board');
const List = require('./models/List');
const Card = require('./models/Card');
const authMiddleware = require('./middleware/auth');
const user= require ('../server/models/User');






const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST', 'PATCH', 'DELETE'] }
});
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));

app.use('/api/boards', require('./routes/boards'));
app.use('/api/lists', require('./routes/lists'));
app.use('/api/cards', require('./routes/cards'));

console.log(process.env.MONGO_URI);



mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log('MongoDB error:', err));

// test route to confirm server is running
app.get('/', (req, res) => {
  res.json({ message: 'JobTracker server is running!' });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  socket.on('joinBoard', (boardId) => socket.join(boardId));
  socket.on('disconnect', () => console.log('User disconnected'));
});

app.set('io', io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));