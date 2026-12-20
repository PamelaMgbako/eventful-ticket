import mongoose from 'mongoose'


const applicationSchema = new mongoose.Schema({
  event:{
    type: mongoose.Schema.Types.ObjectId,
    ref:'Event',
    required : true
  },

applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
},

status:{
    type: String,
    required: true,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
},


customReminderAt: { 
    type: Date 
  },


  reminderSent: {
  type: Boolean,
  default: false
},

},

{ timestamps: true });

applicationSchema.index({ event: 1, applicant: 1 }, { unique: true });


const Application = mongoose.model('Application', applicationSchema);

export default Application