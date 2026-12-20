# 知乎-- · HTYF / Zhihu-- · HTYF

知乎-- 的红糖云服 React Native 小程序迁移目标。This is the React Native HTYF migration of Zhihu--.

## 预览、分享与使用 / Preview, Share and Use

**状态 / Status:** 本地修复包为 `0.4.14`，导航文字和按钮已移到原生模糊层上方。104 项测试、类型检查、lint、iOS/Android 编译及包校验通过。独立 iOS 26.5 模拟器已完成旧版空白复现与修复后可视对照，并验证搜索、个人页、发布菜单、首页及顶部标签切换。测试使用临时 App ID，业务源码逐文件与正式包一致；正式 App ID 保持不变。2026-11-04 本轮核对线上配置为 `0.4.13`，修复尚未发布，下方分享链接/二维码需上传修复包后才能预览新版；真机验收待完成。The local `0.4.14` fix keeps navigation controls above the native blur. All 104 tests, type checking, lint, both platform builds and package checks pass. Isolated iOS 26.5 comparison reproduced the old blank bars and verified visible controls plus search, profile, publish menu, home and tab navigation. The visual run uses a temporary test ID with byte-identical business source; the production identity is unchanged. This fix has not been published; upload it before using the share link or QR to preview it. The hosted configuration checked during this run was `0.4.13`, and physical-device acceptance remains pending.

[导航修复前 / Before](.htyf-migration/evidence/navigation/before-0.4.13.png) · [修复后 / After](.htyf-migration/evidence/navigation/after-0.4.14.png) · [验收记录 / Acceptance record](.htyf-migration/navigation-regression.json)

<!-- HTYF_SHARE_LINK_START -->
[打开分享页 / Open share page](https://mp.dagouzhi.com/share?data=%7B%22type%22%3A%22app%22%2C%22entry%22%3A%22.%2Fsrc%2Findex.tsx%22%2C%22version%22%3A%220.4.14%22%2C%22appid%22%3A%22htyfapp0f02b6c6be6d8e015c89bc1377cb3bb9%22%2C%22name%22%3A%22%E7%9F%A5%E4%B9%8E%22%2C%22iconPath%22%3A%22assets%2Fsource-app-icon.png%22%2C%22rotate%22%3A%22auto%22%2C%22appUrlConfig%22%3A%22https%3A%2F%2Fhongtangyun-1252095557.cos.accelerate.myqcloud.com%2Fassets%2FtestMiniApps%2Fappstore%2Fplugin%2Fzhihu%2Flatest%2Fapp.json%22%2C%22zipUrl%22%3A%22https%3A%2F%2Fhongtangyun-1252095557.cos.accelerate.myqcloud.com%2Fassets%2FtestMiniApps%2Fappstore%2Fplugin%2Fzhihu%2Flatest%2Fdist.dgz%22%2C%22projectname%22%3A%22%E7%9F%A5%E4%B9%8E%22%2C%22engines%22%3A%222.0.0%22%7D)
<!-- HTYF_SHARE_LINK_END -->

![红糖云服分享二维码 / HTYF share QR](docs/assets/htyf-share-qr.png)

此二维码与上方分享链接指向同一个分享页，并携带本项目的 `appid` 与资源地址；它不是资源包下载二维码。The QR and link open the same share page with this app's ID and resource URLs; this is not a package download QR.

### 本地预览 / Local preview

在 `HTYF/` 安装依赖并打包：Install dependencies and package from `HTYF/`:

```sh
npm ci
npm run htyf -- build --non-interactive --project . --platform ios --version 0.4.14
npm run verify:build
npm run docs:share
```

`npm ci` 使用本目录 `.npmrc` 中的 peer 兼容设置并安装平台可选依赖。打包生成 `dist/app.json`、`dist/dist.dgz`、`dist/qrcode.png`；文档命令将分享二维码复制到 `docs/assets/htyf-share-qr.png` 并同步链接。`npm ci` uses this directory's peer compatibility setting and installs optional platform dependencies. The build writes `dist/app.json`, `dist/dist.dgz`, and `dist/qrcode.png`; the docs command refreshes the durable QR and link.

在红糖云服 App 中试用：打开首页「推荐」或「关注」，进入回答、问题和文章详情；用「搜索」查找内容；登录后检查收藏、评论、关注和个人中心。Try the home **Recommended** or **Following** feed, open an answer/question/article, search, and after login check collections, comments, following, and the profile.

窄屏时可左右滑动顶部标签栏查看其他首页分区，右侧搜索按钮保持可用。On narrow screens, swipe the top tabs horizontally to reach other home sections; the search button stays available on the right.

### 分享与添加 / Share and add

1. 访问 [红糖云服官网](https://mp.dagouzhi.com)，使用官网的下载入口安装并打开红糖云服 App。Visit the [official HTYF site](https://mp.dagouzhi.com) and use its download entry to install and open the App.
2. 在 App 中打开扫码/添加小程序入口；若系统提示，请允许相机权限。Open the App's scan/add mini-app entry and allow camera access if requested.
3. 扫描本节二维码，等待项目添加并加载，然后按上方路径试用功能。Scan this QR, wait for the app to be added and loaded, and try the features above.
4. 将本节分享链接或二维码图片发给其他用户，他们可按相同步骤添加。Send the share link or QR image to another user so they can follow the same steps.

扫码前须将 `dist/app.json` 上传到 `appUrlConfig` 指定的地址，并将 `dist/dist.dgz` 上传到 `zipUrl` 指定的地址；本地打包不会自动发布。Before scanning, upload `dist/app.json` to `appUrlConfig` and `dist/dist.dgz` to `zipUrl`. Packaging does not publish either artifact.

当前目标配置 / Current target configuration:

- App ID: `htyfapp0f02b6c6be6d8e015c89bc1377cb3bb9`
- Version: `0.4.14`
- Configuration URL: `https://hongtangyun-1252095557.cos.accelerate.myqcloud.com/assets/testMiniApps/appstore/plugin/zhihu/latest/app.json`
- Package URL: `https://hongtangyun-1252095557.cos.accelerate.myqcloud.com/assets/testMiniApps/appstore/plugin/zhihu/latest/dist.dgz`

每次发布后重新运行打包和 `npm run docs:share`，并核对二维码、版本和远程资源。After every release, rebuild, run `npm run docs:share`, and verify the QR, version, and remote resources.

## 开发与验证 / Development and verification

模板基线 / Template baseline: [htyf-cli `8c6fc84` (2026-11-03)](https://github.com/htyf-mp-community/htyf-cli/commit/8c6fc84077470bee05af97d6cf04682a0977c210), CLI `0.7.14`, JS SDK `0.2.28`, RN SDK `0.0.3`, React `19.3.1`, React Native `0.88.1`, Expo `58`。需要 Node.js `>=22.13.0`。Requires Node.js `>=22.13.0`.

本轮更新现有迁移目标的模板依赖、构建配置与 RN 0.88 类型兼容，保留业务适配和应用身份。ESLint 保留 `9.39.5`，因为 React Native 官方配置仍只声明支持 ESLint 8/9；持久化继续使用独立 MMKV。模板修订及文件哈希见 `.htyf-migration/template-state.json`。This update refreshes the existing target's template dependencies, build configuration, and RN 0.88 type compatibility while retaining its application adaptations and identity. ESLint remains at `9.39.5` within the React Native config's declared 8/9 support, and persistence continues to use isolated MMKV. Template revision and file hashes are recorded in `.htyf-migration/template-state.json`.

模板的 Re.Pack 主包固定 `5.4.0`，两个构建插件保留兼容的 `5.4.0`；启用 package exports，并让现有 Babel Worklets 插件负责动画转换。补齐 RN SDK 需要且宿主支持的 keep-awake `2.0.0`。`npm run verify:build` 直接检查 ZIP 内的入口 bundle、配置及原生依赖，避免 CLI 编译失败后仍返回成功。The template pins Re.Pack to `5.4.0`, so both build plugins retain compatible `5.4.0` versions. Package exports are enabled, and the existing Babel Worklets plugin handles animation transforms. Host-supported keep-awake `2.0.0` supplies the RN SDK peer dependency. `npm run verify:build` inspects the entry bundle, configuration, and native dependencies inside the ZIP to catch compilation failures even when the CLI exits successfully.

取得实际宿主版本的 `shared-output.json` 后，可附加核对其全部原生依赖；若宿主与资源包有版本差异，命令会逐项报错。应使用与设备上宿主二进制对应的清单，而非正在修改的宿主源码。With the shared manifest for the actual installed host, the same command also checks every native dependency and lists any version mismatch. Use the manifest for the installed host binary, not an in-progress host source tree.

```sh
HTYF_HOST_SHARED_OUTPUT=/absolute/path/to/host/shared-output.json npm run verify:build
```

新版资源需要提供相应原生依赖版本的 HTYF 宿主。2026-11-04 已在匹配依赖的独立 iOS 26.5 宿主中完成导航专项对照；真机、Android UI 与登录后的功能仍待验收。本轮未更新 `ios/`、`android/` 原生工程或发布线上资源。The rebuilt package requires an HTYF host with matching native dependency versions. Navigation comparison passed in an isolated matching iOS 26.5 host on 2026-11-04; physical-device, Android UI and authenticated flows remain pending. Native projects and hosted resources are unchanged.

```sh
npm ci
npx tsc --noEmit
npm test -- --runInBand
npm run lint
npm run htyf -- build --non-interactive --project . --platform ios --version 0.4.14
npm run verify:build
```

源项目是仓库根目录的 Expo 应用；本目录保留业务页面、API、状态和持久化逻辑，并使用 React Navigation、独立 MMKV 命名空间及 HTYF 宿主布局适配。The source is the Expo app at the repository root. This target retains its screens, APIs, state, and persistence using React Navigation, an app-specific MMKV namespace, and HTYF host layout adaptation.

迁移清单见 `docs/htyf-migration-checklist.md` 与 `.htyf-migration/source-inventory.md`，待补能力见 `docs/htyf-migration-gaps.md`。See `docs/htyf-migration-checklist.md` and `.htyf-migration/source-inventory.md` for the migration inventory, and `docs/htyf-migration-gaps.md` for remaining capability gaps.
