import { Member, Contribution, NotificationItem } from '../types';

export function checkAndGenerateDeadlineNotifications(
  currentDate: Date,
  members: Member[],
  contributions: Contribution[],
  existingNotifications: NotificationItem[]
): NotificationItem[] {
  const day = currentDate.getDate();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentMonthName = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();
  
  // Next month calculation
  const nextMonthIndex = (currentDate.getMonth() + 1) % 12;
  const nextMonthName = monthNames[nextMonthIndex];
  const nextMonthYear = nextMonthIndex === 0 ? currentYear + 1 : currentYear;
  
  const targetMonthStr = `${nextMonthName} ${nextMonthYear}`;
  
  // Deadline is typically 5th of every month
  const deadlineDay = 5;
  let daysRemaining = deadlineDay - day;
  if (day > deadlineDay) {
    // If past 5th, next deadline is 5th of next month
    daysRemaining = (30 - day) + deadlineDay; // approximation or calculate exact diff
  }

  const newNotifications: NotificationItem[] = [...existingNotifications];

  // Check if we already have an automated deadline notification for this month
  const deadlineAlertId = `auto-deadline-${currentYear}-${currentDate.getMonth()}`;
  const alreadyExists = existingNotifications.some(n => n.id === deadlineAlertId);

  if (!alreadyExists && daysRemaining <= 7 && daysRemaining >= 0) {
    const deadlineMessage = daysRemaining === 0 
      ? `URGENT: Today (5th ${currentMonthName}) is the final deadline for monthly Chama contributions of KES 5,000!`
      : `Reminder: Your monthly Chama contribution of KES 5,000 is due in ${daysRemaining} day(s) on 5th ${daysRemaining < 0 ? nextMonthName : currentMonthName}.`;

    const autoNotification: NotificationItem = {
      id: deadlineAlertId,
      title: 'Automated Contribution Deadline Alert',
      message: deadlineMessage,
      date: currentDate.toISOString().split('T')[0],
      read: false,
      type: 'warning'
    };

    newNotifications.unshift(autoNotification);
  }

  return newNotifications;
}
