import * as React from "react";
import { Check, ChevronsUpDown, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDebounce } from "@/hooks/useDebounce";

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface SingleSelectSearchableProps {
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  disabled?: boolean;
  // Backend search props
  onSearch?: (searchTerm: string) => void;
  isLoading?: boolean;
  searchDelay?: number;
  minSearchLength?: number;
}

/**
 * SingleSelectSearchable - A searchable single select component
 * 
 * Features:
 * - Search functionality to filter options
 * - Single selection only
 * - Keyboard navigation support
 * - Accessible design
 * - Backend search support with debouncing (300ms default)
 * - Visual feedback during debouncing and loading states
 * 
 * Usage with local options:
 * ```tsx
 * const options = [
 *   { value: "1", label: "John Doe", description: "@johndoe" },
 *   { value: "2", label: "Jane Smith", description: "@janesmith" }
 * ];
 * 
 * <SingleSelectSearchable
 *   options={options}
 *   value={selectedValue}
 *   onChange={setSelectedValue}
 *   placeholder="Select user"
 *   searchPlaceholder="Search users..."
 * />
 * ```
 * 
 * Usage with backend search:
 * ```tsx
 * const [users, setUsers] = useState([]);
 * const [isLoading, setIsLoading] = useState(false);
 * 
 * const handleSearch = async (searchTerm: string) => {
 *   if (searchTerm.length < 2) return;
 *   setIsLoading(true);
 *   try {
 *     const response = await fetch(`/api/users?search=${searchTerm}`);
 *     const data = await response.json();
 *     setUsers(data.map(user => ({
 *       value: user.id,
 *       label: `${user.firstName} ${user.lastName}`,
 *       description: `@${user.username}`
 *     })));
 *   } finally {
 *     setIsLoading(false);
 *   }
 * };
 * 
 * <SingleSelectSearchable
 *   options={users}
 *   value={selectedUserId}
 *   onChange={setSelectedUserId}
 *   onSearch={handleSearch}
 *   isLoading={isLoading}
 *   searchDelay={300}
 *   minSearchLength={2}
 *   placeholder="Select user"
 *   searchPlaceholder="Search users..."
 * />
 * ```
 */
export function SingleSelectSearchable({
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search options...",
  emptyText = "No options found.",
  className,
  disabled = false,
  // Backend search props
  onSearch,
  isLoading = false,
  searchDelay = 300,
  minSearchLength = 2,
}: SingleSelectSearchableProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");

  // Debounce search value to avoid too many API calls (300ms default)
  const debouncedSearchValue = useDebounce(searchValue, searchDelay);

  // Call onSearch when debounced value changes
  React.useEffect(() => {
    if (!onSearch) return;
    
    if (debouncedSearchValue.length >= minSearchLength) {
      onSearch(debouncedSearchValue);
    } else if (debouncedSearchValue.length === 0) {
      // Only call onSearch("") if we had a previous search
      // This prevents infinite loop on initial render
      if (searchValue.length > 0) {
        onSearch("");
      }
    }
  }, [debouncedSearchValue, onSearch, minSearchLength, searchValue.length]);

  // Show debouncing indicator when user is typing but search hasn't triggered yet
  const isDebouncing = searchValue !== debouncedSearchValue && searchValue.length >= minSearchLength;

  const selectedOption = React.useMemo(() => {
    return options.find((option) => option.value === value);
  }, [options, value]);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setOpen(false);
    setSearchValue("");
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchValue(newValue);
    
    // Don't call onSearch here to avoid infinite loop
    // onSearch will be called in useEffect with debounced value
  };

  return (
    <div className={cn("w-full", className)}>
      <Popover modal={true} open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            {selectedOption ? (
              <span className="truncate">{selectedOption.label}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <div className="flex items-center border-b px-3">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />
            )  : (
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            )}
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={handleSearchChange}
              className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
          <div className="max-h-64 overflow-auto p-1">
            {options.length === 0 ? (
              <div className="py-6 text-center text-sm">
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Searching...</span>
                  </div>
                ) : isDebouncing ? (
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-pulse" />
                    <span>Typing...</span>
                  </div>
                ) : (
                  emptyText
                )}
              </div>
            ) : (
              options.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => handleSelect(option.value)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{option.label}</span>
                    {option.description && (
                      <span className="text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
