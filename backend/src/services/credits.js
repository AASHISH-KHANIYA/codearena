/**
 * credits.js — atomic credit operations.
 * All mutations go through these functions to ensure balance safety.
 */
import User from '../models/User.js';
import CreditTransaction from '../models/CreditTransaction.js';

/**
 * Award credits to a user.
 * @param {string} userId
 * @param {number} amount  - must be positive
 * @param {string} reason
 */
export async function awardCredits(userId, amount, reason) {
  if (amount <= 0) throw new Error('Award amount must be positive');

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { credits: amount, totalEarned: amount } },
    { new: true }
  );
  if (!user) throw new Error('User not found');

  await CreditTransaction.create({
    user: userId,
    amount,
    type: 'credit',
    reason,
    balanceAfter: user.credits,
  });

  return user.credits;
}

/**
 * Spend credits from a user's balance.
 * Throws if insufficient balance.
 * @param {string} userId
 * @param {number} amount  - must be positive
 * @param {string} reason
 */
export async function spendCredits(userId, amount, reason) {
  if (amount <= 0) throw new Error('Spend amount must be positive');

  // Find and atomically update only if balance is sufficient
  const user = await User.findOneAndUpdate(
    { _id: userId, credits: { $gte: amount } },
    { $inc: { credits: -amount, totalSpent: amount } },
    { new: true }
  );
  if (!user) {
    const current = await User.findById(userId);
    if (!current) throw new Error('User not found');
    throw new Error(`Insufficient credits. Balance: ${current.credits}, required: ${amount}`);
  }

  await CreditTransaction.create({
    user: userId,
    amount: -amount,
    type: 'debit',
    reason,
    balanceAfter: user.credits,
  });

  return user.credits;
}
