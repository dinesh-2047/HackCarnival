import mongoose from 'mongoose';

const ProblemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  theme: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  tags: [{ type: String }],
  isPublic: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Problem || mongoose.model('Problem', ProblemSchema);