import { createTableSeeder } from '../seed-table.js';

export default createTableSeeder('activityLog', new URL('../../data/activity-log.json', import.meta.url));
