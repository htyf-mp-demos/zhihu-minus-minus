import {isExpoInternalUrl, parseZhihuUrl} from '@/utils/url';

/**
 * 将宿主提供的小程序启动路径转换成源应用支持的知乎详情路由。
 * SDK 的 path 没有外部 URL 分发保证，因此这里只处理已知路径，绝不猜测 query 字段。
 */
export function resolveHostLaunchPath(options: {path?: unknown} | null | undefined): string | null {
  if (typeof options?.path !== 'string') return null;
  const path = parseZhihuUrl(options.path);
  return path && path !== '/' ? path : null;
}

/** Normalize an OS-delivered link when the host forwards it to React Native. */
export function resolveIncomingZhihuUrl(url: string | null): string | null {
  if (!url || isExpoInternalUrl(url)) return null;
  return parseZhihuUrl(url);
}
