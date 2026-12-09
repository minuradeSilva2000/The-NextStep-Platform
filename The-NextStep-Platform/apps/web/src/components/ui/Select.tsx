import {
  forwardRef,
  SelectHTMLAttributes,
  useState,
  ReactNode,
  createContext,
  useContext,
} from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className = '', id, ...props }, ref) => {
    return (
      <div>
        {label && (
          <label htmlFor={id} className="mb-1 block text-sm font-medium text-[var(--foreground)]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={`w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[var(--foreground)] shadow-sm transition-shadow focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)] ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

// ============================================================================
// Headless Select Components (for advanced usage)
// ============================================================================

interface SelectContextType {
  value: string;
  onValueChange: (value: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const SelectContext = createContext<SelectContextType | undefined>(undefined);

interface SelectRootProps {
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
}

export const SelectRoot = ({ value, onValueChange, children }: SelectRootProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SelectContext.Provider value={{ value, onValueChange, isOpen, setIsOpen }}>
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
};

const useSelectContext = () => {
  const context = useContext(SelectContext);
  if (!context) {
    throw new Error('SelectContext components must be used within SelectRoot');
  }
  return context;
};

export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className = '', ...props }, ref) => {
  const { isOpen, setIsOpen, value } = useSelectContext();

  return (
    <button
      ref={ref}
      onClick={() => setIsOpen(!isOpen)}
      className={`flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--foreground)] hover:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] ${className}`}
      {...props}
    >
      <span className="flex-1 text-left">{value || 'Select...'}</span>
      <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
    </button>
  );
});

SelectTrigger.displayName = 'SelectTrigger';

export const SelectValue = ({ placeholder }: { placeholder?: string }) => {
  return <span>{placeholder || 'Select...'}</span>;
};

export const SelectContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = '', children, ...props }, ref) => {
    const { isOpen, setIsOpen } = useSelectContext();

    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        className={`absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg ${className}`}
        {...props}
      >
        <div onClick={() => setIsOpen(false)}>{children}</div>
      </div>
    );
  }
);

SelectContent.displayName = 'SelectContent';

export const SelectItem = ({
  value,
  children,
  className = '',
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) => {
  const { onValueChange, setIsOpen } = useSelectContext();

  const handleClick = () => {
    onValueChange(value);
    setIsOpen(false);
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full px-3 py-2 text-left text-[var(--foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--primary)] ${className}`}
      type="button"
    >
      {children}
    </button>
  );
};

// Alias for common usage pattern
export { SelectRoot as SelectRootComponent };
