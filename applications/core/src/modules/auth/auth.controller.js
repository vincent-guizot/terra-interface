import authService from './auth.service.js';
import { sendSuccess } from '../../utils/response.js';

export const authController = {
  async login(req, res, next) {
    try {
      const payload = await authService.login(req.body || {}, { requestId: req.requestId });
      return sendSuccess(res, payload, 'Login successful', 200);
    } catch (err) {
      return next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const payload = await authService.refresh(req.body || {}, { requestId: req.requestId });
      return sendSuccess(res, payload, 'Tokens refreshed successfully', 200);
    } catch (err) {
      return next(err);
    }
  },

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.id, { requestId: req.requestId });
      return sendSuccess(res, null, 'Logged out successfully', 200);
    } catch (err) {
      return next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id);
      return sendSuccess(res, user, 'Authenticated user retrieved successfully', 200);
    } catch (err) {
      return next(err);
    }
  },
};

export default authController;
