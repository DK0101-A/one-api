jest.mock('utils/common', () => ({ showError: jest.fn() }));
jest.mock('store/index', () => ({ store: { dispatch: jest.fn() } }));
import { API } from './api';
import { store } from 'store/index';
beforeEach(() => { localStorage.clear(); store.dispatch.mockClear(); });
test('HTTP 200 invalid token clears both auth stores and rejects', async () => {
  localStorage.setItem('user', '{}');
  localStorage.setItem('d1easytrans_auth', JSON.stringify({ token: 'expired' }));
  await expect(API.get('/api/user/self', {
    adapter: async (config) => ({ data: { success: false, message: '无权进行此操作，access token 无效' }, status: 200, config })
  })).rejects.toThrow('token 无效');
  expect(localStorage.getItem('user')).toBeNull();
  expect(localStorage.getItem('d1easytrans_auth')).toBeNull();
  expect(store.dispatch).toHaveBeenCalledWith(expect.objectContaining({ payload: null }));
});
test('network failure rejects', async () => {
  await expect(API.get('/api/user/self', { adapter: async () => { throw new Error('offline'); } })).rejects.toThrow('offline');
});
test('unrelated business error does not log the user out', async () => {
  localStorage.setItem('user', '{}');
  const response = await API.get('/api/token/', {
    adapter: async (config) => ({ data: { success: false, message: '额度不足' }, status: 200, config })
  });
  expect(response.data.success).toBe(false);
  expect(localStorage.getItem('user')).toBe('{}');
});
