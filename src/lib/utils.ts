import {type ClassValue, clsx} from "clsx"
import {twMerge} from "tailwind-merge"
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import localizedFormat from 'dayjs/plugin/localizedFormat'

// Extend dayjs with plugins
dayjs.extend(relativeTime)
dayjs.extend(localizedFormat)

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}


export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Date formatting utilities using dayjs
export function formatDate(date: Date | string | dayjs.Dayjs, format: string = 'MMM D, YYYY'): string {
  return dayjs(date).format(format);
}

export function formatDateTime(date: Date | string | dayjs.Dayjs, format: string = 'MMM D, YYYY h:mm A'): string {
  return dayjs(date).format(format);
}

export function formatRelativeTime(date: Date | string | dayjs.Dayjs): string {
  return dayjs(date).fromNow();
}

export function formatTime(date: Date | string | dayjs.Dayjs, format: string = 'h:mm A'): string {
  return dayjs(date).format(format);
}

export function formatFullDateTime(date: Date | string | dayjs.Dayjs): string {
  return dayjs(date).format('MMMM D, YYYY [at] h:mm A');
}

export function isToday(date: Date | string | dayjs.Dayjs): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

export function isYesterday(date: Date | string | dayjs.Dayjs): boolean {
  return dayjs(date).isSame(dayjs().subtract(1, 'day'), 'day');
}


export function removeTrailingSlash(url: string | undefined): string {
  return url ? url.replace(/\/+$/, "") : "";
}
