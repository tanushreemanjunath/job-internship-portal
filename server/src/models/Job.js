import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, default: 'Remote', maxlength: 120 },
  type: { type: String, enum: ['Job', 'Internship'], default: 'Internship' },
  description: { type: String, required: true, maxlength: 5000 },
  skills: [{ type: String, maxlength: 40 }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export default mongoose.model('Job', jobSchema);
