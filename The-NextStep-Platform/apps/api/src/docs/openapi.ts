export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'NextStep API',
    version: '1.0.0',
    description: 'Swagger documentation for NextStep platform APIs.',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development',
    },
  ],
  tags: [
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Jobs' },
    { name: 'Applications' },
    { name: 'Quiz' },
    { name: 'Users' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      SuccessEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Success' },
          data: { type: 'object', additionalProperties: true },
        },
      },
      ErrorEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation error' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'email' },
                message: { type: 'string', example: 'Invalid email' },
              },
            },
          },
        },
      },
      UpdateStudentProfileInput: {
        type: 'object',
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          phone: { type: 'string' },
          gender: { type: 'string', enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
          date_of_birth: { type: 'string', format: 'date' },
          avatar_url: { type: 'string', format: 'uri' },
          bio: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          university: { type: 'string' },
          faculty: { type: 'string' },
          degree: { type: 'string' },
          graduation_year: { type: 'integer' },
          gpa: { type: 'number' },
          skills: { type: 'array', items: { type: 'string' } },
          linkedin_url: { type: 'string', format: 'uri' },
          github_url: { type: 'string', format: 'uri' },
          portfolio_url: { type: 'string', format: 'uri' },
        },
        example: {
          first_name: 'Aisha',
          last_name: 'Rahman',
          phone: '+8801700000000',
          gender: 'female',
          date_of_birth: '2002-05-14',
          avatar_url: 'https://cdn.example.com/avatars/aisha-new.png',
          bio: 'Full-stack enthusiast',
          address: 'House 11, Road 8',
          city: 'Dhaka',
          country: 'Bangladesh',
          university: 'University of Dhaka',
          faculty: 'Engineering',
          degree: 'BSc',
          graduation_year: 2026,
          gpa: 3.9,
          skills: ['TypeScript', 'React', 'PostgreSQL'],
          linkedin_url: 'https://linkedin.com/in/aisha',
          github_url: 'https://github.com/aisha',
          portfolio_url: 'https://aisha.dev',
        },
      },
      UpdateCompanyProfileInput: {
        type: 'object',
        properties: {
          company_name: { type: 'string' },
          logo_url: { type: 'string', format: 'uri' },
          website_url: { type: 'string', format: 'uri' },
          industry: { type: 'string' },
          company_size: { type: 'string' },
          founded_year: { type: 'integer' },
          description: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          phone: { type: 'string' },
          registration_number: { type: 'string' },
        },
        example: {
          company_name: 'NextStep Labs Ltd.',
          logo_url: 'https://cdn.example.com/logo-new.png',
          website_url: 'https://nextsteplabs.com',
          industry: 'Technology',
          company_size: '201-500',
          founded_year: 2017,
          description: 'Building career and hiring tools',
          address: 'Gulshan Avenue',
          city: 'Dhaka',
          country: 'Bangladesh',
          phone: '+8801900000001',
          registration_number: 'REG-98765',
        },
      },
      UpdateConsultantProfileInput: {
        type: 'object',
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          phone: { type: 'string' },
          avatar_url: { type: 'string', format: 'uri' },
          bio: { type: 'string' },
          specializations: { type: 'array', items: { type: 'string' } },
          qualifications: { type: 'array', items: { type: 'string' } },
          years_experience: { type: 'integer' },
          hourly_rate: { type: 'number' },
          is_available: { type: 'boolean' },
          linkedin_url: { type: 'string', format: 'uri' },
        },
        example: {
          first_name: 'Nabila',
          last_name: 'Khan',
          phone: '+8801800000001',
          avatar_url: 'https://cdn.example.com/consultants/nabila-new.png',
          bio: 'Senior career consultant',
          specializations: ['CV Review', 'LinkedIn Optimization'],
          qualifications: ['MSc HRM', 'ICF Coaching'],
          years_experience: 8,
          hourly_rate: 3000,
          is_available: true,
          linkedin_url: 'https://linkedin.com/in/nabila',
        },
      },
      UpdateAdminProfileInput: {
        type: 'object',
        properties: {
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          department: { type: 'string' },
          phone: { type: 'string' },
          avatar_url: { type: 'string', format: 'uri' },
        },
        example: {
          first_name: 'Farhan',
          last_name: 'Islam',
          department: 'Platform Operations',
          phone: '+8801500000001',
          avatar_url: 'https://cdn.example.com/admins/farhan-new.png',
        },
      },
      LockUserInput: {
        type: 'object',
        properties: {
          reason: { type: 'string', maxLength: 500 },
        },
        example: {
          reason: 'Multiple policy violations',
        },
      },
      RejectCompanyInput: {
        type: 'object',
        required: ['reason'],
        properties: {
          reason: { type: 'string', minLength: 3, maxLength: 500 },
        },
        example: {
          reason: 'Registration documents are incomplete',
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'API is healthy',
          },
        },
      },
    },

    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'role'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                  role: {
                    type: 'string',
                    enum: ['student', 'company', 'consultant', 'admin'],
                  },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  phone: { type: 'string' },
                  university: { type: 'string' },
                  faculty: { type: 'string' },
                  degree: { type: 'string' },
                  graduationYear: { type: 'integer' },
                  gpa: { type: 'number' },
                  companyName: { type: 'string' },
                  industry: { type: 'string' },
                  companySize: { type: 'string' },
                  websiteUrl: { type: 'string', format: 'uri' },
                  specializations: { type: 'array', items: { type: 'string' } },
                  qualifications: { type: 'array', items: { type: 'string' } },
                  yearsExperience: { type: 'integer' },
                  department: { type: 'string' },
                },
              },
              example: {
                email: 'aisha.student@example.com',
                password: 'StrongPass@123',
                role: 'student',
                firstName: 'Aisha',
                lastName: 'Rahman',
                phone: '+8801700000000',
                university: 'University of Dhaka',
                faculty: 'Engineering',
                degree: 'BSc',
                graduationYear: 2026,
                gpa: 3.8,
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Registered successfully',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Registration successful. Please verify your email.',
                  data: {
                    id: 'user_student_001',
                    email: 'aisha.student@example.com',
                    role: 'student',
                    status: 'inactive',
                    email_verified: false,
                    created_at: '2026-03-22T12:00:00.000Z',
                  },
                },
              },
            },
          },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
              example: {
                email: 'aisha.student@example.com',
                password: 'StrongPass@123',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Login successful',
                  data: {
                    user: {
                      id: 'user_student_001',
                      email: 'aisha.student@example.com',
                      role: 'student',
                      status: 'active',
                      email_verified: true,
                    },
                    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample-access-token',
                  },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/verify-email': {
      post: {
        tags: ['Auth'],
        summary: 'Verify email OTP',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'otp'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  otp: { type: 'string', minLength: 6, maxLength: 6 },
                },
              },
              example: {
                email: 'aisha.student@example.com',
                otp: '123456',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Email verified',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Email verified successfully',
                  data: null,
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request reset OTP',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: { type: 'string', format: 'email' },
                },
              },
              example: {
                email: 'aisha.student@example.com',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'OTP sent',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Password reset OTP sent to your email',
                  data: null,
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with OTP',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'otp', 'newPassword'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  otp: { type: 'string', minLength: 6, maxLength: 6 },
                  newPassword: { type: 'string' },
                },
              },
              example: {
                email: 'aisha.student@example.com',
                otp: '654321',
                newPassword: 'NewStrongPass@123',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Password reset successful',
                  data: null,
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
              example: {
                refreshToken: 'sample-refresh-token',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Token refreshed',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Token refreshed successfully',
                  data: {
                    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample-new-access-token',
                  },
                },
              },
            },
          },
          '401': { description: 'No refresh token provided' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout user',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
              example: {
                refreshToken: 'sample-refresh-token',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Logged out',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Logged out successfully',
                  data: null,
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/auth/change-password': {
      post: {
        tags: ['Auth'],
        summary: 'Change password',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['oldPassword', 'newPassword'],
                properties: {
                  oldPassword: { type: 'string' },
                  newPassword: { type: 'string' },
                },
              },
              example: {
                oldPassword: 'StrongPass@123',
                newPassword: 'NewStrongPass@123',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password changed',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Password changed successfully',
                  data: null,
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'User returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'User retrieved successfully',
                  data: {
                    id: 'user_student_001',
                    email: 'aisha.student@example.com',
                    role: 'student',
                    status: 'active',
                    email_verified: true,
                    last_login_at: '2026-03-22T12:10:00.000Z',
                    created_at: '2026-03-20T09:10:00.000Z',
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },

    '/api/jobs': {
      get: {
        tags: ['Jobs'],
        summary: 'List active jobs',
        responses: {
          '200': { description: 'Jobs list returned' },
        },
      },
      post: {
        tags: ['Jobs'],
        summary: 'Create job (company)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Job created' },
          '403': { description: 'Forbidden' },
        },
      },
    },
    '/api/jobs/{id}': {
      get: {
        tags: ['Jobs'],
        summary: 'Get job detail',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Job returned' },
          '404': { description: 'Not found' },
        },
      },
      put: {
        tags: ['Jobs'],
        summary: 'Update job (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Job updated' },
          '403': { description: 'Forbidden' },
        },
      },
    },
    '/api/jobs/{id}/close': {
      patch: {
        tags: ['Jobs'],
        summary: 'Close job (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Job closed' },
        },
      },
    },
    '/api/jobs/upload/poster': {
      post: {
        tags: ['Jobs'],
        summary: 'Upload job poster (company)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  poster: {
                    type: 'string',
                    format: 'binary',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Poster uploaded' },
          '400': { description: 'Invalid file' },
        },
      },
    },
    '/api/jobs/company/list': {
      get: {
        tags: ['Jobs'],
        summary: "Get company's jobs",
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Jobs returned' },
        },
      },
    },
    '/api/jobs/admin/pending': {
      get: {
        tags: ['Jobs'],
        summary: 'Get pending jobs (admin)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Pending jobs returned' },
        },
      },
    },
    '/api/jobs/admin/all': {
      get: {
        tags: ['Jobs'],
        summary: 'Get all jobs (admin)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Jobs returned' },
        },
      },
    },
    '/api/jobs/admin/{id}/approve': {
      patch: {
        tags: ['Jobs'],
        summary: 'Approve job (admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Job approved' },
        },
      },
    },
    '/api/jobs/admin/{id}/reject': {
      patch: {
        tags: ['Jobs'],
        summary: 'Reject job (admin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Job rejected' },
        },
      },
    },

    '/api/jobs/{id}/apply': {
      post: {
        tags: ['Applications'],
        summary: 'Apply to a job (student)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Application created' },
        },
      },
    },
    '/api/applications': {
      get: {
        tags: ['Applications'],
        summary: 'Get my applications (student)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Applications returned' },
        },
      },
    },
    '/api/applications/{id}': {
      get: {
        tags: ['Applications'],
        summary: 'Get application detail',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Application detail returned' },
        },
      },
    },
    '/api/jobs/{id}/applications': {
      get: {
        tags: ['Applications'],
        summary: 'Get job applicants (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Applicants returned' },
        },
      },
    },
    '/api/applications/{id}/status': {
      patch: {
        tags: ['Applications'],
        summary: 'Update application status (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Status updated' },
        },
      },
    },

    '/api/jobs/{id}/quiz': {
      get: {
        tags: ['Quiz'],
        summary: 'Get job quiz (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Quiz returned' },
        },
      },
      post: {
        tags: ['Quiz'],
        summary: 'Create job quiz (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Quiz created' },
        },
      },
    },
    '/api/quiz/{id}': {
      get: {
        tags: ['Quiz'],
        summary: 'Get quiz for attempt (student)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Quiz returned' },
        },
      },
    },
    '/api/quiz/{id}/questions': {
      post: {
        tags: ['Quiz'],
        summary: 'Add quiz question (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Question added' },
        },
      },
    },
    '/api/quiz/{id}/questions/{qid}': {
      put: {
        tags: ['Quiz'],
        summary: 'Update quiz question (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'qid', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Question updated' },
        },
      },
      delete: {
        tags: ['Quiz'],
        summary: 'Delete quiz question (company)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'qid', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Question deleted' },
        },
      },
    },
    '/api/quiz/{id}/attempt': {
      post: {
        tags: ['Quiz'],
        summary: 'Start attempt (student)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Attempt started' },
        },
      },
    },
    '/api/quiz/attempt/{id}/submit': {
      post: {
        tags: ['Quiz'],
        summary: 'Submit attempt (student)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: true },
            },
          },
        },
        responses: {
          '200': { description: 'Attempt submitted' },
        },
      },
    },
    '/api/quiz/{id}/attempts': {
      get: {
        tags: ['Quiz'],
        summary: 'Get attempts (student)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Attempts returned' },
        },
      },
    },

    '/api/student/profile': {
      get: {
        tags: ['Users'],
        summary: 'Get student profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Profile returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Student profile retrieved successfully',
                  data: {
                    id: 'sp_001',
                    user_id: 'user_student_001',
                    first_name: 'Aisha',
                    last_name: 'Rahman',
                    phone: '+8801700000000',
                    gender: 'female',
                    date_of_birth: '2002-05-14',
                    avatar_url: 'https://cdn.example.com/avatars/aisha.png',
                    bio: 'Final year CSE student',
                    address: 'House 10, Road 5',
                    city: 'Dhaka',
                    country: 'Bangladesh',
                    university: 'University of Dhaka',
                    faculty: 'Engineering',
                    degree: 'BSc',
                    graduation_year: 2026,
                    gpa: 3.8,
                    skills: ['TypeScript', 'Node.js'],
                    linkedin_url: 'https://linkedin.com/in/aisha',
                    github_url: 'https://github.com/aisha',
                    portfolio_url: 'https://aisha.dev',
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update student profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateStudentProfileInput' },
              example: {
                first_name: 'Aisha',
                last_name: 'Rahman',
                phone: '+8801700000000',
                bio: 'Full-stack enthusiast',
                skills: ['TypeScript', 'React', 'PostgreSQL'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Profile updated',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Student profile updated successfully',
                  data: {
                    id: 'sp_001',
                    user_id: 'user_student_001',
                    first_name: 'Aisha',
                    last_name: 'Rahman',
                    updated_at: '2026-03-22T12:05:00.000Z',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/company/profile': {
      get: {
        tags: ['Users'],
        summary: 'Get company profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Profile returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Company profile retrieved successfully',
                  data: {
                    id: 'cp_001',
                    user_id: 'user_company_001',
                    company_name: 'NextStep Labs',
                    website_url: 'https://nextsteplabs.com',
                    industry: 'Software',
                    is_verified: false,
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update company profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateCompanyProfileInput' },
              example: {
                company_name: 'NextStep Labs Ltd.',
                industry: 'Technology',
                company_size: '201-500',
                phone: '+8801900000001',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Profile updated',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Company profile updated successfully',
                  data: {
                    id: 'cp_001',
                    company_name: 'NextStep Labs Ltd.',
                    updated_at: '2026-03-22T12:10:00.000Z',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/consultant/profile': {
      get: {
        tags: ['Users'],
        summary: 'Get consultant profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Profile returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Consultant profile retrieved successfully',
                  data: {
                    id: 'conp_001',
                    user_id: 'user_consultant_001',
                    first_name: 'Nabila',
                    last_name: 'Khan',
                    years_experience: 8,
                    hourly_rate: 3000,
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update consultant profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateConsultantProfileInput' },
              example: {
                first_name: 'Nabila',
                last_name: 'Khan',
                specializations: ['CV Review', 'LinkedIn Optimization'],
                years_experience: 8,
                hourly_rate: 3000,
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Profile updated',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Consultant profile updated successfully',
                  data: {
                    id: 'conp_001',
                    first_name: 'Nabila',
                    updated_at: '2026-03-22T12:20:00.000Z',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/profile': {
      get: {
        tags: ['Users'],
        summary: 'Get admin profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Profile returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Admin profile retrieved successfully',
                  data: {
                    id: 'ap_001',
                    user_id: 'user_admin_001',
                    first_name: 'Farhan',
                    last_name: 'Islam',
                    department: 'Platform Operations',
                  },
                },
              },
            },
          },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update admin profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateAdminProfileInput' },
              example: {
                first_name: 'Farhan',
                last_name: 'Islam',
                department: 'Platform Operations',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Profile updated',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Admin profile updated successfully',
                  data: {
                    id: 'ap_001',
                    first_name: 'Farhan',
                    updated_at: '2026-03-22T12:25:00.000Z',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/upload/avatar': {
      post: {
        tags: ['Users'],
        summary: 'Upload avatar',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  avatar: {
                    type: 'string',
                    format: 'binary',
                  },
                },
                required: ['avatar'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Avatar uploaded',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Avatar uploaded successfully',
                  data: {
                    url: '/uploads/1711111111111-123456789.png',
                    filename: '1711111111111-123456789.png',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/users/export': {
      get: {
        tags: ['Users'],
        summary: 'Export users CSV',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'CSV exported',
            content: {
              'text/csv': {
                schema: {
                  type: 'string',
                },
                example:
                  'id,email,role,status,email_verified,created_at,display_name\\nuser_001,student1@example.com,student,active,true,2026-03-01T10:00:00.000Z,Aisha Rahman',
              },
            },
          },
        },
      },
    },
    '/api/admin/users': {
      get: {
        tags: ['Users'],
        summary: 'List users',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'role',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['student', 'company', 'consultant', 'admin'] },
          },
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: {
              type: 'string',
              enum: ['active', 'inactive', 'locked', 'archived', 'pending_verification'],
            },
          },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          '200': {
            description: 'Users returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Users retrieved successfully',
                  data: {
                    data: [
                      {
                        id: 'user_001',
                        email: 'student1@example.com',
                        role: 'student',
                        status: 'active',
                        display_name: 'Aisha Rahman',
                      },
                    ],
                    meta: {
                      page: 1,
                      limit: 20,
                      total: 1,
                      totalPages: 1,
                      hasNext: false,
                      hasPrev: false,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user detail',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'User returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'User detail retrieved successfully',
                  data: {
                    id: 'user_001',
                    email: 'student1@example.com',
                    role: 'student',
                    status: 'active',
                    display_name: 'Aisha Rahman',
                  },
                },
              },
            },
          },
          '404': { description: 'Not found' },
        },
      },
    },
    '/api/admin/users/{id}/activate': {
      patch: {
        tags: ['Users'],
        summary: 'Activate user',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'User activated',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'User activated successfully',
                  data: {
                    id: 'user_002',
                    status: 'active',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/users/{id}/lock': {
      patch: {
        tags: ['Users'],
        summary: 'Lock user',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LockUserInput' },
              example: {
                reason: 'Multiple policy violations',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'User locked',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'User locked successfully',
                  data: {
                    id: 'user_003',
                    status: 'locked',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/users/{id}/archive': {
      patch: {
        tags: ['Users'],
        summary: 'Archive user',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'User archived',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'User archived successfully',
                  data: {
                    id: 'user_004',
                    status: 'archived',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/companies/pending': {
      get: {
        tags: ['Users'],
        summary: 'List pending companies',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          '200': {
            description: 'Pending companies returned',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Pending companies retrieved successfully',
                  data: {
                    data: [
                      {
                        id: 'cp_010',
                        user_id: 'user_company_010',
                        company_name: 'GrowthHub Ltd.',
                        email: 'contact@growthhub.com',
                        is_verified: false,
                      },
                    ],
                    meta: {
                      page: 1,
                      limit: 20,
                      total: 1,
                      totalPages: 1,
                      hasNext: false,
                      hasPrev: false,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/companies/{id}/verify': {
      patch: {
        tags: ['Users'],
        summary: 'Verify company',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'Company verified',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Company verified successfully',
                  data: {
                    id: 'cp_010',
                    is_verified: true,
                    verified_by: 'user_admin_001',
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/admin/companies/{id}/reject': {
      patch: {
        tags: ['Users'],
        summary: 'Reject company',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RejectCompanyInput' },
              example: {
                reason: 'Registration documents are incomplete',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Company rejected',
            content: {
              'application/json': {
                example: {
                  success: true,
                  message: 'Company rejected successfully',
                  data: {
                    id: 'cp_010',
                    reason: 'Registration documents are incomplete',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
