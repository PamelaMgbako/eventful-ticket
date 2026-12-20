import { Request, Response } from "express";
import Event from "../models/Event";
import Ticket from "../models/ticket";
import { randomUUID } from "crypto";
import qrcode from "qrcode";

async function purchaseTicket(req: Request, res: Response){
    try{

          // Authorization
    if (res.locals.role !== 'eventee') {
      return res.status(403).json({
        message: 'Only eventees can purchase tickets'
      });
    }


        const eventId = req.params.id;
        const event = await Event.findById(eventId);

    if(!event){
        return res.status(404).json({
            message: "Event not found"
        });
    }
    // Now that 'event' is fetched, check if it has the 'isPublished' property
    if (!event.isPublished) {
        return res.status(400).json({
            message: 'Event is not published'
        });
    }

    if (event.price > 0) {
  return res.status(400).json({
    message: 'Please complete payment through Paystack to purchase this ticket'
  });
}


const ticketCount = await Ticket.countDocuments({
  event: event._id
});

    if (ticketCount >= event.capacity) {
      return res.status(400).json({
        message: 'Event is fully booked'
      });
    }

    //  Check duplicate ticket
    const existingTicket = await Ticket.findOne({
      event: event._id,
      attendee: res.locals.id
    });

    if (existingTicket) {
      return res.status(409).json({
        message: 'You already have a ticket for this event'
      });
    }

    //  Create ticket
    const ticket = await Ticket.create({
      event: event._id,
      attendee: res.locals.id,
      ticketCode: randomUUID(),
      isUsed: false
    });

    // Generate a QR code from the ticket's ticketCode.
    const qrCodeDataURL = await qrcode.toDataURL(ticket.ticketCode);
    
    return res.status(201).json({
      message: 'Ticket purchased successfully',
      ticket,
      qrCode: qrCodeDataURL
    });
}catch (error) {
    console.error('Error purchasing ticket:', error);
    return res.status(500).json({
      message: 'Server error occurred while purchasing ticket'
    });
}
}


async function validateTicket(req: Request, res: Response) {

  try {
       // Authorization
    const CREATOR_VALIDATION_ERROR = 'Only event creators can validate tickets';
    if (res.locals.role !== 'creator') {
      return res.status(403).json({
        message: CREATOR_VALIDATION_ERROR
      });
    }

    const { ticketCode } = req.body;

    if(typeof ticketCode !== 'string' || ticketCode.trim() === ''){
        return res.status(400).json({
            message:'Ticket code is required'
        })
    }

const ticket = await Ticket.findOne({ ticketCode }).populate('event');

if (!ticket) {
  return res.status(404).json({
    message: 'Ticket not found'
  });
}

const event = ticket.event as unknown as {
  creator: { toString(): string };
};

if (!event) {
  return res.status(404).json({
    message: 'Event not found'
  });
}

if (res.locals.id.toString() !== event.creator.toString()) {
  return res.status(403).json({
    message: CREATOR_VALIDATION_ERROR
  });
}
      
//Ticket validation logic
const ticketValidation = await Ticket.findOneAndUpdate({
    ticketCode,
    isUsed: false},
    {isUsed:true},
    {new:true}
  );

  if (!ticketValidation) {
    return res.status(409).json({
      message: 'Ticket is either invalid or has already been used'
    });
  }

    return res.status(200).json({
      message: 'Ticket validated successfully',
      ticketValidation
    });


  } catch (error) {
    console.error('Error validating ticket:', error);
    return res.status(500).json({
      message: 'Server error occurred while validating ticket'
    });
  }
}


async function getEventTicketAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view ticket analytics'
  });
}
    // Get event ID from req.params
const eventId = req.params.eventId;
if (typeof eventId !== 'string') {
  return res.status(400).json({
    message: 'Event ID is required'
  });
}
    // Find the event
const event = await Event.findById(eventId);

if (!event) {
  return res.status(404).json({
    message: 'Event not found'
  });
}
    // Check that the event belongs to the logged-in creator
if (event.creator.toString() !== res.locals.id.toString()) {
  return res.status(403).json({
    message: 'You are not the creator of this event'
  });
}
    // Count tickets for this event
const ticketCount = await Ticket.countDocuments({ event: eventId });
    // Return the event and ticket count
    return res.status(200).json({
      message: 'Event ticket analytics retrieved successfully',
      event,
      ticketCount
    });
  } catch (error) {
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving ticket analytics'
    });
  }
}

async function getAllTimeTicketAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
    if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view ticket analytics'
  });
}

    // Find all events belonging to this creator
const events = await Event.find({ creator: res.locals.id });

const eventIds = events.map((event) => event._id);

    // Count all tickets belonging to those events
const count = await Ticket.countDocuments({ event: { $in: eventIds } });
    
// Return total ticket count and event count
return res.status(200).json({
  message: 'All-time ticket analytics retrieved successfully',
  totalTickets: count,
  totalEvents: events.length
});
  } catch (error) {
  
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving all-time ticket analytics'
    });
  }
}


async function getEventScanAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view ticket analytics'
  });
}
    // Get event ID from req.params
const eventId = req.params.eventId;
if (typeof eventId !== 'string') {
  return res.status(400).json({
    message: 'Event ID is required'
  });
}
    // Find the event
const event = await Event.findById(eventId);

if (!event) {
  return res.status(404).json({
    message: 'Event not found'
  });
}
    // Check that the event belongs to the logged-in creator
if (event.creator.toString() !== res.locals.id.toString()) {
  return res.status(403).json({
    message: 'You are not the creator of this event'
  });
}

    // Count tickets where: event matches eventId and isUsed is true
const scanCount = await Ticket.countDocuments({
  event: eventId,
  isUsed: true
});

    // Return the scan count
    return res.status(200).json({
      message: 'Event scan analytics retrieved successfully',
      scanCount
    });

  } catch (error) {
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving scan analytics'
    });
  }
}


async function getAllTimeScanAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
    if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view ticket analytics'
  });
}

    // Find all events belonging to this creator
    // Find all events belonging to this creator
const events = await Event.find({ creator: res.locals.id });
 
// Collect their event IDs
const eventIds = events.map((event) => event._id);


// Count tickets belonging to those events where isUsed is true
const scanCount = await Ticket.countDocuments({
  event: { $in: eventIds },
  isUsed: true
});
    // Return total scans
    return res.status(200).json({
      message: 'All-time scan analytics retrieved successfully',
      scanCount
    });

  } catch (error) {
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving all-time scan analytics'
    });
  }
}


async function getEventAttendeeAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view attendee analytics'
  });
}
    // Get eventId from req.params
const eventId = req.params.eventId;
if (typeof eventId !== 'string') {
  return res.status(400).json({
    message: 'Event ID is required'
  });
}
    // Find the event
const event = await Event.findById(eventId);

    // Confirm the event exists
if (!event) {
  return res.status(404).json({
    message: 'Event not found'
  });
}

    // Confirm the event belongs to this creator
if (event.creator.toString() !== res.locals.id.toString()) {
  return res.status(403).json({
    message: 'You are not the creator of this event'
  });
}

    // Find distinct attendee IDs from tickets for this event
const attendeeIds = await Ticket.distinct('attendee', { event: eventId });

    // Return the number of unique attendees
    return res.status(200).json({
      message: 'Event attendee analytics retrieved successfully',
      attendeeCount: attendeeIds.length
    });

  } catch (error) {
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving attendee analytics'
    });
  }
}

async function getEventPurchaserAnalytics(req: Request, res: Response) {
  try {
    // Only creators can view analytics
if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only event creators can view purchaser analytics'
  });
}
    // Get eventId from req.params
const eventId = req.params.eventId;
if (typeof eventId !== 'string') {
  return res.status(400).json({
    message: 'Event ID is required'
  });
}
    // Find the event
const event = await Event.findById(eventId);
    // Confirm the event exists
if (!event) {
  return res.status(404).json({
    message: 'Event not found'
  });
}
    // Confirm the event belongs to this creator
if (event.creator.toString() !== res.locals.id.toString()) {
  return res.status(403).json({
    message: 'You are not the creator of this event'
  });
}

    // Count distinct attendees with tickets for this event
   const purchaserIds = await Ticket.distinct('attendee', { event: eventId });
    // Return purchaser count
    return res.status(200).json({
      message: 'Event purchaser analytics retrieved successfully',
      purchaserCount: purchaserIds.length
    });

  } catch (error) {
    // Return a 500 error
    return res.status(500).json({
      message: 'Server error occurred while retrieving purchaser analytics'
    });
  }
}
export {purchaseTicket, validateTicket, getEventTicketAnalytics, getAllTimeTicketAnalytics, getEventScanAnalytics, getAllTimeScanAnalytics, getEventAttendeeAnalytics, getEventPurchaserAnalytics};
