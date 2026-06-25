import mongoose from 'mongoose';

const RANK_THRESHOLDS = [
  ['Bronze', 0], ['Silver', 1000], ['Gold', 1300],
  ['Platinum', 1600], ['Diamond', 1900], ['Master', 2200], ['Legend', 2500],
];

export function rankFromRating(rating) {
  let r = 'Bronze';
  for (const [name, min] of RANK_THRESHOLDS) {
    if (rating >= min) r = name;
  }
  return r;
}

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 24 },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },

    rating:   { type: Number, default: 1000 },
    wins:     { type: Number, default: 0 },
    losses:   { type: Number, default: 0 },
    xp:       { type: Number, default: 0 },
    level:    { type: Number, default: 1 },

    // Credit system
    credits:       { type: Number, default: 500 },
    totalEarned:   { type: Number, default: 500 },
    totalSpent:    { type: Number, default: 0 },

    favoriteLanguage: { type: String, default: 'JavaScript' },
    bio:      { type: String, default: '', maxlength: 200 },
    country:  { type: String, default: 'IN' },
    avatar:   { type: String, default: '' },
  },
  { timestamps: true }
);

// Virtual: tier name (computed from rating)
userSchema.virtual('rank').get(function () {
  return rankFromRating(this.rating);
});

// XP needed for next level
userSchema.virtual('xpNext').get(function () {
  return (this.level || 1) * 1000;
});

// Strip sensitive fields when serializing
userSchema.methods.toPublic = function () {
  const o = this.toObject({ virtuals: true });
  delete o.passwordHash;
  delete o.__v;
  return o;
};

userSchema.set('toJSON',   { virtuals: true });
userSchema.set('toObject', { virtuals: true });

export default mongoose.model('User', userSchema);
