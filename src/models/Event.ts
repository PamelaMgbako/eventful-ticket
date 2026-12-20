import mongoose from 'mongoose'


const eventSchema = new mongoose.Schema({
  title:{
    type: String,
    required: true,
  },

description: {
    type: String,
    required: true,
},

location: {
    type: String,
    required: true,
},

date:{
    type: Date,
    required: true,
},

 creator: {
  type: mongoose.Schema.Types.ObjectId,
  required: true,
  ref: 'User'
},

  capacity:{
    type: Number,
    required: true

  },

    price:{
    type: Number,
    required: true
}, 

  isPublished: {
    type: Boolean,
    default: false
  },
 
 creatorReminderAt: {
    type: Date,
    default: null
  },
  
creatorReminderSent: {
  type: Boolean,
  default: false
},

},

{ timestamps: true });

const Event = mongoose.model('Event', eventSchema);

export default Event