
import { Request, Response } from 'express';
import Event from '../models/Event';
import User from '../models/User';
import crypto from 'crypto';
import https from 'http';
import Ticket from '../models/ticket';
import { randomUUID } from 'crypto';
import QRCode from 'qrcode';
import ticket from '../models/ticket';
import { populate } from 'dotenv';


async function initializePayment(req: Request, res: Response) {
  try {

    if (res.locals.role !== 'eventee') {
  return res.status(403).json({
    message: 'Only eventees can initialize payments'
  });

}


const { eventId } = req.params;
const event = await Event.findById(eventId);
const user = await User.findById(res.locals.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

// Ensure price is greater than zero, default to 0 if not set
if (event.price <= 0) {
  return res.status(400).json({
    message: 'This event does not require payment'
  });
}
  
 // Convert naira to kobo
const amount = event.price * 100;

// Send request to Paystack
const response = await fetch(
  'https://api.paystack.co/transaction/initialize',
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: user.email,
      amount: amount,
      metadata: {
  eventId: event._id.toString(),
  userId: user._id.toString()
}
    })
  }
);

// Convert Paystack response to JSON
const data = await response.json();

// Check if payment initialization succeeded
if (!response.ok || !data.status) {
  return res.status(400).json({
    message: data.message || 'Payment initialization failed'
  });
}

return res.status(200).json({
  message: 'Payment initialized',
  authorization_url: data.data.authorization_url,
  reference: data.data.reference
});

}catch (error) {
  return res.status(500).json({ message: 'Internal server error' });
}
}


async function verifyPayment(req: Request, res: Response) {
  try {
    // Get the payment reference from req.params
    const reference = req.params.reference;

    if (typeof reference !== 'string') {
      return res.status(400).json({
        message: 'A valid payment reference is required'
      });
    }

    // Send a GET request to Paystack's verification endpoint
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
        }
      }
    );


    const data = await response.json();


    // Check whether the payment was successful
if (!response.ok || !data.status || data.data.status !== 'success') {
  return res.status(400).json({
    message: 'Payment has not been completed successfully'
  });
}


// Retrieve eventId and userId from Paystack metadata
const eventId = data.data.metadata.eventId;
const userId = data.data.metadata.userId;


// Ensure one successful Paystack payment cannot generate multiple tickets.
const existingTicket = await Ticket.findOne({
  paymentReference: reference
});

if (existingTicket) {
  return res.status(409).json({
    message: 'Ticket has already been issued for this payment',
    ticket: existingTicket
  });
}

//  Create the ticket with a unique ticketCode and paymentReference
const ticket = await Ticket.create({
  event: eventId,
  attendee: userId,
  ticketCode: randomUUID(),
  paymentReference: reference,
  isUsed: false
});


    // Generate the ticket QR code
const qrCodeDataURL = await QRCode.toDataURL(ticket.ticketCode);

    //  Return the ticket and QR code
 return res.status(200).json({
  message: 'Payment verified and ticket created successfully',
  ticket,
  QRCode: qrCodeDataURL
});

  } catch (error) {
    return res.status(500).json({
      message: 'Payment verification failed'
    });
  }
}

async function savePaymentDetails(req: Request, res: Response) {
  try {
    if (res.locals.role !== 'creator') {
      return res.status(403).json({
        message: 'Only creators can add payment details'
      });
    }

    const { bankName, accountName, accountNumber, bankCode } = req.body;
    
    // Ensure accountNumber is a number.
const digitizedAccountNumber = String(accountNumber).replace(/\D/g, '');
    
    // Check that all four fields are provided

    if (!/^\d{10}$/.test(digitizedAccountNumber)) {
  return res.status(400).json({
    message: 'Account number must contain exactly 10 digits'
  });
}
    if (!bankName || !accountName || !digitizedAccountNumber || !bankCode) {
      return res.status(400).json({
        message: 'All bank details are required'
      });
    }

    // Find the creator using res.locals.id
    const creator = await User.findById(res.locals.id);
    // Return 404 if creator does not exist
    if (!creator) {
      return res.status(404).json({
        message: 'Creator not found'
      });
    }

    // Assign the four bank details to the creator
    creator.bankName = bankName;
    creator.accountName = accountName;
    creator.accountNumber = digitizedAccountNumber;
    creator.bankCode = bankCode;

    // Save the creator
    await creator.save();

    // Return success response
    return res.status(200).json({
      message: 'Payment details saved successfully',
      bankDetails: {
        bankName: creator.bankName,
        accountName: creator.accountName,
        accountNumber: creator.accountNumber,
        bankCode: creator.bankCode
      }
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to save payment details'
    });
  }
}


async function getCreatorPayments(req: Request, res: Response) {
  try {
    // Check that the logged-in user is a creator.
if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only creators can view their payment records'
  });
}

    // Find all events belonging to that creator.
  const events = await Event.find({ creator: res.locals.id });
    
  // Get their event IDs.
const eventIds = events.map(event => event._id);
    

// Find tickets for those events where paymentReference exists.
// Populate event and attendee details.
    const paymentRecords = await Ticket.find({
  event: { $in: eventIds },
  paymentReference: { $exists: true, $ne: null }
}).populate('event').populate('attendee', 'full_name email');
    
    
    //  Return the payment records.

    return res.status(200).json({
      message: 'Payment records retrieved successfully',
      paymentRecords
    });


  } catch (error) {
    return res.status(500).json({
      message: 'Failed to retrieve payment records'
    });
  }
}

  export { initializePayment, verifyPayment, savePaymentDetails, getCreatorPayments };