import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {Alert} from 'react-native';
import jssdk from '@htyf-mp/js-sdk';
import appConfig from '../app.json';
import {appStorage} from '../src/storage/appStorage';
import {UpdateChecker} from '../src/components/UpdateChecker';

jest.mock('react-native', () => ({Alert: {alert: jest.fn()}}));
jest.mock('nativewind/jsx-runtime', () => jest.requireActual('react/jsx-runtime'));
jest.mock('@htyf-mp/js-sdk', () => ({
  __esModule: true,
  default: {getAppConfig: jest.fn(), restartApp: jest.fn()},
}));
jest.mock('../src/storage/appStorage', () => ({
  appStorage: {getString: jest.fn(), set: jest.fn()},
}));
jest.mock('../src/utils/toast', () => ({showToast: jest.fn()}));

const readConfig = jssdk.getAppConfig as jest.Mock;
const restart = jssdk.restartApp as jest.Mock;
const alert = Alert.alert as jest.Mock;
const getIgnored = appStorage.getString as jest.Mock;
const [major, minor, patch] = appConfig.htyf.version.split('.').map(Number);
const newerVersion = `${major}.${minor}.${patch + 1}`;

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  getIgnored.mockReturnValue(undefined);
  restart.mockResolvedValue(true);
  readConfig.mockResolvedValue({...appConfig.htyf, version: newerVersion});
});

afterEach(() => jest.useRealTimers());

test('offers a mini app reload for a newer published version', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<UpdateChecker />);
  });
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(2000);
    await Promise.resolve();
  });

  expect(readConfig).toHaveBeenCalledWith(appConfig.htyf.appUrlConfig);
  expect(alert).toHaveBeenCalledWith(
    '发现新版本',
    expect.stringContaining(newerVersion),
    expect.any(Array),
  );
  const buttons = alert.mock.calls[0][2];
  await ReactTestRenderer.act(async () => {
    buttons[2].onPress();
    await Promise.resolve();
  });
  expect(restart).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(() => renderer.unmount());
});

test('does not prompt for a version the user ignored', async () => {
  getIgnored.mockReturnValue(newerVersion);
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<UpdateChecker />);
  });
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(2000);
    await Promise.resolve();
  });
  expect(alert).not.toHaveBeenCalled();
  await ReactTestRenderer.act(() => renderer.unmount());
});
