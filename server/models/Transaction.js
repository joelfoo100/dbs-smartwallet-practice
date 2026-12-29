const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', requried: true},
    type: {type: String, enum: ['TRANSFER_OUT', 'TRANSFER_IN', 'CONVERT'], required: true},
    amount: {type: Number, required: true},
    currency: {type: String, required: true},
    targetCurrency: {type: String},
    counterpartyEmail: {type: String},
    description: {type: String, required: true}
}, {timestamps: true});

module.exports = mongoose.model('Transaction', transactionSchema)