# Clash Verge Rules-Only Script for CN

适用于 **Clash Verge / Clash Verge Rev**（Mihomo / Clash Meta 内核）的精简全局扩展脚本，面向中国大陆网络环境。

基于 [mcxiaochenn/Clash_Override_Script_For_CN](https://github.com/mcxiaochenn/Clash_Override_Script_For_CN)（`v2026.12.26.01`）与 [mcxiaochenn/clash-rules-cn](https://github.com/mcxiaochenn/clash-rules-cn) 改编。

## 特点

- **不新增、不修改代理组**：完全保留原订阅的 `proxy-groups`，界面保持清爽。
- **自动适配主策略组**：自动识别订阅中第一个 `select` 策略组（排除 `GLOBAL`），切换不同订阅无需手动改组名。
- **国内直连优先**：内置本机回环（`localhost` / `127.0.0.0/8` / `::1`）、常见局域网、Tailscale、中国大陆域名/IP 及常用软件直连规则。
- **默认开启广告拦截**：`reject-domain` 默认走向 `REJECT`，并指定通过主代理组拉取更新，避免 8.3 MB 大规则集直连 jsDelivr 超时。
- **Apple / iCloud 直连**：`apple-direct` 与 `icloud-domain` 默认走 `DIRECT`。
- **Google / AI / Telegram 走代理**：对 Google Play、reCAPTCHA、`googleapis.cn` 等易误伤域名做前置代理兜底，AI 与 Telegram 规则走主策略组。
- **GeoIP 统一数据源**：使用 `mcxiaochenn/clash-rules-cn` 提供的 `Country.mmdb` 与 `Country-asn.mmdb`。

## 使用方法

1. 打开 **Clash Verge / Clash Verge Rev**。
2. 进入 **订阅** 页面，点击全局扩展脚本（或右键对应订阅 → 扩展脚本）。
3. 将 [`clash-verge-cn-rules-only.js`](./clash-verge-cn-rules-only.js) 的内容粘贴进去并保存。
4. 刷新订阅或重启 Clash Verge，确认运行模式为 `Rule`。

> 提示：如果在 Clash Verge Rev 配置文件目录中看到 `Script.js`，也可以直接将其内容替换为 `clash-verge-cn-rules-only.js`。

## 自定义直连

编辑脚本顶部的 `directIPs` 和 `directDomains` 数组即可：

```javascript
const directIPs = [
  "127.0.0.0/8", // 本机回环（包含 127.0.0.1）
  "::1/128", // IPv6 本机回环
  "192.168.1.0/24",
  "192.168.0.0/16",
  "100.64.0.0/10", // Tailscale
  "10.0.0.0/8",
  "172.16.0.0/12",
];

const directDomains = [
  "+.localhost",
  "+.local",
  "+.lan",
];
```

## 规则优先级

1. 用户自定义直连域名 / IP（`DIRECT`）
2. Google / Play / reCAPTCHA 前置代理（主策略组；`gvt1-cn.com` 直连）
3. 广告拦截（`reject-domain` → `REJECT`）
4. Apple / iCloud（`DIRECT`）
5. AI / Telegram（主策略组）
6. 常见软件 / 私有域名 / 中国大陆域名与 IP（`DIRECT`）
7. 代理域名 / GFWList / 非中国大陆顶级域名（主策略组）
8. 兜底：`GEOIP,LAN` / `GEOIP,CN` → `DIRECT`，其余 `MATCH` → 主策略组

## 常见问题

- **某个正常网站被广告规则误拦**：在 Clash Verge 对应订阅的「编辑规则 → 前置规则」中添加 `DOMAIN-SUFFIX,example.com,DIRECT` 或指向你的主策略组即可。
- **不想启用广告拦截**：将脚本里的 `"RULE-SET,reject-domain,REJECT"` 注释掉或删除，并移除 `buildRuleProviders` 中的 `"reject-domain"` 项（可节省约 8.3 MB 下载与内存）。

## 致谢

- [mcxiaochenn/Clash_Override_Script_For_CN](https://github.com/mcxiaochenn/Clash_Override_Script_For_CN)（MIT License）
- [mcxiaochenn/clash-rules-cn](https://github.com/mcxiaochenn/clash-rules-cn)

## 许可证

本项目基于 [MIT License](./LICENSE) 开源。
