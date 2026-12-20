import CookieManager from 'react-native-nitro-cookies';
import {Platform} from 'react-native';

const ZHIHU_HOSTS = ['www.zhihu.com', 'zhihu.com', 'zhuanlan.zhihu.com'] as const;

function isZhihuDomain(domain: string) {
  const normalized = domain.replace(/^\./, '').toLowerCase();
  return normalized === 'zhihu.com' || normalized.endsWith('.zhihu.com');
}

/** Clear the Zhihu session without deleting cookies owned by other mini-apps. */
export async function clearZhihuWebCookies() {
  const cleared = new Set<string>();
  for (const host of ZHIHU_HOSTS) {
    const url = `https://${host}`;
    const cookies = await CookieManager.getList(url, true);
    for (const cookie of cookies) {
      if (!cookie.name || (cookie.domain && !isZhihuDomain(cookie.domain))) continue;

      if (Platform.OS === 'ios') {
        const domain = cookie.domain || host;
        const path = cookie.path?.startsWith('/') ? cookie.path : '/';
        const identity = `${cookie.name}\0${domain}\0${path}`;
        if (cleared.has(identity)) continue;
        cleared.add(identity);
        const cookieUrl = `https://${domain.replace(/^\./, '')}`;
        await CookieManager.clearCookie(
          cookieUrl,
          domain.startsWith('.')
            ? {name: cookie.name, path, domain}
            : {name: cookie.name, path},
          true,
        );
      } else {
        // Android URL queries cannot recover the original domain/path. Clear
        // the .zhihu.com scope written by this app, then the visible host scope.
        const rootIdentity = `${cookie.name}\0.zhihu.com\0/`;
        if (!cleared.has(rootIdentity)) {
          cleared.add(rootIdentity);
          await CookieManager.clearCookie(
            'https://zhihu.com',
            {name: cookie.name, path: '/', domain: '.zhihu.com'},
            true,
          );
        }
        const hostIdentity = `${cookie.name}\0${host}\0/`;
        if (!cleared.has(hostIdentity)) {
          cleared.add(hostIdentity);
          await CookieManager.clearByName(url, cookie.name, true);
        }
      }
    }
  }
}
