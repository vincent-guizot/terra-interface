import { BatchStatus } from '@prisma/client';
import { AppError } from '../../middlewares/errorHandler.js';

export function validateBatchTransitionPayload(body) {
  const { newStatus, reason } = body ?? {};
  if (!Object.values(BatchStatus).includes(newStatus)) {
    throw new AppError('Invalid batch status', 400, 'VALIDATION_ERROR', [
      { field: 'newStatus', message: 'Provide a valid batch status' },
    ]);
  }
  const requiresReason = newStatus === BatchStatus.ON_HOLD || newStatus === BatchStatus.CANCELLED;
  if ((reason !== undefined || requiresReason) && (typeof reason !== 'string' || !reason.trim())) {
    throw new AppError('Invalid transition reason', 400, 'VALIDATION_ERROR', [
      { field: 'reason', message: 'Provide a non-blank explanation' },
    ]);
  }
  return {
    newStatus,
    reason: reason?.trim(),
  };
}
