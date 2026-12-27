import { BatchStatus } from '@prisma/client';

export const VALID_TRANSITIONS = {
  [BatchStatus.DRAFT]: [BatchStatus.PLANNED, BatchStatus.CANCELLED],
  [BatchStatus.PLANNED]: [BatchStatus.ACTIVE, BatchStatus.CANCELLED],
  [BatchStatus.ACTIVE]: [BatchStatus.ON_HOLD, BatchStatus.COMPLETED, BatchStatus.CANCELLED],
  [BatchStatus.ON_HOLD]: [BatchStatus.ACTIVE, BatchStatus.CANCELLED],
  [BatchStatus.COMPLETED]: [],
  [BatchStatus.CANCELLED]: [],
};
