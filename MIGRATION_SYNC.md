# Zhihu-- 红糖云服迁移与增量同步手册

本文记录主项目（仓库根目录）到 `htyf/src` 的迁移规则。以后主项目有更新时，按本文同步，不要直接整目录覆盖。

## 1. 当前边界

已迁移：业务页面、状态管理、API、MMKV 持久化、React Navigation 路由、剪贴板链接提示、主题、自动旋转、HTYF 胶囊按钮避让、树内弹层和主要 UI 适配。

HTYF 保留应用内新版本提示：从小程序公开配置读取版本，提供“稍后”“忽略此版本”和宿主重载入口。独立 App 的 APK 下载与安装不适用于小程序；主项目更新版本提示交互时需同步检查目标提示，APK 安装逻辑无需迁入。

红糖云服不支持 `@sentry/react-native`，HTYF 版本不接入 Sentry；主项目更新错误上报逻辑时无需同步。

明确保留的两个例外：

1. 系统浏览器到小程序的外部深链分发尚未验收。目标已接收 SDK 启动 `path` 与 React Native `Linking` 冷/热启动 URL；不要自行添加 Android intent-filter 或 iOS URL Types，直到宿主确认协议和分发方式。
2. iOS 原生依赖尚未完成集成。不要把“JS 已引用”误认为 Pods 已可编译；后续需在具备 iOS 原生环境时单独执行 Pod 安装、权限和真机验证。

用户确认的业务例外：推荐页继续置顶问题 `642479445`。源应用没有固定推荐项，后续同步推荐流时仍保留这一目标专属行为，并维持去重与接口失败降级。

## 2. 目录映射

- `app/**` → `htyf/src/app/**`：页面实现。Expo Router 文件名保留，实际注册集中在 `htyf/src/navigation/AppNavigator.tsx`。
- `components/**` → `htyf/src/components/**`
- `api/**` → `htyf/src/api/**`
- `store/**` → `htyf/src/store/**`
- `storage/**` → `htyf/src/storage/**`
- `hooks/**` → `htyf/src/hooks/**`
- `utils/**` → `htyf/src/utils/**`
- `constants/**` → `htyf/src/constants/**`
- `types/**` → `htyf/src/types/**`
- 根目录 `global.css`、`tailwind.config.js` → `htyf/` 对应文件

HTYF 专属文件不要被主项目覆盖：

- `htyf/src/navigation/**`
- `htyf/src/platform/**`
- `htyf/src/index.tsx`
- `htyf/webpack.config.mjs`
- `htyf/app.json`

## 3. 依赖替换规则

红糖云服不支持的 native 组件必须通过平台适配层替换：

- `expo-blur` → `@react-native-community/blur`，统一从 `@/platform/blur` 引用。
- `@react-native-cookies/cookies` → `react-native-nitro-cookies`；当前 `api/client.ts`、登录页和个人页直接引用目标依赖。
- `expo-secure-store` → 应用专属 MMKV（`zhihu-minus-minus-htyf-v1`），统一从 `@/platform/secureStorage` 或 `@/storage/appStorage` 引用。
- `expo-status-bar` → React Native `StatusBar`。
- `expo-haptics` → `react-native-nitro-haptics`，统一从 `@/platform/haptics` 引用。
- `expo-sqlite` → `react-native-nitro-sqlite`，统一从 `@/platform/sqlite` 引用。
- `expo-sharing` → `react-native-share`，统一从 `@/platform/sharing` 引用。
- `expo-media-library` → `@react-native-camera-roll/camera-roll`；当前 `utils/saveImage.ts` 直接引用目标依赖，并在权限拒绝或保存失败时尝试系统分享。
- 剪贴板使用 `@react-native-clipboard/clipboard`。
- 页面跳转不使用 `expo-router`，统一使用 `@/navigation/router` 提供的兼容 API。
- 禁止使用 React Native `Modal` / `FullWindowOverlay`；统一使用根节点 `InTreeOverlayProvider` 和 `InTreeModal`。
- `@react-native-async-storage/async-storage` 不作为应用依赖或持久化后端；`@htyf-mp/js-sdk` 的 peer 声明不代表业务使用。

同步后必须执行：

```sh
rg -n "expo-router|expo-blur|@react-native-cookies/cookies|expo-secure-store|expo-status-bar|expo-haptics|expo-sqlite|expo-sharing|expo-media-library" htyf/src
```

命中项只能出现在注释或适配层说明中；业务代码不得直接引用。

## 4. 路由同步

新增或改名页面时，必须同时完成三处：

1. 将页面复制到 `htyf/src/app`，把 `expo-router` import 改为 `@/navigation/router`。
2. 在 `htyf/src/navigation/AppNavigator.tsx` import 并注册 screen；补齐标题、自定义 header 和 presentation。
3. 在 `htyf/src/navigation/router.tsx` 增加 URL pattern，并在 `htyf/__tests__/App.test.tsx` 增加解析用例。

兼容别名直接映射到正式页面：`/questions/:id` → `Question`、`/people/:id` → `User`、`/p/:id` → `Article`。不要注册只用于 Expo Router 的 Redirect 页面。

## 5. UI 与胶囊按钮规则

`getMenuButtonBoundingClientRect` 只用于避开宿主右上角胶囊所在的小块区域，不代表整条顶部安全区。

- 通用安全区使用 `useHostSafeAreaInsets()`。
- 应用运行在宿主 Bottom Sheet 内；即使原生安全区与胶囊数据均为空，`useHostSafeAreaInsets()` 也必须保留至少 12dp 的顶部、底部留白。该规则集中在 `platform/hostSpacing.ts`，页面不得各自复制 fallback。
- 右侧按钮向 `useMenuButtonAvoidance()` 传入头部控件在窗口逻辑点中的竖直范围、宽度及原始右边距，再以返回的 `right` 计算右侧避让；横纵都不相交时保持源布局。
- 自定义详情头使用 `useDetailHeaderLayout()`；高度取原 header 高度与胶囊高度的较大值。
- 禁止把 `menuButton.bottom` 直接设置为页面整体 `paddingTop`，否则所有页面会出现一整块空白。
- 新页面检查浅色/深色、长标题、小屏、横屏、列表首尾和弹窗层级。
- SDK 胶囊坐标按 RN 窗口逻辑点读取；`normalizeMenuButtonRect` 拒绝无效数据，不根据屏幕倍率猜测单位；无效数据回退安全区。
- 仅与胶囊横向和纵向都相交的头部控件缩减右边界，胶囊下方内容恢复全宽；详情页共用头部仍需真机确认具体控件宽度与位置。

## 6. 根能力同步

主项目 `_layout.tsx` 有改动时，对照 `htyf/src/index.tsx` 逐项核对：

- QueryClient、SafeArea、HostInsets、RootSibling providers
- React Navigation 主题与 NativeWind 主题同步
- ClipboardLinkModal（前台剪贴板提示）；`src/index.tsx` 另处理 SDK 启动路径及 React Native 冷/热启动链接
- VerificationModal、CollectionSelectorModal、CollectionToastOverlay
- GradientMaskOverlay
- UpdateChecker（读取小程序配置、忽略版本、宿主重载；不同于独立 App 的 APK 安装）
- InTreeOverlayProvider（所有对话框、菜单、图片预览和验证页均在根 React 树内）
- 自动旋转

版本需同时更新：`htyf/package.json`、`htyf/app.json`。Webpack 会优先读取 `APP_VERSION` 环境变量，否则读取 `htyf/app.json`。

## 7. 增量同步流程

1. 记录主项目同步起点 commit：`git rev-parse HEAD`。
2. 查看起点后的主项目差异，按第 2 节目录逐文件迁移；不要覆盖 HTYF 专属文件。
3. 对每个新增 import 做依赖审计，先查红糖云服支持清单，再按第 3 节替换。
4. 对页面增删改执行第 4 节路由三联更新。
5. 对 header、safe area、绝对定位和弹窗执行第 5 节 UI 检查。
6. 对 `_layout.tsx`、`app.json`、依赖和版本变化执行第 6 节根能力检查。
7. 在本文件末尾追加同步记录：日期、主项目 commit 范围、迁移者、特殊处理和未完成项。
8. 完成下方验证后再交付。

## 8. 验证门槛

在 `htyf` 目录执行：

```sh
npx tsc --noEmit
npm test -- --runInBand
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output /tmp/zhihu-minus-minus-android.bundle --assets-dest /tmp/zhihu-minus-minus-assets
```

另外执行静态核对：

```sh
rg -n "from ['\"]expo-router['\"]" src
rg -n "QuestionsRedirect|PeopleRedirect|PinRedirect" src/navigation
rg -n "@react-native-async-storage|@sentry/react-native|FullWindowOverlay" src package.json
rg -n "\bModal\b" src
```

交付标准：TypeScript、测试、Android bundle 全部通过；所有新增页面均已注册；不支持依赖无业务直引；胶囊只局部避让。iOS Pods 和外部深链按第 1 节保持例外并明确记录。

## 9. 同步记录

- 2026-08-25：完成首次整体迁移收尾。补齐 React Navigation 路由别名、根能力、主题同步、剪贴板提示、自动旋转、iOS 权限说明、品牌信息和测试工具链；按平台约束移除 HTYF 应用内更新逻辑与 Sentry。保留外部深链与 iOS Pods 两项例外。
- 2026-08-30：按 HTYF 迁移规则复核全量映射。认证和 Zustand 持久化统一到独立 MMKV 命名空间；移除 AsyncStorage 直接依赖；React Native 原生窗口 Modal 全部替换为根 React 树内 Overlay Host；新增胶囊逻辑点/物理像素归一化、局部避让、路由、MMKV 和依赖约束测试；继续保留外部深链与 iOS 原生集成两项已记录缺口。
- 2026-08-30：同步主项目 `9453272..cb5f3a3` 的 0.4.2 功能增量。迁移富文本公共查询策略、推荐流完整回答缓存复用、长按预览标准 query key、回答 Pager 相邻预取、未聚焦富文本延迟挂载、折叠内容摘要优化和滚动中图片长按取消；HTYF 使用 `platform/idle` 为宿主缺少 `requestIdleCallback` 时提供 JS 降级。保留树内 Overlay、React Navigation、MMKV、胶囊布局和固定推荐条目，不同步 Expo 开发工具与 fixture 原始样本。
- 2026-10-30：对齐本机官方 HTYF app 模板（2026-10-23）的共享依赖版本，React Native 升至 0.86.3、Re.Pack 升至 5.4.0、HTYF CLI 升至 0.7.9、JS SDK 升至 0.2.26；应用专属依赖保留。模板 `react-native-nitro-http-server@1.10.0` 的 peer 元数据仍要求 Nitro Modules `^0.35.0`，而模板固定 `0.37.1`，故目标 `.npmrc` 使用 `legacy-peer-deps` 并启用可选平台包；`cross-env` 显式加入开发依赖。干净 `npm ci`、TypeScript、测试、HTYF iOS 打包和 Android bundle 通过。`docs/assets/htyf-share-qr.png` 与 README 分享链接匹配；本地已升至 0.4.4，线上仍是 0.4.3，待上传和 App 扫码验收。
- 2026-10-30 兼容性修正：官方模板的 ESLint 10 与 `@react-native/eslint-config@0.86.2` 的 peer 范围（ESLint 8/9）不符，TypeScript 7 与其 `@typescript-eslint` 解析器的 `<6.1` 范围不符。目标固定 ESLint 9.39.5、TypeScript 6.0.3 并改用官方 React Native flat lint 配置；清理迁移代码里的未使用变量和 Hook 依赖错误。`npm run lint` 通过，仍报告 464 条既有样式/约定警告（0 error）。
- 2026-10-30：接入 JS SDK 的宿主启动 `path`，仅对源 URL 解析器认可的知乎详情路径执行导航就绪后的跳转；新增 10 个有效/无效路径用例。系统浏览器到小程序的外部 Intent 分发仍需宿主协议与真机验收。
- 2026-10-30：真机截图显示 `UnsupportedNativeModulesError`，宿主提供 `react-native-pager-view@9.0.6` 与 `react-native-nitro-sqlite@10.1.0`，旧小程序包分别使用 8.0.4 与 9.7.0。将目标依赖精确锁定到宿主版本，并将应用版本统一到 0.4.5。Nitro SQLite 10 的源码类型需要 ES2022 `ErrorOptions`，目标 TypeScript 配置已补充 `lib: ["es2022"]`。干净 `npm ci`、TypeScript、14 suites / 61 tests、lint、HTYF iOS 打包和 Android bundle 通过；本地 iOS 资源包及其内外清单均核对为上述版本。远程配置与包仍是 0.4.3，待上传及真机复测。
- 2026-10-30：对照源 `utils/saveImage.ts` 补回目标图片保存的系统分享降级：请求相册写入权限，拒绝或 CameraRoll 失败时尝试分享页，完成后清理临时下载文件。新增 3 个行为测试；宿主原生权限处理器、Android 声明和真机完成行为仍按缺口文档验收。
- 2026-10-30：继续工作时发现本地 `app.json` 与既有 `dist` 已升至 0.4.7，而包版本仍为 0.4.5；将 `package.json` 和锁文件对齐到当前配置的 0.4.7，重建 iOS 包并刷新 README 分享二维码。TypeScript、15 suites / 64 tests、lint、iOS 打包及 Android bundle 通过。线上配置及资源包也已成为 0.4.7，但远程包 SHA-256 与本地新包不同，且远程 bundle 缺少本轮图片保存降级标记；本轮改动仍待发布和真机扫码验证。
- 2026-10-30：对照源 `app/+not-found.tsx` 修复 HTYF 对未知路由静默回首页的问题，新增源式“页面不存在”页及返回首页入口；`/video/:id` 等未实现路径现在进入错误页。新增路由用例，完整测试增至 15 suites / 67 tests，TypeScript、lint 与 iOS 打包通过。为区分线上既有 0.4.7，本地配置与资源包升至 0.4.8；线上配置和包复核仍为 0.4.7，待发布和真机验收。
- 2026-10-30：继续缩小外部深链缺口。SDK 仍处理宿主启动 `path`；新增 React Native `Linking.getInitialURL()` 与热启动 `url` 事件接收，使用源知乎 URL 解析器过滤和导航，并抑制热启动后的重复剪贴板提示。新增 7 个 URL 接收测试，完整测试增至 15 suites / 74 tests；本地 0.4.8 iOS 包与 Android bundle 已重建。系统 URL 是否真正转发到小程序仍需宿主协议与真机证明。
- 2026-10-30：前台剪贴板检查时机与源 `AppState` 行为对齐；仅在收到 `active` 事件时读取，后台时清除外部链接去重状态。修复树内弹层内容刷新时被移到覆盖层末尾的问题，避免较早打开的收藏弹层盖住后来打开的安全验证弹层；新增顺序和关闭清理回归测试。完整测试 16 suites / 76 tests，TypeScript 与修改文件的 ESLint 检查通过。
- 2026-10-30：源 `app.json` 使用自动方向，目标 `htyf.rotate` 原为 `portrait`；按 HTYF 配置支持的值改为 `auto`，iOS 资源包和 README 分享二维码已重建。包内配置为 `auto`，是否由宿主正确执行仍需真机旋转验收。
- 2026-10-30：补齐树内弹层的 Android 返回键顺序。React Native 会按注册逆序调用监听器，旧弹层刷新后曾重新注册并抢先处理返回键；现在仅当前覆盖栈顶层消费事件，顶部关闭后由下一层接管。新增回归用例，完整测试 16 suites / 77 tests；本地 0.4.8 iOS 包和 Android bundle 已更新。用户选择暂不发布，线上仍维持旧版。
- 2026-10-30：用户确认推荐页固定置顶问题 `642479445` 为明确保留的目标专属例外。路由审计发现源应用已注册 `/modal`，目标有页面实现却未接入路由；现已补充路径解析、页面注册、源式“提示”标题和模态展示。源应用页面路径逐项与目标路由表比对，均已覆盖；完整测试 16 suites / 78 tests，TypeScript、修改文件 lint、iOS 打包和 Android bundle 均通过。用户选择暂不发布，线上资源未更新。
- 2026-10-30：逐项核对源目标详情页面，恢复回答详情标题最多两行、问题详情滚动标题自然换行，并将收起回答后的回滚偏移对齐 HTYF 胶囊避让后的标题栏。将旧的“标题必须单行”断言改为源目标显示行为对照；完整测试 16 suites / 77 tests，TypeScript、修改文件 lint、iOS 打包和 Android bundle 均通过。本地 0.4.8 包已重建，仍遵照用户决定暂不发布。
- 2026-10-30：源目标差异复核发现用户动态流的长内容分支接反：目标展开状态仅显示摘要，收起状态却挂载完整富文本；现按源恢复展开完整内容、收起五行摘要。胶囊避让改为按头部右侧控件的横纵相交矩形计算，不相交时不压缩头部；详情页共用头部与窄屏首页 Tab 仍待设备视觉验收。完整测试 16 suites / 78 tests，TypeScript、修改文件 lint、iOS 打包和 Android bundle 均通过；本地 0.4.8 包已重建，线上资源按用户决定保持不变。
- 2026-10-30：首页头部五个 Tab、搜索按钮和留白在原尺寸下共需约 346pt；宿主胶囊占用右侧后固定一排可能裁掉 Tab。目标改为仅在可用宽度不足时横向滚动 Tab，保留独立搜索按钮，并在页面切换与方向变化后将选中 Tab 滚入视野。TypeScript、17 suites / 80 tests、修改文件 lint、iOS 打包和 Android bundle 均通过；本地 0.4.8 包已重建，真机视觉待验收，线上按用户决定未发布。
- 2026-10-30：审计源应用 40 个页面文件对应的 39 个唯一 URL 和目标路由注册，发现 `(tabs)` 下个人中心与发布页虽有组件，但 `/profile`、`/publish` 未注册。已补齐这两个直达路径及应用内带 `/(tabs)` 的别名，静态路径在正则匹配前转义；`/(tabs)/search` 仍进入未找到页。TypeScript、17 suites / 85 tests、修改文件 lint、iOS 打包和 Android bundle 均通过；包内 app.json、manifest 与本地配置核对通过，二维码独立解码与 README 链接一致。本地 0.4.8 包 SHA-256 `992c64ee99ae8813f329a6323f460579f0af901ab0bf7bdfb77702b36ebad30f`，设备验收待完成，按用户决定暂不发布。
- 2026-10-30：继续核对源根导航呈现方式，修正四个发布编辑页原被当作普通 card 推入的问题，改用目标导航库支持的 modal 呈现；回答和问题详情配置 fade，游客详情配置 slide_from_right。两组页面内容与源文件的差异仅为平台替换、安全区及颜色处理。TypeScript、17 suites / 85 tests、修改文件 lint、iOS 打包和 Android bundle 均通过；当前本地 0.4.8 包 SHA-256 `ddceb41684acbee4bdccc4868c140e0a4a368fb9b086811a9979f9c68cde74c3`，包内 app.json、manifest 与本地一致。全屏模态和过渡效果需宿主设备对照；仍按用户决定暂不发布。
- 2026-10-30：继续对照目标差异，修正登录页“取消”按钮被正文色覆盖的问题，恢复源应用蓝色。静态审计 128 个一对一 TypeScript 映射：47 个仅末尾空白不同，81 个有实质代码差异，文件均存在；页面中 27 种直接写出的 `router` 路径表达式源目标一致，动态参数仍待运行时验收。富文本实现已对照源 `features/rich-content`：主组件仅见平台导入与弹层适配，DOM 脚本仅见空白和等价条件排版差异。TypeScript、17 suites / 85 tests、登录页 lint、iOS 打包和 Android bundle 通过；当前本地 0.4.8 包 SHA-256 `00f0f80789a46b119cdba93a60b6e7e16415fa65e005a364bebce3d64b81ea28`，包内 app.json、manifest 与本地一致，二维码独立解码与 README 链接相同。仍按用户决定暂不发布。
- 2026-10-30：核对全局 `Themed.Text` 时发现目标把源 `lineHeight = currentLineHeight * lineHeightScale / 1.5` 改成了额外乘字体缩放的计算。源目标默认 `fontSizeScale=1`、`lineHeightScale=1.5`，普通 22pt 文字应为 33pt 行高，旧目标会得到 49.5pt；已恢复源公式并把渲染测试设为真实默认值。TypeScript、17 suites / 85 tests、修改文件 lint、iOS 打包和 Android bundle 均通过。本地 0.4.8 包 SHA-256 `d4939772c3d6b89c2d3ae3d3d8a201daa3aac6a4ca9708c08a7a5ca75b363393`，包内 app.json、manifest 与本地一致；设备全局排版仍待视觉对照，按用户决定暂不发布。
- 2026-10-30：核对问题详情关注操作和 API 客户端：关注按钮、mutation 请求、乐观更新与源代码保持一致；API 请求头、签名、Cookie 回退和错误拦截静态逻辑一致，目标 Nitro Cookies API 的 `get`、`set`、`clearAll` 参数与旧模块兼容，原生行为仍待设备验收。尝试启动本机已安装红糖云服的 HTYF 调试模拟器，但宿主调试构建未内置 JS bundle，显示 `No script URL provided`；8081 端口当时由其他 Vite 服务占用。模拟器已恢复 Shutdown，未取得小程序运行证据。线上仍按用户决定未发布。
- 2026-10-30：继续本地模拟器探查，不占用现有 8081 服务：在 8082 启动宿主 Re.Pack 开发服务，将本地 0.4.8 资源复制到临时 HTTP 服务，通过 `htyf://mp` 深链交给模拟器宿主。临时服务记录 `app.json` 和 `dist.dgz` 均被成功下载；宿主日志显示小程序运行时发起 API 请求，说明至少进入 JS 启动阶段。宿主第三方确认弹窗仍遮挡页面，已按电脑操作规则向用户请求接受确认；未在确认前点击“继续”。测试后停止两个临时服务、删除模拟器临时 JS 地址并关闭模拟器；线上资源未改动。
- 2026-10-30：复核平台模糊、状态栏和图标适配：源代码的模糊调用均显式传入浅/深 tint，状态栏详情页与根入口均显式按主题设置；目标图标所用 42 个字面量名称在 Ionicons 字形表中均有效。本机已安装的宿主模拟器含与目标依赖 SHA-256 相同的 `Ionicons.ttf`。静态证据不能替代被宿主确认弹窗遮挡的实际视觉验收；未改代码或线上资源。
- 2026-10-30：审计登录凭据存储时发现目标 `user_cookies` 经 `platform/secureStorage.ts` 写入未配置加密密钥的 MMKV，所用依赖说明默认文件为明文；源为 `expo-secure-store`。已将安全存储等价性、宿主密钥管理及旧数据迁移列为明确缺口；尚未引入未经宿主验证的原生依赖，线上资源不变。
- 2026-10-30：对照 Expo `StatusBar` 的 `auto` 语义，修正目标适配层原把 `auto` 映射到 RN `default` 的差异；现在按应用主题选择浅色或深色状态栏图标，并支持 `inverted` 映射。TypeScript、修改文件 lint、17 suites / 85 tests、iOS 小程序打包和 Android bundle 通过；包内 app.json、manifest 与本地一致，Pager View 9.0.6、Nitro SQLite 10.1.0。当前本地 0.4.8 包 SHA-256 `87cda0201858e8da7602a30f08621cc136c85d97cc2533d167737ab1f981c22e`，仍按用户决定暂不发布。
- 2026-10-30：补回启动后版本检查的用户可见行为。目标读取 HTYF 公开配置，校验 App ID 与更高版本后显示“稍后”“忽略此版本”“重新加载”；忽略状态保存在应用专属 MMKV，重载调用 SDK `restartApp()`，失败时提示退出重开。SDK 不可用时尝试直接读取配置；独立 App 的 APK 安装和 GitHub 更新说明不适用于小程序。TypeScript、修改文件 lint、19 suites / 89 tests、iOS 打包和 Android bundle 通过；本地包 SHA-256 `b143c9c8f83a9b07d82d5db291ca5a962ed22c71deeeb96b3ad0622154ff9b4c`。宿主实际重载与更新提示视觉待验收，用户选择暂不发布。
- 2026-10-30：再次核对 23 个 API 文件和四个本地数据仓库：知乎 API 与 ZSE 签名模块仅末尾空白不同，请求客户端只替换 Cookie/存储引用；仓库逻辑除 SQLite 导入外一致。目标 Nitro SQLite 10 的事务回调与异步查询返回结构符合当前适配层调用方式。此为源码与依赖契约的静态对照，宿主数据库、Cookie 和 MMKV 真机行为仍未验收；资源包未改动。
- 2026-10-30：核对宿主 `miniAppIcon` 实现，确认已安装小程序支持 `iconPath` 指向包内资源。目标 `app.json` 新增 `assets/source-app-icon.png`，Webpack 构建自动复制源图到资源包；本地 ZIP 内配置、PNG 和源 `assets/images/icon.png` 的路径/哈希核对通过。README 分享链接与二维码重新生成并独立解码一致，TypeScript 与 iOS 打包通过。本地 0.4.8 包 SHA-256 `cf17432969a365576cecb7b591932491f256c04d55d6bd19d695762475f3b9f9`，宿主入口、分享页和启动资源仍待视觉验收；线上按用户决定未发布。
- 2026-10-30：复核安全存储接口：目标 `platform/secureStorage.ts` 承载 Cookie、设置、搜索及阅读进度，当前均落在无加密密钥的 MMKV；源对应键使用 Expo SecureStore。宿主工程和 HTYF JS SDK 未提供已确认可供小程序调用的 Keychain/Keystore 接口，宿主其他 MMKV 的固定字面量密钥不能代替安全密钥管理。已把范围和所需宿主能力写入缺口文档，未用未经验证的加密方式改动凭据存储；本地包及线上资源未因此变动。
- 2026-10-30：对照源与目标的 `utils`、`store`、`storage`：七个纯工具、三个纯 store 与两个数据模块仅末尾空白不同；Query 只少未用类型导入，Clipboard 换宿主原生接口；三个 SecureStore store 只换持久化适配层，AuthStore 从源普通文件转为目标 MMKV；两个数据库模块只换 SQLite 导入。状态/查询业务逻辑未见新增差异，平台持久化及剪贴板行为仍需设备验证。已更新源文件清单；本地包未变动。
- 2026-10-30：核对五个 hooks 和富文本查询策略：四个 hooks 与源仅空白差异，收藏 hook 只替换路由导入；`queryPolicy.ts` 仅空白差异，功能入口只把组件导出指向目标搬迁位置。目标四项查询策略测试通过，源模块边界测试通过；源查询策略测试因根项目缺少已安装的 TypeScript 依赖无法启动，已用逐项等价的目标断言及源码对照核验。源 fixture 分析脚本属于开发工具，目标渲染仍需设备验收。仅更新迁移清单，本地包和线上资源未改动。
- 2026-10-30：继续审计组件及页面差异：普通组件除平台适配和 NativeWind 注册外未见新的业务差异；小差异页面及个人中心、登录、文章、游客预览、回答详情、外观设置对照后，额外差异主要是宿主胶囊/安全区头部排版和 Hook 依赖修正。目标查询策略 Jest 1 suite / 4 tests 通过；源模块边界测试通过。设备交互与视觉仍待验证，本地包 SHA-256 仍为 `cf17432969a365576cecb7b591932491f256c04d55d6bd19d695762475f3b9f9`，线上继续保持未发布。
- 2026-10-30：复核首页推荐流时发现固定问题 `642479445` 的副本在本地过滤折叠之后才移除，可能留下仅含副本的空折叠行或不准确计数。现在在过滤前移除该问题的普通推荐流副本，再将固定卡片置顶；接口失败时仍使用原推荐流。新增覆盖折叠边界的回归测试，TypeScript、19 suites / 90 tests、修改文件 lint、iOS 小程序包和 Android bundle 通过。包内 app.json、manifest、图标与本地/源资源一致，Pager View 9.0.6、Nitro SQLite 10.1.0；本地 0.4.8 包 SHA-256 `ce3888d70125ffeeeabf1c90ca363c29de67e9fd5bf1bcbbd7787f597188973d`。线上按用户决定未发布，设备效果待验收。
- 2026-10-30：全量比对本地 `dist/manifest.json` 的原生依赖与当前 HTYF CLI 共享清单，发现 Expo 57 补丁包、Nitro Buffer 和 Nitro Cookies 仍旧于宿主。已精确更新 `expo@57.0.26`、`expo-asset@57.0.18`、`expo-constants@57.0.20`、`expo-crypto@57.0.3`、`expo-file-system@57.0.7`、`expo-linear-gradient@57.0.2`、`expo-modules-core@57.0.20`、`react-native-nitro-buffer@0.3.0`、`react-native-nitro-cookies@1.2.1`，并更新锁文件。干净离线 `npm ci`、TypeScript、19 suites / 90 tests、全量 lint（0 error，467 warnings）、iOS 小程序包及 Android bundle 均通过。新包 49 个标记为原生的依赖与 CLI 共享清单逐项一致；包内 app.json/manifest、源图标与本地文件核对一致。本地 0.4.8 包 SHA-256 `e0c1942fcdcf5a45c0236c22d5e49fd93058c3d2575d37bc4c62d0714f28225d`；线上按用户决定未发布，宿主设备行为待验收。
- 2026-10-30：再次核对本地 0.4.8 包的 179 项清单，当前 CLI 共享清单覆盖其中 49 个原生模块，版本均一致；非原生包不在这份清单的核对范围。核对本机宿主深链实现：Android/iOS 已接收 `htyf://mp` 与 `mp.dagouzhi.com/share`，但未注册知乎域名，AppStore 仅解析小程序分享链接，因此外部知乎 URL 仍需宿主提供接收、选择小程序和转发协议。修正文档中过时的“不迁移版本检查”记录；当前小程序已保留版本提示和忽略操作，APK 安装仍不适用。用户确认推荐页固定问题 `642479445` 作为目标专属例外保留。本轮只更新迁移记录，本地包与线上资源均未改动。
- 2026-10-30：重新计算源清单 223 个文件的 SHA-256，全部匹配。解析 128 个同路径映射 TypeScript 文件的中文字符串和 JSX 文本，源共 673 次出现，目标缺少的 13 个不同文案均属于独立 App 版本安装流程或非界面错误日志；未发现其他静态中文文案缺失。已将检查范围和限制写入源映射清单；运行时视觉、动态文案及交互仍待设备对照。本轮未改业务代码、包或线上资源。
- 2026-10-30：按 AST 比较同路径映射文件中的 `router` 与 `navigation` 调用：源 124 处，目标全部保留；目标另外 3 处是富文本实现搬迁后与源同一实现的调用。源与目标均无 `/video/[id]` 页面，视频卡片点击会落入未找到页面，目标已有路由测试。静态调用一致不代表宿主返回和动画已验收；本轮只更新迁移证据，资源包及线上版本未改动。
- 2026-10-30：直接读取本机宿主运行时代码的 `shared-output.json` 与 `validateNativeModules`，而非仅以 CLI 模板推断：宿主与目标 CLI 两份共享清单的 SHA-256 完全相同；本地 0.4.8 资源包的 49 个原生依赖全部在宿主清单中且版本精确一致，包内 `manifest.json` 与外部文件逐字节一致。当前宿主源码按此清单校验时不会产生截图中的 `UnsupportedNativeModulesError`；已安装宿主版本及实际启动仍待设备验收。本轮只更新证据，不改业务代码或线上资源。
- 2026-10-30：用户授权本机模拟器继续使用提示，线上发布仍暂缓。以本地 8082 宿主调试服务和 8083 临时资源地址加载 0.4.8，宿主下载配置及资源成功并显示小程序首页；同时发现目标专属置顶问题对游客返回知乎 40353（需登录），API 拦截器把含 Cookie 请求头的 Axios 错误对象写入 console.error，触发开发红屏。现对预期的游客 403 静默交给页面降级，不再打印完整请求配置或 Cookie，登录页也移除原始 Cookie 日志；置顶问题在该错误下不重试。为避开宿主同版本缓存，本地包升至 0.4.9，未发布线上。新包经临时地址下载（配置与资源均 HTTP 200）并重启宿主后显示推荐页、顶部标签、搜索和底部导航，无 UnsupportedNativeModulesError 或访客 403 红屏；当前游客接口受限，页面显示“暂无内容”。电脑操作接口无法绑定 Simulator 窗口（cgWindowNotFound），本轮通过 simctl 截图验证启动，尚未完成页面点击或真机验收。TypeScript、19 suites / 90 tests、全量 lint（0 error，467 warnings）、iOS 打包与 Android bundle 均通过；版本提示测试的更高版本样例改为 0.4.10。0.4.9 包内外 app.json/manifest 一致，179 项清单中 49 个原生依赖与 CLI/宿主共享清单逐项一致，Pager View 9.0.6、Nitro SQLite 10.1.0；包 SHA-256 32a7f1d7d4fde1f6bed29bb5bf51630332c2b9a26c156cef4eaca7393fe88edb。README 分享链接和二维码已同步到 0.4.9，但指向的线上资源仍是旧版；用户决定暂不发布。
- 2026-10-30：继续核对源与 HTYF 目标的持久化边界。`react-native-nitro-sqlite` 默认使用宿主 App 的数据库目录，目标原先沿用源独立 App 的通用 `local-data.db` 文件名，可能与宿主或其他小程序同名。目标现在将推荐缓存和曝光去重数据库命名为 `${APP_STORAGE_ID}-local-data.db`（当前为 `zhihu-minus-minus-htyf-v1-local-data.db`），并以隔离用例验证打开、迁移确实使用该文件；旧通用文件不删除、不自动导入，以免误吸收其他小程序数据，旧推荐缓存与曝光记录会随使用重建。登录、设置等 MMKV 数据不受此文件名调整影响。为区分宿主缓存，本地版本升至 0.4.10，线上依用户决定保持未发布。TypeScript、20 suites / 91 tests、全量 lint（0 error，467 warnings）、iOS 包和 Android bundle 通过；包内外配置/清单一致，49 个原生依赖与宿主共享清单一致，包 SHA-256 `43c189b4f46053e4c8fd527efa65c30fe2b67853ad89332df322d797442ff19f`。分享二维码由 macOS Vision 独立解码，所得 URL 与 README 链接一致，配置与构建 app.json 一致。0.4.10 尚未在模拟器或真机验证数据库读写；上一版 0.4.9 的启动结果不替代此项验收。
- 2026-10-30：尝试在本机调试模拟器对 0.4.10 的 SQLite 文件隔离做设备验收。8082 宿主调试服务与 8083 临时资源服务均可达，模拟器状态 Booted；但 `simctl openurl` 两次以 POSIX 错误 60 超时，直接启动宿主 App 也未返回，屏幕停留系统桌面，宿主没有请求临时资源。宿主数据目录未生成通用或专属数据库文件，本轮未取得原生 SQLite 读写证据。已中断挂起的启动、停止两项临时服务、移除模拟器的临时 JS 地址并恢复 Shutdown，线上配置和包未改动。

- 2026-11-04：按用户要求同步 GitHub 官方 `htyf-cli` 最新 `main@8c6fc84077470bee05af97d6cf04682a0977c210`（提交日期 2026-11-03；交付前复核 HEAD 未变化）。模板类型继续为 app，未重新初始化。CLI 升至 0.7.14、JS SDK 0.2.28、RN SDK 0.0.3、React 19.3.1、React Native 0.88.1、Expo 58；39 项直接依赖新增或变更，npm/yarn 锁文件一致，Node 最低要求 22.13.0。保留 MMKV、React Navigation、NativeWind、树内弹层、数据库名、应用 ID、0.4.10 版本及发布地址。
- 2026-11-04 构建兼容：模板 Re.Pack 5.4.0 与其两个 5.4.2 插件的 peer 要求不符，实际编译缺少 parser 导出；保留与宿主一致的 Re.Pack 5.4.0 和兼容的两个 5.4.0 插件。Webpack 启用 package exports，现有 Babel Worklets 插件承担转换并关闭重复转换；补齐宿主清单已有的 keep-awake 2.0.0。ESLint 按 RN 官方 peer 范围保留 9.39.5。调整 13 个目标文件的 RN 0.88 host ref、只读样式、StatusBar 和 MaskedView 类型边界，不改源项目和原生工程。
- 2026-11-04 验证：干净 npm ci、最终依赖安装和离线 npm ci 演练通过；TypeScript、19 suites / 101 tests、lint（0 error / 468 warnings）、iOS 资源打包与 Android bundle（各 1 warning）通过。CLI 编译失败仍会返回成功并打出缺 bundle 的包，新增 `npm run verify:build` 已先拒绝失败包，再验证最终 ZIP 的入口 bundle、配置、内外 manifest 一致及 50 个原生依赖精确版本。最终 iOS 包 1,392,551 字节，SHA-256 `f6df115573f4fcec19b936d3905d34039005da89628c87eff03e61c32a25101b`。模板 56 个文件哈希、例外、适配文件与验证结果见 `.htyf-migration/template-state.json`。源清单 223 个文件哈希、目标原生工程及现有测试保持不变。
- 2026-11-04 分享状态：二维码已从新构建刷新并独立解码，分享链接、QR 与 dist/app.json 一致；只读核对线上配置为 0.4.9。本轮未发布，0.4.10 的新版宿主设备/扫码验收待完成；此前 0.86 宿主的运行证据不能证明本次 0.88 模板的兼容性。`htyf/` 继续受仓库原有 .gitignore 规则忽略，未修改 Git 跟踪策略。

- 2026-11-04 导航显示回归修复（0.4.14）：用户反馈模板升级后顶部/底部导航空白，线上包的原生模糊适配仍把全部导航控件作为 NativeBlurView 子节点。RN 0.88 Fabric 按索引插入子视图，而该模糊组件会预先插入 UIVisualEffectView，可能把导航文字和按钮置于模糊层之下。仅修改 `src/platform/blur.tsx`：普通 RN View 保留尺寸、裁剪、布局和业务子节点，NativeBlurView 作为绝对定位、不可触摸且无障碍隐藏的背景兄弟节点。保持原有导航布局、胶囊避让、动画和原生工程。
- 0.4.14 验证：新增 BlurNavigation 回归测试，先验证旧适配在原生背景不绘制子内容的故障模型下 3 项失败，再验证新适配 3 项通过，覆盖明暗主题、标签显示、按钮回调和布局事件。完整 20 suites / 104 tests、TypeScript、lint（0 error / 468 warnings）、iOS/Android 编译（各 1 warning）通过。完整资源包入口和配置同为 0.4.14，50 个原生依赖与共享清单一致；SHA-256 `f035d927352a6fc8f636766a8eb2c9ed3153df2ae263d374462e3e0db697e6ba`，大小 1392685 字节。分享 QR 已独立解码核对，源项目 223 个文件哈希不变。
- 本轮只读核对线上配置为 0.4.13，但包内入口文件名仍含 v0_4_12；线上适配函数与旧版一致。本地修复使用 0.4.14 并完整重打包，未发布。已创建空白独立模拟器并准备旧适配 0.4.13 / 新适配 0.4.14 的一致版本对照包；宿主第三方“是否继续使用【知乎】小程序”提示按电脑操作工具规则需要用户确认，当前可视对照仍待确认，不把单元测试和编译通过当作设备验收。证据见 `.htyf-migration/navigation-regression.json`。

- 2026-11-04 本地对照续测：用户明确授权独立模拟器继续使用提示。空白 iOS 26.5 设备加载旧适配 0.4.13，首页内容正常，但导航在无障碍树中存在而画面仍空白，与用户截图一致；截图已保存至 `.htyf-migration/evidence/navigation/before-0.4.13.png`。修复包通过 Safari 链接进入系统打开确认，但该弹窗控件未暴露于无障碍树，CUA 坐标操作持续报 `noWindowsAvailable`。已在本机准备仅含修复包的测试源，手动输入后可继续验收；本轮未绕过提示、未登录账号、未发布线上。

- 2026-11-04 导航对照完成：用户手动添加本机测试源后，发现宿主列表按正式 App ID 过滤本地项目，内置“知乎精选”入口会重新读取线上旧版本。仅在临时工程使用 `__dev__` App ID 和本机资源地址重打 0.4.14；150 个业务 src 文件与正式目标逐字节相同，入口版本与 50 个原生依赖校验通过。宿主 HTTP 200 下载该候选包后，实际画面显示顶部关注/推荐/热榜/日报/搜索、底部首页/发布/个人图标均恢复。CUA 点击验证搜索页及返回、个人页菜单、发布菜单、返回首页、热榜选中与回到推荐流；未登录或发布内容，热榜游客空态不作为内容加载验收。截图和记录已保存到 `.htyf-migration/evidence/navigation/` 与 `.htyf-migration/navigation-regression.json`。正式 0.4.14 App ID 与包哈希不变，线上未发布，真机和 Android UI 待验收。

- 导航验收结束后已停止本轮 18894 本机资源服务，并关闭独立验收模拟器；测试包及截图保留。既有 8081 宿主服务与其他模拟器未改动。

- 2026-11-05 本地交付版本复核：发现业务包和锁文件仍为 0.4.14，但 `app.json`、`dist/app.json` 和归档遗留 0.4.15，原 `verify:build` 会误报通过。给构建校验增加包版本、锁文件顶层与根包版本、HTYF 配置版本的一致性检查；先确认旧产物被新检查拒绝，再用正式 App ID 重建 iOS 0.4.14 包并校验入口、内外配置/manifest 与 50 个原生依赖。新包 SHA-256 为 `da3cfb74817cc0798df9c084cfb350845c684dc40d7f07fbdd356d9a678727f0`；重新生成 README 分享链接并复制 CLI 二维码，另行解析 README 链接确认数据与 `dist/app.json` 完全相同、图片与构建二维码逐字节一致。业务源码未改动，既有 0.4.14 模拟器对照结论仍保留；本轮未发布，真机及 Android UI 验收仍待完成。

- 2026-11-05 宿主依赖复核：本机宿主仓库已提交 `HEAD` 的共享清单哈希与目标 CLI 清单相同（`fb525affc139458a7ff624e5319a957e611636a0f737d6df5651a6d6b2eb662c`），正式 0.4.14 包的 50 个原生依赖逐项匹配。宿主未提交工作树的共享清单已变动 9 项，含 Pager View 10.0.0 和 Re.Pack 5.4.3；当前不能据此推断已安装二进制或改写正式包。`verify:build` 新增可选 `HTYF_HOST_SHARED_OUTPUT` 检查，已验证对提交版清单通过、对工作树清单列出 9 项并失败。未改业务依赖、版本和线上资源；新版宿主完成后仍须按实际设备版本重新验收。
