import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeAgo',
  standalone: false
})
export class TimeAgoPipe implements PipeTransform {

  transform(value: Date | string | undefined): string {
    if (!value) return 'Never';

    const date = new Date(value);
    if (date.getFullYear() < 2000) { // to overcome the placeholder
      return 'Never';
    }
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // Less than 1 hour 60 x 60
    if (seconds < 3600) {
      return 'Less than 1 hr ago';
    }

    // Less than 24 hours is 86400 seconds - 60 x 60 x 24
    if (seconds < 86400) {
      const hours = Math.floor(seconds / 3600);
      return `${hours} ${hours === 1 ? 'hr' : 'hrs'} ago`;
    }

    // More than 24 hours then return actual date (personal aesthetics)
    return date.toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  }

}
