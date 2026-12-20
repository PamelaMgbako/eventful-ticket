import { Request, Response } from "express";
import User from '../models/User';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'
import crypto from 'crypto'


async function registerUser (req: Request,res: Response)  {

    try{ const { full_name, email, password, role } = req.body


    if(!full_name || !email|| !password || !role)
    return res.status(400).json({
       message: 'All fields are required'});

  // Store emails in one consistent format before looking for duplicates.
    const normalizedEmail = email.trim().toLowerCase();

       if(role !== 'creator' && role !== 'eventee') {
        return res.status(400).json({
            message:'Role must be either creator or eventee'
        });
       }
       
     const hasMinLength = password.length >= 8;
     const hasLetter = /[A-Za-z]/.test(password)
     const hasNumber = /\d/.test(password)
     const hasSymbol = /[^A-Za-z\d\s]/.test(password)
    
    
     if(!hasMinLength || !hasLetter || !hasNumber || !hasSymbol) {
        return res.status(400).json({
        message: 'Password must contain at least 8 characters, a letter, a number, and a symbol.'});
    
    }
 
     // Check before creating, so an existing email gets the 409 response.
    const existingUser = await User.findOne({ email: normalizedEmail });
       
        if (existingUser) {
          return res.status(409).json({
        message: 'User already exists'
    });

    
}

const verificationToken = crypto.randomBytes(32).toString('hex');
const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);


const newUser = await User.create({
     full_name,
     email: normalizedEmail,
     password,
     role,
     emailVerificationToken: verificationToken,
     emailVerificationExpires: verificationTokenExpires
    });


return res.status(201).json({
    message: 'Registration was successful',
    user: {
    // include selected user details; Send back public account details, not the password.
    full_name: newUser.full_name,
    email: newUser.email,
    role: newUser.role
    }
});

 } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
        message: 'Server error occurred during registration'
    });
}
}


async function loginUser(req:Request, res: Response) {
   try{
    const {email, password} = req.body;

    const normalizedEmail = email.trim().toLowerCase();


    if (!email || !password) {
        return res.status (400).json({
            message:'Please provide your email and password'
        });
    }

    const user = await User.findOne({email: normalizedEmail});

      if(!user)  {
        return  res.status(400).json({
            message:'Invalid email or password.'
        });
    
    }

  const isPasswordMatch = await bcrypt.compare(password, user.password); 
   
  
  if(!isPasswordMatch) {
    return res.status(401).json({ message: 'Invalid email or password.' });
   }

           // secret key from process.env
      const jwtSecret: string | undefined = process.env.JWT_SECRET
      
      if (!jwtSecret) {
        return res.status (500).json({ message: 'Server error during login' });
   };


        const token = jwt.sign({  
            
        // user ID, user role
            role: user.role, id: user.id
        }, jwtSecret, 
        {expiresIn: '1d'}
    );

    return res.status(200).json({
    message: 'Login successful',
    token,
    user:{
    // full_name, email, role
    full_name: user.full_name,
    email: user.email,
    role: user.role
    }
});
    // Continue with password verification and the successful login response.
  } catch (error) {
    return res.status(500).json({ message: 'Server error during login' });
  }
}

async function verifyEmail (req:Request, res: Response){
try{
    const token = req.params.token;

if(typeof token !== 'string' || !token.trim()) {
    return res.status(400).json({
        message: 'Verification token is required.'
    });
}
  // Find the user
const userVerified = await User.findOne({ emailVerificationToken: token, emailVerificationExpires: { $gt: new Date() } })

// Check if user exists
if(!userVerified) {
    return res.status(400).json({
    message: 'Verification token is invalid or expired.'
        });
    }
// Update the user email verification details
await User.updateOne(
  { _id: userVerified._id },
  {
    $set: { isEmailVerified: true },
    $unset: {
      emailVerificationToken: 1,
      emailVerificationExpires: 1
    }
  }
);

return res.status(200).json({
    message: 'Email verified successfully'
});


 } catch (error) {
    // Handle server error
    return res.status(500).json({ message: 'Server error during email verification.' });
  }

};
export { registerUser, loginUser, verifyEmail};