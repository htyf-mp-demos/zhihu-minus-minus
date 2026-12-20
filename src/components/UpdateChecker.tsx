import {useEffect} from 'react';
import {Alert} from 'react-native';
import jssdk from '@htyf-mp/js-sdk';
import appConfig from '../../app.json';
import {appStorage} from '@/storage/appStorage';
import {getAvailableUpdate} from '@/utils/updateVersion';
import {showToast} from '@/utils/toast';

const IGNORED_VERSION_KEY = 'ignored_htyf_version_tag';
const currentApp = appConfig.htyf;

async function readRemoteConfig(): Promise<unknown> {
  const fromHost = await jssdk.getAppConfig(currentApp.appUrlConfig);
  if (fromHost) return fromHost;

  const response = await fetch(currentApp.appUrlConfig, {headers: {'Cache-Control': 'no-cache'}});
  if (!response.ok) return null;
  return response.json();
}

export function UpdateChecker() {
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      (async () => {
        try {
          const latest = getAvailableUpdate(await readRemoteConfig(), currentApp);
          if (!active || !latest || appStorage.getString(IGNORED_VERSION_KEY) === latest) return;

          Alert.alert('发现新版本', `小程序版本 ${latest} 已发布。重新加载后即可使用。`, [
            {text: '稍后', style: 'cancel'},
            {text: '忽略此版本', style: 'destructive', onPress: () => appStorage.set(IGNORED_VERSION_KEY, latest)},
            {text: '重新加载', onPress: () => {
              jssdk.restartApp().then(success => {
                if (!success) showToast('重载失败，请退出后重新打开小程序');
              }).catch(() => showToast('重载失败，请退出后重新打开小程序'));
            }},
          ]);
        } catch (error) {
          console.warn('Failed to check HTYF update:', error);
        }
      })();
    }, 2000);
    return () => { active = false; clearTimeout(timer); };
  }, []);

  return null;
}
