import {Schema, model, Types} from 'mongoose'

interface ITicket {
  event: Types.ObjectId;
  attendee: Types.ObjectId;
  ticketCode: string;
  isUsed: boolean;
  paymentReference?: string;
}


const ticketSchema = new Schema({
  event:{
    type: Schema.Types.ObjectId,
    required: true,
    ref: 'Event'
  },

attendee: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: 'User'
},

ticketCode: {
    type: String,
    required: true,
    unique: true
},

  isUsed: {
    type: Boolean,
    default: false
  },

paymentReference: {
  type: String,
  unique: true,
  sparse: true
}

},

{ timestamps: true });

const Ticket = model<ITicket>('Ticket', ticketSchema);



export default Ticket