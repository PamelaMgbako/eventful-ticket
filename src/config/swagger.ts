import swaggerUi from 'swagger-ui-express';

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Eventful API',
    version: '1.0.0',
    description: 'Event management and ticketing API'
  },
  servers: [
  {
    url: 'https://eventfuly-ticket.onrender.com',
    description: 'Production server'
  },
  {
    url: 'http://localhost:3000',
    description: 'Local development server'
  }
],
  paths: {
    // The API endpoints 
  '/api/auth/register': {
    post: {
      summary: 'Register a new user',
      tags: ['Authentication'],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                full_name: { type: 'string' },
                email: { type: 'string' },
                password: { type: 'string' },
                role: { type: 'string', enum: ['creator', 'eventee'] }
              }
            }
          }
        }
      },
      responses: {
        '201': { description: 'User registered successfully' }
      }
    }
  },

  '/api/auth/login': {
    post: {
      summary: 'Login user',
      tags: ['Authentication'],
      responses: {
        '200': { description: 'Login successful' }
      }
    }
  },

'/api/events': {
  get: {
    summary: 'Get all published events',
    tags: ['Events'],
    responses: {
      '200': { description: 'Published events retrieved' }
    }
  },
  post: {
    summary: 'Create an event',
    tags: ['Events'],
    security: [{ bearerAuth: [] }],
    responses: {
      '201': { description: 'Event created successfully' }
    }
  }
},

'/api/events/my/created': {
  get: {
    summary: 'Get events created by logged-in creator',
    tags: ['Events'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Creator events retrieved' }
    }
  }
},

'/api/events/{id}': {
  get: {
    summary: 'Get event by ID',
    tags: ['Events'],
    parameters: [{
      name: 'id',
      in: 'path',
      required: true,
      schema: { type: 'string' }
    }],
    responses: {
      '200': { description: 'Event retrieved' }
    }
  },
  patch: {
    summary: 'Update event',
    tags: ['Events'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Event updated' }
    }
  },
  delete: {
    summary: 'Delete event',
    tags: ['Events'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Event deleted' }
    }
  }
},
'/api/tickets/{id}/purchase': {
  post: {
    summary: 'Purchase event ticket',
    tags: ['Tickets'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Ticket purchased successfully' }
    }
  }
},

'/api/tickets/validate': {
  post: {
    summary: 'Validate ticket QR code',
    tags: ['Tickets'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Ticket validated successfully' }
    }
  }
},

'/api/events/payment/{eventId}': {
  post: {
    summary: 'Initialize Paystack payment',
    tags: ['Payments'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Payment initialized' }
    }
  }
},

'/api/events/payment/verify/{reference}': {
  get: {
    summary: 'Verify Paystack payment',
    tags: ['Payments'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Payment verified and ticket created' }
    }
  }
},

'/api/events/creator/payment/records': {
  get: {
    summary: 'Get creator payment records',
    tags: ['Payments'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Payment records retrieved' }
    }
  }
},

'/api/events/{id}/apply': {
  post: {
    summary: 'Apply to attend an event',
    tags: ['Applications'],
    security: [{ bearerAuth: [] }],
    responses: {
      '201': { description: 'Application submitted' }
    }
  }
},

'/api/events/{id}/applicants': {
  get: {
    summary: 'Get event applicants',
    tags: ['Applications'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Applicants retrieved' }
    }
  }
},

'/api/events/{id}/applications': {
  get: {
    summary: 'Get my event applications',
    tags: ['Applications'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Applications retrieved' }
    }
  }
},

'/api/events/{id}/reminder': {
  patch: {
    summary: 'Set eventee reminder',
    tags: ['Reminders'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Reminder saved' }
    }
  }
},

'/api/events/{id}/creator-reminder': {
  patch: {
    summary: 'Set creator reminder',
    tags: ['Reminders'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Reminder saved' }
    }
  }
}, 

'/api/tickets/analytics/all-time': {
  get: {
    summary: 'Get all-time ticket analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'All-time ticket analytics retrieved' }
    }
  }
},

'/api/tickets/analytics/scan/all-time': {
  get: {
    summary: 'Get all-time QR scan analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'All-time scan analytics retrieved' }
    }
  }
},

'/api/tickets/analytics/{eventId}': {
  get: {
    summary: 'Get event ticket analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Event ticket analytics retrieved' }
    }
  }
},

'/api/tickets/analytics/scan/{eventId}': {
  get: {
    summary: 'Get event QR scan analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Event scan analytics retrieved' }
    }
  }
},

'/api/tickets/analytics/attendees/{eventId}': {
  get: {
    summary: 'Get event attendee analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Attendee analytics retrieved' }
    }
  }
},

'/api/tickets/analytics/purchasers/{eventId}': {
  get: {
    summary: 'Get event purchaser analytics',
    tags: ['Analytics'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Purchaser analytics retrieved' }
    }
  }
}, 

'/api/events/{id}/publish': {
  patch: {
    summary: 'Publish an event',
    tags: ['Events'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Event published successfully' }
    }
  }
},

'/api/events/{id}/share': {
  get: {
    summary: 'Get event sharing link',
    tags: ['Events'],
    responses: {
      '200': { description: 'Event sharing link retrieved' }
    }
  }
},

'/api/events/creator/payment/details': {
  post: {
    summary: 'Save creator bank details',
    tags: ['Payments'],
    security: [{ bearerAuth: [] }],
    responses: {
      '200': { description: 'Payment details saved successfully' }
    }
  }
}
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  }
};

export { swaggerUi, swaggerDocument };