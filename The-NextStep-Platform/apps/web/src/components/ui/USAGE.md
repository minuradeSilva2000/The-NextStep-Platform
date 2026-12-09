# Form Input Templates Usage

Reusable form input components with consistent styling.

## Components

### Input

General text input for email, text, tel, number, url, etc.

```tsx
import { Input } from '@/components/ui';

// Basic usage
<Input
  {...register('email')}
  id="email"
  type="email"
  label="Email Address"
  placeholder="you@example.com"
  error={errors.email?.message}
/>

// With helper text
<Input
  {...register('specializations')}
  id="specializations"
  type="text"
  label="Specializations (Optional)"
  placeholder="e.g., Career Coaching, Resume Review"
  helperText="Separate multiple items with commas"
  error={errors.specializations?.message}
/>
```

### PasswordInput

Password input with show/hide toggle built-in.

```tsx
import { PasswordInput } from '@/components/ui';

<PasswordInput
  {...register('password')}
  id="password"
  label="Password"
  placeholder="Create a strong password"
  error={errors.password?.message}
/>;
```

### Select

Dropdown select with options.

```tsx
import { Select } from '@/components/ui';

<Select
  {...register('companySize')}
  id="companySize"
  label="Company Size (Optional)"
  placeholder="Select size"
  options={[
    { value: '1-10', label: '1-10 employees' },
    { value: '11-50', label: '11-50 employees' },
    { value: '51-200', label: '51-200 employees' },
    { value: '201-500', label: '201-500 employees' },
    { value: '501-1000', label: '501-1000 employees' },
    { value: '1000+', label: '1000+ employees' },
  ]}
  error={errors.companySize?.message}
/>;
```

## Example: Complete Form Field

Before (without template):

```tsx
<div>
  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
    First Name
  </label>
  <input
    {...registerField('firstName')}
    type="text"
    id="firstName"
    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900"
    placeholder="John"
  />
  {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
</div>
```

After (with template):

```tsx
<Input
  {...registerField('firstName')}
  id="firstName"
  type="text"
  label="First Name"
  placeholder="John"
  error={errors.firstName?.message}
/>
```

## Benefits

- **Consistent styling** across all forms
- **Less code duplication** - DRY principle
- **Easy maintenance** - update styling in one place
- **Built-in features** - error messages, helper text, show/hide password
- **Type safety** - TypeScript support with proper types
