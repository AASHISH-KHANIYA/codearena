import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    slug:        { type: String, required: true, unique: true, index: true },
    category:    { type: String, required: true, enum: ['dsa','ml','ai','backend','frontend'], index: true },
    difficulty:  { type: String, required: true, enum: ['easy','medium','hard','expert'], index: true },
    title:       { type: String, required: true },
    description: { type: String, required: true },
    examples:    { type: Array, default: [] },
    constraints: { type: [String], default: [] },
    functionName:{ type: String, required: true },
    starter:     { type: Object, default: {} },
    /** Each test case: { input: any[], output: any, tolerance?: number } */
    testCases:   { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Problem', problemSchema);
