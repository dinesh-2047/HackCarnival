import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  college: { type: String, required: true },
  phone: { type: String, required: true },
  github: { type: String },
  linkedin: { type: String }
});

const TeamSchema = new mongoose.Schema({
  teamName: { type: String, required: true, unique: true },
  theme: { type: String, required: true },
  projectIdea: { type: String },
  techStack: { type: String },
  members: [MemberSchema],
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
}, { timestamps: true });

export default mongoose.models.Team || mongoose.model('Team', TeamSchema);