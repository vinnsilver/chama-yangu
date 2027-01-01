export function formatCycle(date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
}

export function getRecentCycles(count = 12, date = new Date()): string[] {
  return Array.from({ length: count }, (_, index) => {
    const cycleDate = new Date(date.getFullYear(), date.getMonth() - index, 1);
    return formatCycle(cycleDate);
  });
}

export function getNextContributionDeadline(date = new Date()): Date {
  const deadline = new Date(date.getFullYear(), date.getMonth(), 5);
  if (date >= deadline) deadline.setMonth(deadline.getMonth() + 1);
  return deadline;
}

export function getNextMeetingDate(date = new Date(), meetingDay = 15): Date {
  const meeting = new Date(date.getFullYear(), date.getMonth(), meetingDay, 14, 0);
  if (date >= meeting) meeting.setMonth(meeting.getMonth() + 1);
  return meeting;
}

export function formatDisplayDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}
