import { createTableSeeder } from '../seed-table.js';

export default createTableSeeder('user', new URL('../../data/user.json', import.meta.url));
