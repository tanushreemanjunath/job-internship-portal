import mongoose from 'mongoose';
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumePath: { type: String, required: true },
  status: { type: String, enum: ['Submitted', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'], default: 'Submitted' }
}, { timestamps: true });
applicationSchema.index({ job: 1, student: 1 }, { unique: true });
export default mongoose.model('Application', applicationSchema);
