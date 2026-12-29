const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req,res) => {
    try {
        const {fullName, email, password} = req.body;
        if (!fullName || !email || !password){
            return res.status(400).json({ message: 'All fields are required.'});
        }

        const existingUser = await User.findOne({email});
        if (existingUser){
            return res.status(400).json({message: 'Email already registered.'});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({fullName, email, password: hashedPassword});
        const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: '1d'});

        res.status(201).json({
            token,
            user: {id: user._id, fullName: user.fullName, email: user.email, wallets: user.wallets}
        });
    } catch (err) {
        res.status(500).json({message: 'Server error during registration.'});
    }
});

// POST /api/auth/login
router.post('/login', async(req,res) => {
    try {
        const {email,password} = req.body;

        if (!email || !password){
            return res.status(400).json({ message: "Email and password are required."});
        }

        const user = await User.findOne({email});
        if (!user) return res.status(400).json({message: 'Invalid email or password.'});

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) return res.status(400).json({message: 'Invalid email or password.'});

        const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET, {expiresIn: '1d'});

        res.json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                wallets: user.wallets
            }
        });
    } catch (err) {
        res.status(500).json({message: 'Server error during login.'});
    }
});

module.exports = router;