require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const walletRoutes = require('./routes/walletRoutes');

const app = express();

app.use(cors());  // Allows React (5173) to call Express (5000)
app.use(express.json());  // Parses incoming JSON into req.body

app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);

app.get('/', (req,res) => res.send('DBS SmartWallet API is running'));

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB Atlas');
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch((err) => console.error('MongoDB connection error:', err));