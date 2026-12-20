import mongoose from 'mongoose'
import bcrypt from 'bcrypt';
import { nextTick } from 'node:process';


const userSchema = new mongoose.Schema({
  full_name:{
    type: String,
    required: true,
    trim: true
  },

email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
},

password: {
    type: String,
    required: true,
    minlength: 8
},

role:{
    type: String,
    required: true,
    enum: ['creator', 'eventee']
},

  isEmailVerified: {
    type: Boolean,
    default: false
  },

  emailVerificationToken:{
    type: String,
    required: false

  },

    emailVerificationExpires:{type: Date,
    required: false
}, 

bankName: {
  type: String,
  trim: true
},

accountName: {
  type: String,
  trim: true
},

accountNumber: {
  type: String,
  trim: true
},


bankCode: {
  type: String,
  trim: true
},


},

{ timestamps: true });

userSchema.pre('save', async function (){

    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
});


userSchema.methods.comparePassword = async function (enteredPassword: string) {
    return bcrypt.compare(enteredPassword, this.password);
}




const User = mongoose.model('User', userSchema);

export default User;