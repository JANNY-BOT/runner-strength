# 稳步 · 跑者力量实验室

**V2.5 · 公开测试版 · 更新于 2026-12-01**  
作者与维护者：[JANNY-BOT](https://github.com/JANNY-BOT)

为大众跑者提供表现自查、分级力量动作与阶段化训练计划的纯静态网页。当前包含 67 个动作、16 个观察表现。无需账号、后端或安装依赖；支持双击 index.html，也适合 GitHub Pages。

## V2.5 新增

作者与版权页脚、关于与更新页、问题反馈草稿及 Issues 入口，以及 GitHub 项目需要的更新日志、维护日志与问题模板。训练推荐与动作库延续 V2.4。

## 发布到 GitHub Pages

1. 在自己的 GitHub 账号中创建仓库。需要接收问题时，在仓库设置中开启 Issues。
2. 将 **V2.5 文件夹里面的文件和子目录** 上传到仓库根目录：根目录应直接包含 index.html、site-config.js、assets/、licenses/、.github/ 等。不要只上传 index.html，也不要只上传外层 V2.5 文件夹。
3. 推荐用 Git 或 GitHub Desktop 上传完整目录（含隐藏文件）；使用网页上传时请确认 .nojekyll 与 .github/ 也已上传。保留素材与署名文件。
4. 在仓库 **Settings → Pages → Build and deployment** 中，Source 选 **Deploy from a branch**，Branch 选保存网页的分支（通常 main），文件夹选 **/(root)**，保存。
5. 等待 GitHub 构建完成，使用 Pages 设置页给出的地址测试。代码已使用相对资源路径，支持项目地址下的子目录。

官方说明：[配置 GitHub Pages 发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。本项目含 .nojekyll，不需要 Jekyll 或构建步骤。当前交付仅为本地发布文件，尚未创建仓库或实际部署。

## 作者与仓库配置

修改 site-config.js 中的 author、authorUrl、version、updatedAt、repositoryUrl。updatedAt 是维护者明确填写的页面更新时间，不随访客刷新自动变化。

repositoryUrl 暂留空，因为仓库还未建立。发布到 JANNY-BOT 的 github.io 域名后，网页会根据项目路径识别仓库；账号根站点按同名 github.io 仓库识别。自定义域名或其他账号下部署时，请填写真实仓库 URL。

不要在配置中填写 GitHub Token、密码或其他密钥。此网页无需访问私有 API。

## 问题反馈

- 网页反馈页先生成草稿并展示预览，不自动提交或上传训练数据。
- 已识别仓库时，可打开预填内容的 GitHub Issue 编辑页，再由用户确认提交；这通常需要 GitHub 登录。
- 草稿很长时会退回“复制后粘贴”方式，避免网址过长。
- 本地打开且仓库未配置时仍可复制草稿；剪贴板不可用时会选中文字，供手动复制。
- GitHub Issues 默认为公开讨论；请不要粘贴个人病史、身份信息或访问令牌。
- 仓库附带页面问题与功能建议模板，见 .github/ISSUE_TEMPLATE/。

## 文件说明

- index.html / app.js / style.css：页面入口、训练功能与样式。
- site-config.js / site.js：站点信息、页脚、关于与更新、问题反馈。
- actions-v23.* / actions-v24.*：新增动作数据及指导。
- static-issues.*：静态表现与动作映射。
- media-*.js、supplement-media.js、v23-media.js、v24-media.js：媒体映射、播放器与内嵌图片。
- assets/ / licenses/ / credits.html：本地演示、来源、署名与许可。
- CHANGELOG.md：面向使用者的版本更新记录。
- MAINTENANCE.md：实际维护事项、验证结果和待完成事项。
- CONTRIBUTING.md：反馈与维护约定。
- COPYRIGHT.md：原创内容与第三方素材的许可边界。

## 本地检查

需要 Node.js，无额外依赖：

```sh
node verify.cjs
node verify-site.cjs
```

前者检查训练编排、动作与素材；后者检查站点配置、反馈草稿、仓库识别、页面依赖、子路径与发布文件。真实浏览器、移动端和 GitHub Pages 上线后的检查记录见 MAINTENANCE.md。

## 数据与媒体

本应用没有统计脚本或后台反馈接口，训练数据保存在当前浏览器。V2.5 沿用 V2.4 的存储键；本地文件与 GitHub Pages 是不同来源，记录不会自动跨来源迁移，不同设备或浏览器也不会自动同步。

43 个动作有开放授权本地序列，1 个动作有原创离线示意，23 个动作提供需联网的原作者视频。117 帧 PNG 内嵌用于本地图片播放；原平台视频受网络、地区与发布者设置影响。

## 使用与版权

工具提供运动教育和训练参考，不进行诊断，也不保证改变骨性排列或预防伤病。动作内容仍待专业审校。

© 2026 JANNY-BOT。除另有许可注明外，原创代码与文字保留权利；尚未为全部项目内容指定统一开源许可。第三方开放授权素材及派生文件继续遵守其 CC BY-SA 4.0，不受额外限制。详见 [版权说明](COPYRIGHT.md) 和 [素材署名](credits.html)。
