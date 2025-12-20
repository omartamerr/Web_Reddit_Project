const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Reddit Clone API',
      version: '1.0.0',
      description: 'Complete API documentation for the Reddit Clone web application',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from login/register endpoints',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID',
              example: '507f1f77bcf86cd799439011',
            },
            username: {
              type: 'string',
              description: 'Username',
              example: 'johndoe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email',
              example: 'john@example.com',
            },
            avatar: {
              type: 'object',
              properties: {
                url: { type: 'string', example: 'https://cloudinary.com/image.jpg' },
                publicId: { type: 'string', example: 'avatar_123' },
              },
            },
            banner: {
              type: 'object',
              properties: {
                url: { type: 'string', example: 'https://cloudinary.com/banner.jpg' },
                publicId: { type: 'string', example: 'banner_123' },
              },
            },
            bio: {
              type: 'string',
              description: 'User bio',
              example: 'This is my bio',
            },
            gender: {
              type: 'string',
              enum: ['male', 'female', ''],
              example: 'male',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Post: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            title: {
              type: 'string',
              example: 'My First Post',
            },
            content: {
              type: 'string',
              example: 'This is the post content',
            },
            image: {
              type: 'object',
              properties: {
                url: { type: 'string', example: 'https://cloudinary.com/image.jpg' },
                publicId: { type: 'string', example: 'post_123' },
              },
            },
            author: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                username: { type: 'string', example: 'johndoe' },
                avatar: {
                  type: 'object',
                  properties: {
                    url: { type: 'string' },
                    publicId: { type: 'string' },
                  },
                },
              },
            },
            community: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                name: { type: 'string', example: 'programming' },
                icon: {
                  type: 'object',
                  properties: {
                    url: { type: 'string' },
                    publicId: { type: 'string' },
                  },
                },
              },
            },
            upvotes: {
              type: 'array',
              items: { type: 'string' },
              example: ['507f1f77bcf86cd799439011'],
            },
            downvotes: {
              type: 'array',
              items: { type: 'string' },
              example: [],
            },
            comments: {
              type: 'array',
              items: { type: 'string' },
              example: ['507f1f77bcf86cd799439011'],
            },
            pinned: {
              type: 'boolean',
              example: false,
            },
            flair: {
              type: 'string',
              nullable: true,
              example: 'Discussion',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Comment: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            content: {
              type: 'string',
              example: 'This is a comment',
            },
            author: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                username: { type: 'string', example: 'johndoe' },
                avatar: {
                  type: 'object',
                  properties: {
                    url: { type: 'string' },
                    publicId: { type: 'string' },
                  },
                },
              },
            },
            post: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            parentComment: {
              type: 'string',
              nullable: true,
              example: null,
            },
            upvotes: {
              type: 'array',
              items: { type: 'string' },
            },
            downvotes: {
              type: 'array',
              items: { type: 'string' },
            },
            image: {
              type: 'object',
              nullable: true,
              properties: {
                url: { type: 'string' },
                publicId: { type: 'string' },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Community: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            name: {
              type: 'string',
              example: 'programming',
            },
            description: {
              type: 'string',
              example: 'A community for programmers',
            },
            creator: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                username: { type: 'string', example: 'johndoe' },
              },
            },
            members: {
              type: 'array',
              items: { type: 'string' },
              example: ['507f1f77bcf86cd799439011'],
            },
            icon: {
              type: 'object',
              nullable: true,
              properties: {
                url: { type: 'string' },
                publicId: { type: 'string' },
              },
            },
            banner: {
              type: 'object',
              nullable: true,
              properties: {
                url: { type: 'string' },
                publicId: { type: 'string' },
              },
            },
            restricted: {
              type: 'boolean',
              example: false,
            },
            approvedUsers: {
              type: 'array',
              items: { type: 'string' },
            },
            postRequests: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  user: { type: 'string' },
                  requestedAt: { type: 'string', format: 'date-time' },
                },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Error message here',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./routes/*.js'], // Path to the API files
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

