// Part 1: Setup & Dashboard Route
const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const RATES_FROM_SGD = {SGD: 1, USD: 0.74, EUR: 0.68, JPY: 112.5};

// GET /api/wallet/dashboard
router.get('/dashboard', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        const transactions = await Transaction.find({userId: req.userId}).sort({createdAt: -1}).limit(20);
        res.json({user,transactions});
    } catch (err){
        res.status(500).json({message:'Failed to load dashboard.'});
    }
});

// Part 2: Peer-to-Peer Transfer Route
// POST /api/wallet/transfer
router.post('/transfer', authMiddleware, async(req,res) => {
    try {
        const {recipientEmail, currency, amount} = req.body;
        const numericAmount = Number(amount);

        if (!recipientEmail || !currency || isNaN(numericAmount) || numericAmount <= 0){
            return res.status(400).json({message: 'Enter a valid recipient and positive amount.'});
        }

        const sender = await User.findById(req.userId);
        const recipient = await User.findOne({email: recipientEmail.toLowerCase()});

        if (!recipient) return res.status(404).json({message: 'Recipient email not found.'});
        if (sender.email === recipient.email){
            return res.status(400).json({message: 'Cannot transfer to your own account.'});
        }

        if (sender.wallets[currency] < numericAmount){
            return res.status(400).json({message: `Insufficient ${currency} balance.`});
    }

        sender.wallets[currency] = Number((sender.wallets[currency] - numericAmount).toFixed(2));
        recipient.wallets[currency] = Number((recipient.wallets[currency] + numericAmount).toFixed(2));
        await sender.save();
        await recipient.save();

        await Transaction.create([
            {
                userId: sender._id, 
                type: 'TRANSFER_OUT', 
                amount: numericAmount, 
                currency, 
                counterpartyEmail: recipient.email, 
                description: `Transferred ${currency} ${numericAmount.toFixed(2)} to ${recipient.email}`
            },
            {
                userId: recipient._id, type: `TRANSFER_IN`, amount: numericAmount, currency, counterpartyEmail: sender.email, description: `Received ${currency} ${numericAmount.toFixed(2)} from ${sender.email}`
            }
        ]);

        res.json({message: 'Transfer successful!', wallets: sender.wallets});
    } catch (err) {
        res.status(500).json({message: 'Transfer failed.'});
    }
});

// Part 3: Currency Conversion Route & Export
// POST /api/wallet/convert
router.post('/convert', authMiddleware, async (req, res) => {
  try {
    const { fromCurrency, toCurrency, amount } = req.body;
    const numericAmount = Number(amount);

    if (
      fromCurrency === toCurrency ||
      isNaN(numericAmount) ||
      numericAmount <= 0
    ) {
      return res.status(400).json({
        message: 'Select two different currencies and a positive amount.',
      });
    }

    const user = await User.findById(req.userId);

    if (user.wallets[fromCurrency] < numericAmount) {
      return res.status(400).json({
        message: `Insufficient ${fromCurrency} balance.`,
      });
    }

    const amountInSGD = numericAmount / RATES_FROM_SGD[fromCurrency];
    const convertedAmount = Number(
      (amountInSGD * RATES_FROM_SGD[toCurrency]).toFixed(2)
    );

    user.wallets[fromCurrency] = Number(
      (user.wallets[fromCurrency] - numericAmount).toFixed(2)
    );

    user.wallets[toCurrency] = Number(
      (user.wallets[toCurrency] + convertedAmount).toFixed(2)
    );

    await user.save();

    await Transaction.create({
      userId: user._id,
      type: 'CONVERT',
      amount: numericAmount,
      currency: fromCurrency,
      targetCurrency: toCurrency,
      description: `Converted ${fromCurrency} ${numericAmount.toFixed(
        2
      )} to ${toCurrency} ${convertedAmount.toFixed(2)}`,
    });

    res.json({
      message: `Converted to ${toCurrency} ${convertedAmount}!`,
      wallets: user.wallets,
    });
  } catch (err) {
    res.status(500).json({
      message: 'Currency conversion failed.',
    });
  }
});

module.exports = router;