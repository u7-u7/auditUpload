# JSP部署指南

根据JSP文件规范，请按照以下目录结构部署文件：

## 目录结构

```
{projectName}/src/main/webapp/
├── WEB-INF/
│   └── jsp/
│       └── [ctp|apps]/
│           └── audit/
│               └── auditUpload.jsp
├── apps_res/
│   └── audit/
│       ├── css/
│       │   └── auditUpload.css
│       └── js/
│           └── auditUpload.js
└── common/
    └── audit/
        ├── css/
        │   └── auditUpload.css
        └── js/
            └── auditUpload.js
```

## 文件说明

### 1. JSP文件
- **位置**: `WEB-INF/jsp/[ctp|apps]/audit/auditUpload.jsp`
- **说明**: 主页面文件，包含HTML结构和JSP标签

### 2. CSS文件
- **位置**: `apps_res/audit/css/auditUpload.css` 或 `common/audit/css/auditUpload.css`
- **说明**: 样式文件，遵循V5标准模板的引用方式

### 3. JavaScript文件
- **位置**: `apps_res/audit/js/auditUpload.js` 或 `common/audit/js/auditUpload.js`
- **说明**: 交互逻辑文件，包含所有功能实现

## 部署步骤

1. **创建目录结构**
   ```bash
   mkdir -p WEB-INF/jsp/apps/audit
   mkdir -p apps_res/audit/css
   mkdir -p apps_res/audit/js
   ```

2. **复制文件**
   - 将 `auditUpload.jsp` 复制到 `WEB-INF/jsp/apps/audit/`
   - 将 `auditUpload.css` 复制到 `apps_res/audit/css/`
   - 将 `auditUpload.js` 复制到 `apps_res/audit/js/`

3. **访问路径**
   - JSP页面访问路径: `/seeyon/jsp/apps/audit/auditUpload.jsp`
   - CSS文件路径: `${path}/apps_res/audit/css/auditUpload.css${ctp:resSuffix()}`
   - JS文件路径: `${path}/apps_res/audit/js/auditUpload.js${ctp:resSuffix()}`

## 功能特性

### ✅ 已实现功能
- 计划编号查询
- 项目信息显示（计划编号、稽查编号、项目名称）
- 资料单位部门下拉选择（支持ID和名称）
- 上传人单位部门输入
- 文件上传功能
- 明细项目的增删改查
- 批量操作（复制、删除）
- 提交数据验证
- 成功/失败弹窗提示

### 🔧 技术特点
- 遵循JSP文件规范
- 使用V5标准模板的路径引用方式
- 纯JavaScript实现，无Java代码嵌入
- 响应式设计，支持移动端
- 模块化代码结构

## API接口

### 1. 查询项目信息
- **URL**: `/seeyon/rest/capext/getMessageByCode`
- **方法**: POST
- **参数**: `{ "code": "计划编号" }`

### 2. 获取Token
- **URL**: `/seeyon/rest/token`
- **方法**: POST
- **参数**: `{ "userName": "xiao", "password": "c551e24d-9256-4223-bc07-920cf6c23cd6", "loginName": "long" }`

### 3. 文件上传
- **URL**: `/seeyon/rest/attachment?token={token}&firstSave=true`
- **方法**: POST
- **参数**: FormData

### 4. 提交数据
- **URL**: `/seeyon/rest/capext/updateDataFormByCode`
- **方法**: POST
- **参数**: JSON格式的项目数据

## 注意事项

1. **路径引用**: 使用 `${path}` 变量替代硬编码的 "seeyon"
2. **文件命名**: 遵循camelCase命名规范
3. **代码分离**: JSP中不包含Java代码，纯HTML结构
4. **注释规范**: 使用 `<%-- --%>` 格式的JSP注释
5. **资源文件**: CSS和JS文件与JSP文件保持相同的目录结构
