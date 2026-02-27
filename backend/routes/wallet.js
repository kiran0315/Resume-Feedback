const express = require('express');
const router  = express.Router();
const mongoose= require('mongoose');
const { protect } = require('../middleware/auth');

let Wallet;
try { Wallet = mongoose.model('Wallet'); }
catch {
  const TS = new mongoose.Schema({ type:{type:String,enum:['credit','debit']}, amount:Number, description:String, status:{type:String,default:'completed'}, reference:String, createdAt:{type:Date,default:Date.now} });
  const WS = new mongoose.Schema({ userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true}, balance:{type:Number,default:0}, transactions:[TS] }, {timestamps:true});
  Wallet = mongoose.model('Wallet', WS);
}

// Get wallet
router.get('/', protect, async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) wallet = await Wallet.create({ userId: req.user._id, balance: 0 });
    res.json(wallet);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Add money (simulate payment)
router.post('/add', protect, async (req, res) => {
  try {
    const { amount, paymentMethod, upiId, cardLast4 } = req.body;
    if (!amount || amount < 10) return res.status(400).json({ message: 'Minimum add amount is ₹10' });
    if (amount > 10000) return res.status(400).json({ message: 'Maximum add amount is ₹10,000' });

    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) wallet = await Wallet.create({ userId: req.user._id, balance: 0 });

    const ref = 'TXN' + Date.now();
    wallet.balance += Number(amount);
    wallet.transactions.unshift({
      type: 'credit',
      amount: Number(amount),
      description: `Added via ${paymentMethod === 'upi' ? 'UPI (' + upiId + ')' : paymentMethod === 'card' ? 'Card ending ' + cardLast4 : 'Net Banking'}`,
      status: 'completed',
      reference: ref,
    });
    await wallet.save();
    res.json({ wallet, reference: ref, message: `₹${amount} added successfully!` });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Deduct money (for chat sessions)
router.post('/deduct', protect, async (req, res) => {
  try {
    const { amount, description } = req.body;
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet || wallet.balance < amount) return res.status(400).json({ message: 'Insufficient wallet balance. Please add money.' });
    wallet.balance -= Number(amount);
    wallet.transactions.unshift({ type:'debit', amount:Number(amount), description: description || 'Expert session', status:'completed' });
    await wallet.save();
    res.json(wallet);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;