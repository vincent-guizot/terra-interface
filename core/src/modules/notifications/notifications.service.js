import { telemetryAlertHistory } from '../../common/events/listeners/telemetry-alert.listener.js';
import { AppError } from '../../middlewares/errorHandler.js';
import prisma from '../../prisma/prisma.service.js';
import activities from '../activities/activities.service.js';
import { farmNow, getProduction } from '../dashboard/dashboard.service.js';

const SEVERITY_RANK = { critical: 0, warning: 1, info: 2 };
const SOON_MINUTES = 60;

const minutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Task reminders, harvest reminders and telemetry alerts, derived from current state. */
export function buildNotifications(now, tasks) {
  const { date, time } = farmNow(now);
  const createdAt = now.toISOString();
  const items = [];

  for (const task of tasks) {
    if (task.completed) continue;
    const diff = minutes(task.time) - minutes(time);
    if (diff < 0) {
      items.push({ id: `rem-${date}-${task.id}-late`, type: 'reminder', severity: 'warning', title: `Tugas terlambat: ${task.title}`, message: `Dijadwalkan pukul ${task.time}.`, link: '/activities', createdAt });
    } else if (diff <= SOON_MINUTES) {
      items.push({ id: `rem-${date}-${task.id}-soon`, type: 'reminder', severity: 'info', title: `Segera: ${task.title}`, message: `Dijadwalkan pukul ${task.time} (${diff} menit lagi).`, link: '/activities', createdAt });
    }
  }

  for (const h of getProduction(now).harvestSchedule) {
    const days = Math.round((Date.parse(`${h.date}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86400000);
    if (days < 0 || days > 2) continue;
    const when = days === 0 ? 'hari ini' : days === 1 ? 'besok' : 'lusa';
    items.push({ id: `harvest-${h.id}-${h.date}`, type: 'harvest', severity: 'info', title: `${h.status} ${h.name} ${when}`, message: `Jadwal ${h.status.toLowerCase()} ${h.name}: ${h.date}.`, link: '/production', createdAt });
  }

  for (const alert of telemetryAlertHistory.slice(0, 20)) {
    items.push({
      id: alert.id,
      type: 'alert',
      severity: alert.severity === 'CRITICAL' ? 'critical' : 'warning',
      title: `Peringatan ${alert.metric}`,
      message: `Nilai ${alert.currentValue} melewati ambang ${alert.threshold}.`,
      link: '/resources',
      createdAt: alert.timestamp,
    });
  }

  return items.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || b.createdAt.localeCompare(a.createdAt));
}

async function currentNotifications(now = new Date()) {
  return buildNotifications(now, await activities.getTasks(undefined, undefined, now));
}

export async function listNotifications({ unreadOnly = false, now = new Date() } = {}) {
  const notifications = await currentNotifications(now);
  const reads = await prisma.notificationRead.findMany({
    where: { id: { in: notifications.map(notification => notification.id) } },
    select: { id: true }
  });
  const readIds = new Set(reads.map(read => read.id));
  const all = notifications.map(notification => ({ ...notification, read: readIds.has(notification.id) }));
  const unread = all.filter(notification => !notification.read);
  return { items: unreadOnly ? unread : all, unreadCount: unread.length, total: all.length };
}

export async function markRead(id) {
  if (!(await currentNotifications()).some(notification => notification.id === id)) {
    throw new AppError(`Notification '${id}' not found`, 404, 'NOT_FOUND');
  }
  await prisma.notificationRead.createMany({ data: [{ id }], skipDuplicates: true });
  return { id, read: true };
}

export async function markAllRead() {
  const notifications = await currentNotifications();
  if (!notifications.length) return { marked: 0 };
  const result = await prisma.notificationRead.createMany({
    data: notifications.map(({ id }) => ({ id })), skipDuplicates: true
  });
  return { marked: result.count };
}
