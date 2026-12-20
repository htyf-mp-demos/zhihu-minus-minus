import CookieManager from 'react-native-nitro-cookies';
import {Platform} from 'react-native';
import {clearZhihuWebCookies} from '../src/platform/zhihuCookies';

jest.mock('react-native', () => ({Platform: {OS: 'ios'}}));
jest.mock('react-native-nitro-cookies', () => ({
  __esModule: true,
  default: {
    getList: jest.fn(),
    clearCookie: jest.fn(),
    clearByName: jest.fn(),
    clearAll: jest.fn(),
  },
}));

const getList = CookieManager.getList as jest.Mock;
const clearCookie = CookieManager.clearCookie as jest.Mock;
const clearByName = CookieManager.clearByName as jest.Mock;
const clearAll = CookieManager.clearAll as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  (Platform as any).OS = 'ios';
  clearCookie.mockResolvedValue(undefined);
  clearByName.mockResolvedValue(true);
});

test('removes only Zhihu cookies from the shared iOS WebKit store', async () => {
  getList.mockImplementation(async (url: string) => {
    if (url === 'https://www.zhihu.com') return [
      {name: 'z_c0', value: 'token', domain: '.zhihu.com', path: '/'},
      {name: '_xsrf', value: 'csrf', domain: 'www.zhihu.com', path: '/login'},
      {name: 'unrelated', value: 'keep', domain: 'other.com', path: '/'},
    ];
    if (url === 'https://zhihu.com') return [
      {name: 'z_c0', value: 'token', domain: '.zhihu.com', path: '/'},
    ];
    return [{name: 'subdomain', value: 'x', domain: 'zhuanlan.zhihu.com', path: '/'}];
  });

  await clearZhihuWebCookies();

  expect(clearCookie).toHaveBeenCalledTimes(3);
  expect(clearCookie).toHaveBeenCalledWith(
    'https://zhihu.com', {name: 'z_c0', path: '/', domain: '.zhihu.com'}, true,
  );
  expect(clearCookie).toHaveBeenCalledWith(
    'https://www.zhihu.com', {name: '_xsrf', path: '/login'}, true,
  );
  expect(clearCookie).toHaveBeenCalledWith(
    'https://zhuanlan.zhihu.com', {name: 'subdomain', path: '/'}, true,
  );
  expect(clearAll).not.toHaveBeenCalled();
});

test('clears the known Zhihu write scope on Android without a global deletion', async () => {
  (Platform as any).OS = 'android';
  getList.mockImplementation(async (url: string) =>
    url === 'https://www.zhihu.com' ? [{name: 'z_c0', value: 'token'}] : [],
  );

  await clearZhihuWebCookies();

  expect(clearCookie).toHaveBeenCalledWith(
    'https://zhihu.com', {name: 'z_c0', path: '/', domain: '.zhihu.com'}, true,
  );
  expect(clearByName).toHaveBeenCalledWith('https://www.zhihu.com', 'z_c0', true);
  expect(clearAll).not.toHaveBeenCalled();
});
