import {getAvailableUpdate} from '../src/utils/updateVersion';

const current = {appid: 'zhihu-mini', version: '0.4.8'};

describe('HTYF update version selection', () => {
  it('offers a newer version of the same mini app', () => {
    expect(getAvailableUpdate({appid: 'zhihu-mini', version: '0.4.10'}, current)).toBe('0.4.10');
  });

  it('ignores older, equal, unrelated, and malformed configurations', () => {
    expect(getAvailableUpdate({appid: 'zhihu-mini', version: '0.4.7'}, current)).toBeNull();
    expect(getAvailableUpdate({appid: 'zhihu-mini', version: '0.4.8.0'}, current)).toBeNull();
    expect(getAvailableUpdate({appid: 'other', version: '0.4.9'}, current)).toBeNull();
    expect(getAvailableUpdate({appid: 'zhihu-mini', version: 'latest'}, current)).toBeNull();
  });
});
