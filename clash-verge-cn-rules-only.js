// ============================================================================
// Clash Verge Rules-Only Script For CN
// 基于 mcxiaochenn/Clash_Override_Script_For_CN (v2026.12.26.01) 精简改编
// 原项目：https://github.com/mcxiaochenn/Clash_Override_Script_For_CN
// 规则源：https://github.com/mcxiaochenn/clash-rules-cn
//
// 特点：
//   - 不新增、不修改原订阅的任何 proxy-groups，仅配置分流规则与规则集
//   - 自动识别原订阅的第一个 select 主策略组（排除 GLOBAL）
//   - 默认开启广告拦截（REJECT），reject-domain 走主代理组防更新超时
//   - Apple / iCloud 服务默认直连（DIRECT）
//   - 许可证：MIT
// ============================================================================

// ★★★ 用户自定义直连 IP（CIDR 格式，支持 IPv4 / IPv6）★★★
const directIPs = [
  "127.0.0.0/8",             // 本机回环地址（包含 127.0.0.1）
  "::1/128",                 // IPv6 本机回环地址
  "192.168.1.0/24",          // 常见路由器局域网段
  "192.168.0.0/16",          // 所有 192.168.x.x 地址
  "100.64.0.0/10",           // Tailscale 默认 IP 段
  "10.0.0.0/8",              // A 类私有地址（WireGuard、Docker 等）
  "172.16.0.0/12",           // B 类私有地址
];

// ★★★ 用户自定义直连域名 ★★★
const directDomains = [
  "+.localhost",             // 本机回环域名（localhost 及 *.localhost）
  "+.local",                 // mDNS 本地域名
  "+.lan",                   // 局域网域名后缀
];

// 规则集通用配置
const ruleProviderCommon = {
  "type": "http",
  "format": "yaml",
  "interval": 86400
};

// 构建规则集（来源：mcxiaochenn/clash-rules-cn）
function buildRuleProviders(primaryGroup) {
  return {
    // 中国大陆直连域名
    "direct-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/direct-domain.yaml",
      "path": "./ruleset/direct-domain.yaml"
    },
    // 需要代理的域名
    "proxy-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/proxy-domain.yaml",
      "path": "./ruleset/proxy-domain.yaml"
    },
    // 广告及恶意域名（文件约 8.3 MB，走主代理组避免直连 jsDelivr 更新超时）
    "reject-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "proxy": primaryGroup,
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/reject-domain.yaml",
      "path": "./ruleset/reject-domain.yaml"
    },
    // 私有网络专用域名
    "private-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/private-domain.yaml",
      "path": "./ruleset/private-domain.yaml"
    },
    // Apple 在中国大陆可直连的域名
    "apple-direct": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/apple-direct.yaml",
      "path": "./ruleset/apple-direct.yaml"
    },
    // iCloud 域名列表
    "icloud-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/icloud-domain.yaml",
      "path": "./ruleset/icloud-domain.yaml"
    },
    // GFWList 域名列表
    "gfwlist-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/gfwlist-domain.yaml",
      "path": "./ruleset/gfwlist-domain.yaml"
    },
    // 非中国大陆使用的顶级域名
    "non-china-tld": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/non-china-tld.yaml",
      "path": "./ruleset/non-china-tld.yaml"
    },
    // 需要直连的常见软件列表
    "common-software": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/common-software.yaml",
      "path": "./ruleset/common-software.yaml"
    },
    // Telegram 使用的 IP 地址
    "telegram-ip": {
      ...ruleProviderCommon,
      "behavior": "ipcidr",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/telegram-ip.yaml",
      "path": "./ruleset/telegram-ip.yaml"
    },
    // 局域网 IP 及保留 IP 地址
    "lan-reserved-ip": {
      ...ruleProviderCommon,
      "behavior": "ipcidr",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/lan-reserved-ip.yaml",
      "path": "./ruleset/lan-reserved-ip.yaml"
    },
    // 中国大陆 IP 地址
    "china-ip": {
      ...ruleProviderCommon,
      "behavior": "ipcidr",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/china-ip.yaml",
      "path": "./ruleset/china-ip.yaml"
    },
    // AI 服务相关域名
    "ai-domain": {
      ...ruleProviderCommon,
      "behavior": "domain",
      "url": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/ai-domain.yaml",
      "path": "./ruleset/ai-domain.yaml"
    }
  };
}

// 强制走代理的 Google / Play / reCAPTCHA 核心域名（优先于广告拦截与直连规则）
const forceProxyDomains = [
  "googleapis.cn",
  "xn--ngstr-lra8j.com",
  "gvt1.com",
  "gvt2.com",
  "gvt3.com",
  "android.clients.google.com",
  "c.android.clients.google.com",
  "dl.google.com",
  "play.google.com",
  "play.googleapis.com",
  "play-fe.googleapis.com",
  "ggpht.com",
  "recaptcha.net",
  "recaptcha-cn.net",
  "gstatic.com",
];

// 程序入口
function main(config) {
  const proxyCount = config?.proxies?.length ?? 0;
  const proxyProviderCount =
    typeof config?.["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]).length : 0;

  if (proxyCount === 0 && proxyProviderCount === 0) {
    throw new Error("配置文件中未找到任何代理");
  }

  // 自动获取原订阅的主策略组名称（不新增、不修改任何代理组）
  const groups = Array.isArray(config?.["proxy-groups"]) ? config["proxy-groups"] : [];
  const primaryGroup =
    groups.find(g => g && g.type === "select" && g.name && g.name !== "GLOBAL")?.name ||
    groups.find(g => g && g.name && g.name !== "GLOBAL")?.name;

  if (!primaryGroup) {
    throw new Error("配置文件中未找到可用的代理组");
  }

  // 覆盖 GeoIP 数据源（统一使用 clash-rules-cn）
  config["geox-url"] = {
    "geoip": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/Country.mmdb",
    "mmdb": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/Country.mmdb",
    "asn": "https://cdn.jsdelivr.net/gh/mcxiaochenn/clash-rules-cn@rules/Country-asn.mmdb"
  };

  // 仅覆盖规则集与路由规则，原 proxy-groups 保持原样
  config["rule-providers"] = buildRuleProviders(primaryGroup);
  config["rules"] = [
    // ===== 用户自定义直连规则 =====
    ...directDomains.map(domain => `DOMAIN-SUFFIX,${domain.replace(/^\+\./, "")},DIRECT`),
    ...directIPs.map(ip => `${ip.includes(":") ? "IP-CIDR6" : "IP-CIDR"},${ip},DIRECT,no-resolve`),

    // ===== Google / Play / reCAPTCHA 前置代理链路 =====
    ...forceProxyDomains.map(domain => `DOMAIN-SUFFIX,${domain},${primaryGroup}`),
    "DOMAIN-SUFFIX,gvt1-cn.com,DIRECT",
    `DOMAIN-KEYWORD,mtalk.google.com,${primaryGroup}`,

    // ===== 广告拦截（已开启）=====
    "RULE-SET,reject-domain,REJECT",

    // ===== 特定服务分流 =====
    "RULE-SET,icloud-domain,DIRECT",
    "RULE-SET,apple-direct,DIRECT",
    `RULE-SET,ai-domain,${primaryGroup}`,
    `RULE-SET,telegram-ip,${primaryGroup},no-resolve`,

    // ===== 直连优先 =====
    "RULE-SET,common-software,DIRECT",
    "RULE-SET,private-domain,DIRECT",
    "RULE-SET,direct-domain,DIRECT",
    "RULE-SET,lan-reserved-ip,DIRECT,no-resolve",
    "RULE-SET,china-ip,DIRECT,no-resolve",

    // ===== 代理 =====
    `RULE-SET,proxy-domain,${primaryGroup}`,
    `RULE-SET,gfwlist-domain,${primaryGroup}`,
    `RULE-SET,non-china-tld,${primaryGroup}`,

    // ===== 兜底规则 =====
    "GEOIP,LAN,DIRECT,no-resolve",
    "GEOIP,CN,DIRECT,no-resolve",
    `MATCH,${primaryGroup}`
  ];

  return config;
}
