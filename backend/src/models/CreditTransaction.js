import mongoose from 'mongoose';

const creditTransactionSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount:  { type: Number, required: true },           // positive = credit, negative = debit
    type:    { type: String, enum: ['credit', 'debit'], required: true },
    reason:  { type: String, required: true },
    balanceAfter: { type: Number, required: true },
  },
  { timestamps: true }
);

creditTransactionSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('CreditTransaction', creditTransactionSchema);
