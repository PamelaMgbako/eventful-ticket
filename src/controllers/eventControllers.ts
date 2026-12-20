import { Request, Response } from "express";
import Event from '../models/Event';
import redisClient from '../config/redis';

async function createEvent(req: Request, res: Response) {
  try {
    const { title, description, location, date, capacity, price } = req.body;
    const creator = res.locals.id;

    if (res.locals.role !== 'creator') {
  return res.status(403).json({
    message: 'Only creators can create events.'
  });
}

    // Put the required-field, capacity, price, and date checks here.
    if (
  typeof title !== 'string' || !title.trim() ||
  typeof description !== 'string' || !description.trim() ||
  typeof location !== 'string' || !location.trim() ||
  typeof date !== 'string' || !date.trim()
) {
  return res.status(400).json({ message: 'All fields are required.' });
}

if (
  typeof capacity !== 'number' || !Number.isInteger(capacity) ||capacity <= 0
)  {
  return res.status(400).json({
    message: 'Capacity must be a positive whole number.'
  });
}

if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
  return res.status(400).json({ message: 'Price must be zero or greater.' });
}

const eventDate = new Date(date);
if (Number.isNaN(eventDate.getTime())) {
  return res.status(400).json({ message: 'Date must be a valid date.' });
}
    
    // Then create and return the event.

    const newEvent = await Event.create({
        title, description, location, date: eventDate, capacity, price, creator
    })

    return res.status(201).json({
  message: 'Event created successfully.',
  event: newEvent})


  } catch (error) {
    console.error('Event creation error:', error);
    return res.status(500).json({ message: 'Server error creating event.' });
  }
}


async function getPublishedEvents(req: Request, res: Response) {
  try {
    const cachedEvents = await redisClient.get('published_events');

    if (cachedEvents) {
      return res.status(200).json({
        message: 'Published events retrieved successfully.',
        events: JSON.parse(cachedEvents)
      });
    }

    const publishedEvents = await Event.find({ isPublished: true });

    await redisClient.set(
      'published_events',
      JSON.stringify(publishedEvents),
      { EX: 300 }
    );

    return res.status(200).json({
      message: 'Published events retrieved successfully.',
      events: publishedEvents
    });

  } catch (error) {
    console.error('Error retrieving published events:', error);

    return res.status(500).json({
      message: 'Server error retrieving published events.'
    });
  }
}

async function getEventById(req: Request , res:Response){
    try{
        const id = req.params.id

        const event = await Event.findById(id)
        if (!event){
             return res.status(404).json({
      message: 'Event not found.'
    });
}
     return res.status(200).json({
      message: 'Events retrieved successfully.',
      events: event
    });

}catch(error) {
     return res.status(500).json({
      message: 'Server error retrieving event.',
    });

}
}

async function shareEvent(req:Request, res: Response){
    try{
        const id = req.params.id
        const event = await Event.findById(id)

        if(!event){
            return res.status(404).json({
                message: 'Event does not exist.'
            });
        }

        if(!event.isPublished){
            return res.status(400).json({
                message: 'Event must be published before it can be shared.'
            });
        }

        const shareUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/events/${event._id}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Check out this event: ${event.title} - ${shareUrl}`)}`;
        
        return res.status(200).json({
            message: 'Event ready to share.',
            event, 
            shareUrl,
            whatsappUrl
        });

    } catch(error) {
        return res.status(500).json({
            message: 'Server error sharing event.'
        });

    }
}



async function publishEvent(req:Request, res: Response){
    try{
        const id = req.params.id

        const event = await Event.findById(id)
        if (!event){
             return res.status(404).json({
      message: 'Event does not exist.'
    }); 
}

if(event.creator.toString() !== res.locals.id.toString()){

    return res.status(403).json({
        message:'You can only publish events you created.'
    });
}

if(event.isPublished){
    return res.status(200).json({
        message:"Event is already published",
        event
    });
}

  event.isPublished = true
  await event.save();
  await redisClient.del('published_events');

    return res.status(200).json({
      message: 'Event published successfully.',
      event
    });

  } catch (error) {
    console.error('Event publish error:', error);
    return res.status(500).json({
      message: 'Server error publishing event.'
    }); 

  }
}

/**
 * Retrieves all events created by the currently authenticated user.
 * @param _req - Express request object (unused).
 * @param res - Express response object.
 */
async function getMyCreatedEvents (_req: Request, res: Response) {
  try {
    const id = res.locals.id;
    const events = await Event.find({ creator: id });
    return res.status(200).json({
      message: 'Your created events retrieved successfully.',
      events: events
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error retrieving your created events.'
    });
  }
}


async function updateEvent(req:Request, res:Response){
    try{
        const id = req.params.id;
       const event = await Event.findById(id);

if(!event){
    return res.status(404).json({
        message:'This event does not exist'
    })}
    
    if(event.creator.toString() !== res.locals.id.toString()) {
        return res.status(403).json({
            message : 'You are not the creator of this event'
        })
    } 
const { title, description, location, date, capacity, price } = req.body;

// Update event fields if provided
if (typeof title === 'string' && title.trim()) event.title = title;
if (typeof description === 'string' && description.trim()) event.description = description;
if (typeof location === 'string' && location.trim()) event.location = location;
if (typeof date === 'string' && date.trim()) {
    const eventDate = new Date(date);
    if (!Number.isNaN(eventDate.getTime())) {
        event.date = eventDate;
    }
}
if (typeof capacity === 'number' && Number.isInteger(capacity) && capacity > 0) event.capacity = capacity;
if (typeof price === 'number' && Number.isFinite(price) && price >= 0) event.price = price;

await event.save();
await redisClient.del('published_events');

return res.status(200).json({
    message: 'Event updated successfully.',
    event: event
})

}catch(error) {
    console.error('Event update error:', error);
    return res.status(500).json({
        message: 'Server error updating event.'
    });
}
}

async function deleteEvent(req:Request, res: Response){
     try{
       const event = await Event.findById(req.params.id);

if(!event){
    return res.status(404).json({
        message:'This event does not exist'
    });
}
    
    if(event.creator.toString() !== res.locals.id.toString()) {
        return res.status(403).json({
            message : 'You are not the creator of this event'
        });
    } 
    await event.deleteOne();
    await redisClient.del('published_events');

    return res.status(200).json({
        message:'Event deleted successfully'
     });
    } catch(error) {
            console.error('Event deletion error:', error);
    return res.status(500).json({
      message: 'Server error deleting event.'
    });
    }
}


async function setCreatorReminder(req: Request, res: Response){
    try{
    if(res.locals.role !== 'creator'){
        return res.status(403).json({
            message:'Only event creators can set reminders for their events'
        });
    }

    const eventId = req.params.id;
    const { customReminderAt } = req.body;

    const event  = await Event.findById(eventId);

    if(!event){
        return res.status(404).json({
            message:'Event not found'
        });
    }

    if(event.creator.toString() !== res.locals.id.toString()){
        return res.status(403).json({
            message:'You can only set reminders for events you created'
        });
    }


    if(!customReminderAt || isNaN(Date.parse(customReminderAt))){
        return res.status(400).json({
            message:'A valid custom reminder date is required'
        });
    }

    const reminderDate = new Date(customReminderAt);
    if(reminderDate <= new Date()){
        return res.status(400).json({
            message:'Reminder date must be in the future'
        });
    }
    event.creatorReminderAt = reminderDate;
    await event.save();


    return res.status(200).json({
        message:'Custom reminder set successfully',
        event
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server error setting creator reminder.'
    });
  }
}

export { createEvent, getPublishedEvents, getEventById, publishEvent, getMyCreatedEvents, updateEvent, shareEvent, setCreatorReminder, deleteEvent};