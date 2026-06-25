import mongoose from 'mongoose';

const soloRunSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problemSlug: { type: String, required: true, index: true },
    problemTitle:{ type: String, required: true },
    category:    { type: String, required: true, index: true },
    difficulty:  { type: String, required: true },
    score:       { type: Number, default: 0 },
    passed:      { type: Number, default: 0 },
    total:       { type: Number, default: 0 },
    verdict:     { type: String, enum: ['ACCEPTED', 'WRONG ANSWER'], required: true },
    language:    { type: String, default: 'javascript' },
    durationSec: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('SoloRun', soloRunSchema);
