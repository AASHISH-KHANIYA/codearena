import mongoose from 'mongoose';

const playerResultSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username:    { type: String, required: true },
  score:       { type: Number, default: 0 },
  passed:      { type: Number, default: 0 },
  total:       { type: Number, default: 0 },
  language:    { type: String, default: 'javascript' },
  ratingBefore:{ type: Number, default: 1487 },
  ratingAfter: { type: Number, default: 1487 },
  ratingDelta: { type: Number, default: 0 },
  surrendered: { type: Boolean, default: false },
}, { _id: false });

const matchSchema = new mongoose.Schema(
  {
    mode:       { type: String, enum: ['ranked', 'room'], default: 'ranked' },
    roomCode:   { type: String, default: null, index: true },
    category:   { type: String, required: true },
    difficulty: { type: String, required: true },
    problem:    { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
    problemSlug:{ type: String },
    problemTitle:{ type: String },

    players:    { type: [playerResultSchema], required: true },
    winner:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    durationSec:{ type: Number, default: 0 },
    endedAt:    { type: Date, default: Date.now },
  },
  { timestamps: true }
);

matchSchema.index({ 'players.userId': 1, createdAt: -1 });

export default mongoose.model('Match', matchSchema);
