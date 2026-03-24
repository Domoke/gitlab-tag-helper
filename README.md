# GitLab Tag Helper

一个单页Web应用，用于管理GitLab项目标签。支持批量打Tag、按活跃度排序项目、查看Tag历史时间线等功能。

## ✨ 功能特性

- **🔐 登录验证**: 使用GitLab Personal Access Token安全登录
- **📊 项目列表**: 自动获取所有GitLab项目，按活跃度排序
- **🏷️ 批量打Tag**: 多选项目，一键统一打标签
- **📜 历史记录**: 时间线展示所有Tag操作记录
- **📱 移动端适配**: 响应式设计，支持移动端访问
- **⚡ 实时反馈**: Toast通知、Loading状态、操作确认

## 🚀 快速开始

### 在线访问
直接访问部署地址即可使用（需有GitLab账号）

### 本地开发

```bash
# 克隆仓库
git clone https://gitlab.chutianyun.com.cn/trueteam/tools/gitlab-tag-helper.git

# 进入目录
cd gitlab-tag-helper

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173

## 🔑 使用说明

### 1. 获取GitLab Token

1. 登录GitLab网页版
2. 点击右上角头像 → **Preferences**
3. 左侧菜单 → **Access Tokens**
4. 点击 **Add new token**
5. 填写信息：
   - **Token name**: `GitLab Tag Helper`
   - **Scopes**: 勾选 `api` 和 `read_repository`
6. 点击 **Create personal access token**
7. **复制生成的Token**（注意：Token只显示一次）

### 2. 登录应用

- **GitLab URL**: 
  - GitLab.com: `https://gitlab.com`
  - 私有GitLab: 你的GitLab实例地址
- **Personal Access Token**: 上一步获取的Token

### 3. 使用功能

- **查看项目**: 自动加载项目列表，按活跃度排序（活跃/一般/不活跃）
- **选择项目**: 勾选复选框选择多个项目
- **批量打Tag**: 输入Tag名称（如 `v1.0.0`），点击确认
- **查看历史**: 切换"历史"Tab查看操作记录，支持筛选和导出

## 🛠 技术栈

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS 4** - 原子化CSS框架
- **Zustand** - 轻量级状态管理
- **Axios** - HTTP请求库
- **Lucide React** - 图标库

## 📁 项目结构

```
gitlab-tag-helper/
├── src/
│   ├── components/          # React组件
│   │   ├── Login/          # 登录表单
│   │   ├── Layout/         # 布局组件
│   │   ├── ProjectList/    # 项目列表
│   │   ├── BatchActions/   # 批量操作
│   │   ├── TagHistory/     # Tag历史
│   │   └── Toast/          # Toast通知
│   ├── store/              # 状态管理(Zustand)
│   ├── types/              # TypeScript类型定义
│   ├── utils/              # 工具函数
│   ├── App.tsx             # 主组件
│   └── index.css           # 全局样式
├── package.json
└── vite.config.ts
```

## 🎨 设计规范

- **配色方案**: GitLab风格蓝白配色
  - 主色: `#1f75cb`
  - 成功绿: `#28a745`
  - 警告黄: `#ffc107`
  - 错误红: `#dc3545`

- **活跃度指示**:
  - 🟢 活跃（7天内）
  - 🟡 一般（7-30天）
  - ⚪ 不活跃（30天以上）

## 📝 开发计划

- [x] 基础功能实现
- [x] 移动端适配
- [x] Tag历史时间线
- [ ] Tag模板预设
- [ ] 深色模式支持
- [ ] 多语言支持

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Merge Request

## 📄 许可证

MIT License

## 👨‍💻 作者

TrueTeam

---

**注意**: 本项目为内部工具，仅供团队使用。
