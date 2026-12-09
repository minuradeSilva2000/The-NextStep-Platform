'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v3';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRegister } from '@/hooks/useRegister';
import { Eye, EyeOff, UserCircle, Building2, Briefcase, ShieldCheck } from 'lucide-react';
import type { UserRole, RegisterRequest } from '@/types/auth.types';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character');

const optionalNumber = <T extends z.ZodNumber>(schema: T) =>
  z.preprocess(
    (value) =>
      value === '' || value === null || value === undefined || Number.isNaN(value)
        ? undefined
        : value,
    schema.optional()
  );

const registerSchema = z
  .object({
    role: z.enum(['student', 'company', 'consultant', 'admin']),
    email: z.string().email('Invalid email address'),
    password: passwordSchema,
    confirmPassword: z.string(),
    // Common fields
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    // Student-specific fields
    university: z.string().optional(),
    faculty: z.string().optional(),
    degree: z.string().optional(),
    graduationYear: optionalNumber(z.number().int().min(2000).max(2040)),
    gpa: optionalNumber(z.number().min(0).max(5)),
    // Company-specific fields
    companyName: z.string().optional(),
    industry: z.string().optional(),
    companySize: z.string().optional(),
    websiteUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
    // Consultant-specific fields
    specializations: z.string().optional(), // Will split by comma
    qualifications: z.string().optional(), // Will split by comma
    yearsExperience: optionalNumber(z.number().int().min(0)),
    // Admin-specific fields
    department: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

const roles: { value: UserRole; label: string; icon: any; description: string; color: string }[] = [
  {
    value: 'student',
    label: 'Student',
    icon: UserCircle,
    description: 'Looking for jobs and internships',
    color: 'emerald',
  },
  {
    value: 'company',
    label: 'Company',
    icon: Building2,
    description: 'Recruiting talent for your organization',
    color: 'teal',
  },
  {
    value: 'consultant',
    label: 'Consultant',
    icon: Briefcase,
    description: 'Offering career guidance services',
    color: 'cyan',
  },
  {
    value: 'admin',
    label: 'Admin',
    icon: ShieldCheck,
    description: 'Platform administrator',
    color: 'gray',
  },
];

export function RegisterForm() {
  const searchParams = useSearchParams();
  const urlRole = searchParams.get('role') as UserRole | null;

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { mutate: register, isPending } = useRegister();

  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors },
    trigger,
    setValue,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'student',
    },
  });

  // Set role from URL parameter on mount
  useEffect(() => {
    if (urlRole && ['student', 'company', 'consultant', 'admin'].includes(urlRole)) {
      setValue('role', urlRole);
    }
  }, [urlRole, setValue]);

  const selectedRole = watch('role');

  const nextStep = async () => {
    let isValid = false;
    if (step === 1) {
      isValid = await trigger('role');
    } else if (step === 2) {
      isValid = await trigger(['email', 'password', 'confirmPassword']);
    }
    if (isValid) setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const onSubmit = (data: RegisterFormData) => {
    const { specializations, qualifications, ...rest } = data;

    // Convert comma-separated strings to arrays
    const registrationData: RegisterRequest = {
      ...rest,
      email: rest.email,
      password: rest.password,
      role: rest.role,
    } as RegisterRequest;

    if (specializations) {
      registrationData.specializations = specializations
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }

    if (qualifications) {
      registrationData.qualifications = qualifications
        .split(',')
        .map((q) => q.trim())
        .filter((q) => q.length > 0);
    }

    register(registrationData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-2">
          {[
            { num: 1, label: 'Role' },
            { num: 2, label: 'Account' },
            { num: 3, label: 'Profile' },
          ].map((s) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    s.num === step
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-lg ring-4 ring-emerald-100 dark:ring-emerald-900/50 scale-110'
                      : s.num < step
                        ? 'bg-green-500 dark:bg-green-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {s.num < step ? '✓' : s.num}
                </div>
                <span
                  className={`mt-2 text-xs font-medium transition-colors ${
                    s.num === step
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : s.num < step
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {s.num < 3 && (
                <div
                  className={`w-16 h-1 mx-2 rounded-full transition-all duration-300 ${s.num < step ? 'bg-green-500 dark:bg-green-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Role Selection */}
      {step === 1 && (
        <div className="space-y-6 animate-fadeIn">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select Your Role</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Choose the role that best describes you to get started
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {roles.map((role) => {
              const isSelected = selectedRole === role.value;
              const colorClasses = {
                emerald: {
                  border: 'border-emerald-600',
                  bg: 'bg-emerald-50',
                  icon: 'text-emerald-600',
                  iconBg: 'bg-emerald-100',
                  ring: 'ring-emerald-600',
                },
                teal: {
                  border: 'border-teal-600',
                  bg: 'bg-teal-50',
                  icon: 'text-teal-600',
                  iconBg: 'bg-teal-100',
                  ring: 'ring-teal-600',
                },
                cyan: {
                  border: 'border-cyan-600',
                  bg: 'bg-cyan-50',
                  icon: 'text-cyan-600',
                  iconBg: 'bg-cyan-100',
                  ring: 'ring-cyan-600',
                },
                gray: {
                  border: 'border-gray-600',
                  bg: 'bg-gray-50',
                  icon: 'text-gray-600',
                  iconBg: 'bg-gray-100',
                  ring: 'ring-gray-600',
                },
              }[role.color] ?? {
                border: 'border-gray-600',
                bg: 'bg-gray-50',
                icon: 'text-gray-600',
                iconBg: 'bg-gray-100',
                ring: 'ring-gray-600',
              };

              return (
                <label
                  key={role.value}
                  className={`relative flex flex-col items-center p-6 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                    isSelected
                      ? `${colorClasses.border} ${colorClasses.bg} dark:${colorClasses.bg.replace('50', '900/30')} shadow-lg ring-2 ${colorClasses.ring} ring-opacity-50 scale-105`
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md'
                  }`}
                >
                  <input
                    {...registerField('role')}
                    type="radio"
                    value={role.value}
                    className="sr-only"
                  />
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 transition-all duration-300 ${
                      isSelected
                        ? `${colorClasses.iconBg} scale-110`
                        : 'bg-gray-100 dark:bg-gray-700'
                    }`}
                  >
                    <role.icon
                      className={`w-7 h-7 transition-all duration-300 ${
                        isSelected ? colorClasses.icon : 'text-gray-500 dark:text-gray-400'
                      }`}
                    />
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white text-lg">
                    {role.label}
                  </span>
                  <span className="text-xs text-gray-600 dark:text-gray-400 text-center mt-2 leading-relaxed">
                    {role.description}
                  </span>
                  {isSelected && (
                    <div
                      className={`absolute top-3 right-3 w-5 h-5 rounded-full ${colorClasses.bg} flex items-center justify-center`}
                    >
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${colorClasses.border.replace('border-', 'bg-')}`}
                      />
                    </div>
                  )}
                </label>
              );
            })}
          </div>
          {errors.role && (
            <p className="text-sm text-red-600 text-center mt-2">{errors.role.message}</p>
          )}
        </div>
      )}

      {/* Step 2: Credentials */}
      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center">
            Create Your Account
          </h3>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Email Address
            </label>
            <input
              {...registerField('email')}
              type="email"
              id="email"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
              placeholder="you@example.com"
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                {...registerField('password')}
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 pr-10 transition-all"
                placeholder="Create a strong password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                {...registerField('confirmPassword')}
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 pr-10 transition-all"
                placeholder="Confirm your password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Profile Information */}
      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center">
            Profile Information
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Tell us a bit about yourself
          </p>

          {selectedRole === 'student' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    First Name
                  </label>
                  <input
                    {...registerField('firstName')}
                    type="text"
                    id="firstName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Last Name
                  </label>
                  <input
                    {...registerField('lastName')}
                    type="text"
                    id="lastName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Phone Number (Optional)
                </label>
                <input
                  {...registerField('phone')}
                  type="tel"
                  id="phone"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label
                  htmlFor="university"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  University (Optional)
                </label>
                <input
                  {...registerField('university')}
                  type="text"
                  id="university"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="e.g., Harvard University"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="faculty"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Faculty (Optional)
                  </label>
                  <input
                    {...registerField('faculty')}
                    type="text"
                    id="faculty"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="e.g., Engineering"
                  />
                </div>
                <div>
                  <label
                    htmlFor="degree"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Degree (Optional)
                  </label>
                  <input
                    {...registerField('degree')}
                    type="text"
                    id="degree"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="e.g., B.Sc. Computer Science"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="graduationYear"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Graduation Year (Optional)
                  </label>
                  <input
                    {...registerField('graduationYear', { valueAsNumber: true })}
                    type="number"
                    id="graduationYear"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="2025"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gpa"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    GPA (Optional)
                  </label>
                  <input
                    {...registerField('gpa', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    id="gpa"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="3.5"
                  />
                </div>
              </div>
            </>
          )}

          {selectedRole === 'company' && (
            <>
              <div>
                <label
                  htmlFor="companyName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Company Name
                </label>
                <input
                  {...registerField('companyName')}
                  type="text"
                  id="companyName"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="Your company name"
                />
                {errors.companyName && (
                  <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Phone Number (Optional)
                </label>
                <input
                  {...registerField('phone')}
                  type="tel"
                  id="phone"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="industry"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Industry (Optional)
                  </label>
                  <input
                    {...registerField('industry')}
                    type="text"
                    id="industry"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="e.g., Technology"
                  />
                </div>
                <div>
                  <label
                    htmlFor="companySize"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Company Size (Optional)
                  </label>
                  <select
                    {...registerField('companySize')}
                    id="companySize"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  >
                    <option value="">Select size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="501-1000">501-1000 employees</option>
                    <option value="1000+">1000+ employees</option>
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="websiteUrl"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Website URL (Optional)
                </label>
                <input
                  {...registerField('websiteUrl')}
                  type="url"
                  id="websiteUrl"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="https://example.com"
                />
              </div>
            </>
          )}

          {selectedRole === 'consultant' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    First Name
                  </label>
                  <input
                    {...registerField('firstName')}
                    type="text"
                    id="firstName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Last Name
                  </label>
                  <input
                    {...registerField('lastName')}
                    type="text"
                    id="lastName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Phone Number (Optional)
                </label>
                <input
                  {...registerField('phone')}
                  type="tel"
                  id="phone"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label
                  htmlFor="specializations"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Specializations (Optional)
                </label>
                <input
                  {...registerField('specializations')}
                  type="text"
                  id="specializations"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="e.g., Career Coaching, Resume Review (comma-separated)"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Separate multiple items with commas
                </p>
              </div>
              <div>
                <label
                  htmlFor="qualifications"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Qualifications (Optional)
                </label>
                <input
                  {...registerField('qualifications')}
                  type="text"
                  id="qualifications"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="e.g., MBA, Certified Career Coach (comma-separated)"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Separate multiple items with commas
                </p>
              </div>
              <div>
                <label
                  htmlFor="yearsExperience"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Years of Experience (Optional)
                </label>
                <input
                  {...registerField('yearsExperience', { valueAsNumber: true })}
                  type="number"
                  id="yearsExperience"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="5"
                />
              </div>
            </>
          )}

          {selectedRole === 'admin' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    First Name
                  </label>
                  <input
                    {...registerField('firstName')}
                    type="text"
                    id="firstName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Last Name
                  </label>
                  <input
                    {...registerField('lastName')}
                    type="text"
                    id="lastName"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Phone Number (Optional)
                </label>
                <input
                  {...registerField('phone')}
                  type="tel"
                  id="phone"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label
                  htmlFor="department"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Department (Optional)
                </label>
                <input
                  {...registerField('department')}
                  type="text"
                  id="department"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 focus:shadow-md text-gray-900 dark:text-white bg-white dark:bg-gray-700/50 transition-all"
                  placeholder="e.g., IT Operations"
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-2">
        {step > 1 && (
          <button
            type="button"
            onClick={prevStep}
            className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-200 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-all transform hover:scale-105"
          >
            Back
          </button>
        )}
        {step < 3 ? (
          <button
            type="button"
            onClick={nextStep}
            className="flex-1 bg-emerald-600 dark:bg-emerald-500 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-all transform hover:scale-105 shadow-md hover:shadow-lg"
          >
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 bg-emerald-600 dark:bg-emerald-500 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-emerald-700 dark:hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-md hover:shadow-lg"
          >
            {isPending ? 'Creating account...' : 'Create Account'}
          </button>
        )}
      </div>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
