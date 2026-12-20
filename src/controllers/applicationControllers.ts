
import {Request, Response}  from "express";
import Event from "../models/Event";
import Application from "../models/application";
import { validateHeaderName } from "node:http";


async function applyToEvent(req: Request, res: Response) {
    try{
if(res.locals.role !=='eventee'){
    return res.status(403).json({
        message:'Only eventees can apply for events'
    });
}
    const eventId = req.params.id
    const applicantId = res.locals.id
    const event = await Event.findById(eventId);

    if(!event) {
    return res.status(404).json({
        message: 'Event not found'
    });
    }

if (!event.isPublished) {
    return res.status(400).json({
        message: 'This event is not open for applications.'
    });
}

const existingApplication = await Application.findOne({
  event: event._id,
  applicant: applicantId
});


if(existingApplication){
    return res.status(409).json({
        message: 'You have already applied for this event'
    });
}


const count = await Application.countDocuments({
  event: event._id,
});

if(event.capacity && count >= event.capacity){
    return res.status(400).json({
    message: 'This event has reached its capacity'
  });

}

const createCall = await Application.create({
     event: event._id, 
     applicant: applicantId })

  return res.status(201).json({
    message: 'Application submitted successfully',
    application: createCall
  });


}catch (error) { 
    return res.status(500).json({ 
    message: 'Server error' });
 }

}

async function getEventApplicants(req: Request, res: Response) {
    try{ 
        if(res.locals.role !=='creator'){
    return res.status(403).json({
        message:'Only creators can retrieve applicant information'
    });
}
        
        const eventId = req.params.id
        const event = await Event.findById(eventId);

    if(!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    if (event.creator.toString() !== res.locals.id){
        return res.status(403).json({
            message: 'Forbidden: Only event creator can view applicants'
        });
    }

    const applicants = await Application.find({ event: event._id }).populate("applicant", "full_name email");

    return res.status(200).json({
        message: 'Applicants retrieved successfully',
        applicants: applicants
    });
} catch(error){
    return res.status(500).json({
        message:'Unable to retrieve applicants for the selected event'
    });
}
    }


    async function getMyApplications(req: Request, res:Response){
        try{
            if(res.locals.role !=='eventee'){
    return res.status(403).json({
        message:'Only applicants can retrieve their applications'
    });
}
   const myApplications = await Application.find({ applicant: res.locals.id }).populate("event", "title date");
   return res.status(200).json({
       message: 'Applications retrieved successfully',
       applications: myApplications
   });

    } catch(error){
    return res.status(500).json({
        message: 'Unable to retrieve your applications',
    });
    }
}

async function setApplicationReminder(req: Request, res: Response){
 try{ 
          if(res.locals.role !=='eventee'){
    return res.status(403).json({
        message:'Only applicants can set application reminders'
    });
    
    }

    const { id } = req.params;
    const customReminderAt = req.body.reminderDate;
    const application = await Application.findById(id);

    if(!application){
        return res.status(404).json({
            message:'Application not found'
        });
    }
    
if(application.applicant.toString() !== res.locals.id.toString()){
return res.status(403).json({
    message:'You are not authorized to set a reminder for this application'
});
} 


// Check that reminderDate exists and is a valid date

const reminderDate = new Date(customReminderAt);
if (isNaN(reminderDate.getTime())) {
    return res.status(400).json({
        message: 'Invalid reminder date'
    });
}

if (reminderDate <= new Date()) {
    return res.status(400).json({
        message: 'Reminder date must be in the future'
    });
}



application.customReminderAt = reminderDate;
await application.save();

return res.status(200).json({
    message:'Application reminder set successfully',
    application: application
});

 }catch(error){
    return res.status(500).json({
        message: 'Server error setting application reminder'
    });
}

}
export { applyToEvent, getEventApplicants, getMyApplications, setApplicationReminder };