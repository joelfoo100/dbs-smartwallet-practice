const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {type: String, required: true},
    email: {type: String, required: true, unique: true, lowercase:true},
    password: {type: String, required: true},
    wallets: {
        SGD: {type: Number, default: 1000.00},
        USD: {type: Number, default: 100.00},
        EUR: {type: Number, default: 0.00},
        JPY: {type: Number, default: 0.00}
    }
}, {timestamps: true});

module.exports = mongoose.model('User', userSchema);