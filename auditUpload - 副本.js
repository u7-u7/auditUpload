// 添加响应式CSS样式
const responsiveStyles = `
<style>
@media (max-width: 768px) {
    .item-form {
        grid-template-columns: 1fr !important;
        gap: 15px !important;
    }
    
    .item-form > div {
        flex-direction: column !important;
        align-items: flex-start !important;
    }
    
    .item-form label {
        margin-bottom: 5px !important;
        margin-right: 0 !important;
        min-width: auto !important;
    }
    
    .item-form input,
    .item-form select,
    .item-form .file-controls,
    .item-form .clock-container {
        width: 100% !important;
        min-width: 0 !important;
    }
    
    .file-controls {
        display: flex !important;
        flex-direction: column !important;
        gap: 5px !important;
    }
    
    .file-help {
        font-size: 12px !important;
        color: #666 !important;
    }
}

@media (max-width: 480px) {
    .item-form {
        gap: 10px !important;
    }
    
    .item-form input,
    .item-form select {
        font-size: 16px !important; /* 防止iOS缩放 */
    }
}
</style>
`;

// 注入响应式样式
document.head.insertAdjacentHTML('beforeend', responsiveStyles);

// 全局变量
let items = [];
let selectedIds = new Set();
let departList = [
    { name: "测试部门", id: "test001" },
    { name: "后端部门", id: "backend001" },
    { name: "前端部门", id: "frontend001" }
];

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    startClock();
});

const token = document.getElementById("token").value;

// 初始化事件监听器
function initializeEventListeners() {
    // 查询表单提交
    document.getElementById('searchForm').addEventListener('submit', handleSearch);
    
    // 上传页面按钮事件
    document.getElementById('addItemBtn').addEventListener('click', handleAddItem);
    document.getElementById('copySelectedBtn').addEventListener('click', handleCopySelected);
    document.getElementById('deleteSelectedBtn').addEventListener('click', handleDeleteSelected);
    document.getElementById('deleteAllBtn').addEventListener('click', handleDeleteAll);
    document.getElementById('submitBtn').addEventListener('click', handleSubmit);
    document.getElementById('backBtn').addEventListener('click', handleBack);
    
    // 弹窗确认按钮
    document.getElementById('modalConfirmBtn').addEventListener('click', closeModal);
}

// 启动时钟
function startClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

// 更新时钟显示
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('zh-CN', { 
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    // 更新所有时钟显示
    const clockElements = document.querySelectorAll('.clock-display');
    clockElements.forEach(element => {
        element.textContent = timeString;
    });
}

// 获取当前时间字符串（包含年月日）
function getCurrentTimeString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const timeString = now.toLocaleTimeString('zh-CN', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    return `${year}-${month}-${day} ${timeString}`;
}

// 处理查询
async function handleSearch(event) {
    event.preventDefault();
    
    const auditCode = document.getElementById('auditCode').value.trim();
    if (!auditCode) {
        showError('请输入文件上传标识');
        return;
    }
    
    const searchBtn = document.getElementById('searchBtn');
    const originalText = searchBtn.textContent;
    searchBtn.textContent = '查询中...';
    searchBtn.disabled = true;
    
    try {
        const response = await fetch(`/seeyon/rest/capext/getMessageByCode?token=${encodeURIComponent(token)}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code: auditCode })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.code === 0 || !data.data) {
            showError('未找到数据，请确认文件上传标识是否正确');
            return;
        }
        
        const projectData = Array.isArray(data.data) && data.data.length > 0 ? data.data[0] : data.data || {};
        
        const projectName = projectData.项目名称 || projectData.projectName || projectData.name || '';
        const planCode = projectData.计划编号 || projectData.planCode || projectData.code || '';
        const auditCodeValue = projectData.稽查编号 || projectData.auditCode || '';
        const flag = projectData.文件上传标识 || projectData.uploadFlag || auditCode;
        const departListData = projectData.departList || projectData.departmentList || projectData.departments || [];
                
        // 更新部门列表
        if (departListData.length > 0) {
            departList = departListData;
        }
        
        // 先切换到上传页面，再填充数据
        showUploadPage();
        
        // 等待DOM更新后再填充项目信息
        setTimeout(() => {
            const planCodeElement = document.getElementById('planCode');
            const auditCodeElement = document.getElementById('auditCodeDisplay');
            const projectNameElement = document.getElementById('projectName');
            const uploadFlagElement = document.getElementById('uploadFlag');
            
            if (planCodeElement) planCodeElement.value = planCode;
            if (auditCodeElement) auditCodeElement.value = auditCodeValue;
            if (projectNameElement) projectNameElement.value = projectName;
            if (uploadFlagElement) uploadFlagElement.value = flag;
            
        }, 100);
        
    } catch (error) {
        console.error('查询失败:', error);
        showError('查询失败，请检查网络连接或稍后再试');
    } finally {
        searchBtn.textContent = originalText;
        searchBtn.disabled = false;
    }
}

// 显示错误信息
function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

// 隐藏错误信息
function hideError() {
    document.getElementById('errorMessage').style.display = 'none';
}

// 显示上传页面
function showUploadPage() {
    const searchPage = document.getElementById('searchPage');
    const uploadPage = document.getElementById('uploadPage');
    
    if (searchPage) searchPage.style.display = 'none';
    if (uploadPage) uploadPage.style.display = 'block';
    
    hideError();
}

// 显示查询页面
function showSearchPage() {
    document.getElementById('searchPage').style.display = 'flex';
    document.getElementById('uploadPage').style.display = 'none';
    hideError();
}

// 添加明细项目
function handleAddItem() {
    const newItem = {
        id: Date.now(),
        index: (items.length + 1).toString(),
        uploadDept: '',
        uploadDeptId: '',
        uploaderDept: '',
        uploader: '',
        files: [],
        remark: '',
        uploadTime: getCurrentTimeString()
    };
    
    items.push(newItem);
    renderItems();
}

// 复制选中的项目
function handleCopySelected() {
    if (selectedIds.size === 0) return;
    
    const copies = items
        .filter(item => selectedIds.has(item.id))
        .map(item => {
            // 生成完全唯一的ID，避免与现有ID冲突
            const newId = Date.now() + Math.random() + Math.random();
            return {
                ...item,
                id: newId,
                index: (items.length + 1).toString(),
                // 保持原有的部门信息和备注信息
                uploadDept: item.uploadDept || '',
                uploadDeptId: item.uploadDeptId || '',
                remark: item.remark || '',
                uploadTime: getCurrentTimeString(),
                // 清空文件列表，避免文件引用冲突
                files: []
            };
        });
    
    items.push(...copies);
    selectedIds.clear();
    renderItems();
}

// 删除选中的项目
function handleDeleteSelected() {
    if (selectedIds.size === 0) return;
    
    items = items.filter(item => !selectedIds.has(item.id));
    selectedIds.clear();
    renderItems();
}

// 删除所有项目
function handleDeleteAll() {
    items = [];
    selectedIds.clear();
    renderItems();
}

// 渲染明细项目
function renderItems() {
    const container = document.getElementById('itemsContainer');
    
    if (items.length === 0) {
        container.innerHTML = '<div class="empty-files"><div class="icon">📋</div><div>暂无明细，请点击"新建"添加</div></div>';
        return;
    }
    
    container.innerHTML = items.map((item, index) => `
        <div class="item-card" data-id="${item.id}">
            <div class="item-header">
                <div class="item-title">明细 #${index + 1}</div>
                <div class="item-actions">
                    <label>
                        <input type="checkbox" ${selectedIds.has(item.id) ? 'checked' : ''} 
                               onchange="toggleSelection(${item.id}, this.checked)"> 选择
                    </label>
                    <button type="button" onclick="removeItem(${item.id})">删除</button>
                </div>
            </div>
            
            <div class="item-form" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; max-width: 100%; overflow-x: auto;">
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">序号</label>
                    <input type="text" placeholder="请输入序号" value="${item.index || ''}" 
                           onchange="updateItem(${item.id}, 'index', this.value)"
                           style="flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
                </div>
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">资料提交人</label>
                    <input type="text" placeholder="资料提交人" value="${item.uploader || ''}" 
                           onchange="updateItem(${item.id}, 'uploader', this.value)"
                           style="flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
                </div>
                
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">所属部门</label>
                    <select onchange="updateDepartment(${item.id}, this.value)"
                            style="flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
                        <option value="">请选择部门</option>
                        ${departList.map(dept => `
                            <option value="${dept.name}" ${item.uploadDept === dept.name ? 'selected' : ''}>
                                ${dept.name}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">所属公司</label>
                    <input type="text" placeholder="所属公司" value="${item.uploaderDept || ''}" 
                           onchange="updateItem(${item.id}, 'uploaderDept', this.value)"
                           style="flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
                </div>
                
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">资料内容简介</label>
                    <input type="text" placeholder="请输入资料内容简介" value="${item.remark || ''}" 
                           onchange="updateItem(${item.id}, 'remark', this.value)"
                           style="flex: 1; min-width: 0; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
                </div>
                
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">资料文件</label>
                    <div class="file-controls" style="flex: 1; min-width: 0;">
                        <input type="file" id="file_${item.id}" multiple style="display: none;" 
                               onchange="handleFileChange(${item.id}, this)">
                        <button type="button" class="file-btn" onclick="document.getElementById('file_${item.id}').click()"
                                style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                            选择/添加文件
                        </button>
                        <span class="file-help" style="white-space: nowrap;">支持多文件上传</span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; min-width: 0; flex-wrap: wrap;">
                    <label style="margin-right: 10px; font-weight: bold; min-width: 80px; flex-shrink: 0;">上传时间</label>
                    <div class="clock-container" style="flex: 1; min-width: 0;">
                        <div class="clock-display" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.uploadTime || getCurrentTimeString()}</div>
                    </div>
                </div>
            </div>
            
            <div class="file-section">
                <div class="file-list">
                    ${renderFileList(item.files)}
                </div>
            </div>
        </div>
    `);
}

// 渲染文件列表
function renderFileList(files) {
    if (!files || files.length === 0) {
        return `
            <div class="empty-files">
                <div class="icon">📁</div>
                <div>暂无文件，请点击上方按钮选择文件</div>
            </div>
        `;
    }
    
    return files.map((file, index) => `
        <div class="file-item">
            <div class="file-info">
                <div class="file-name">${file.fileName || '未知文件'}</div>
            </div>
            <button type="button" class="file-delete" onclick="removeFile(${file.itemId}, ${index})">
                删除
            </button>
        </div>
    `).join('');
}

// 切换选择状态
function toggleSelection(itemId, checked) {
    if (checked) {
        selectedIds.add(itemId);
    } else {
        selectedIds.delete(itemId);
    }
}

// 删除项目
function removeItem(itemId) {
    items = items.filter(item => item.id !== itemId);
    selectedIds.delete(itemId);
    renderItems();
}

// 更新项目字段
function updateItem(itemId, field, value) {
    const item = items.find(item => item.id === itemId);
    if (item) {
        item[field] = value;
    }
}

// 更新部门选择
function updateDepartment(itemId, deptName) {
    const item = items.find(item => item.id === itemId);
    if (item) {
        item.uploadDept = deptName;
        const selectedDept = departList.find(dept => dept.name === deptName);
        item.uploadDeptId = selectedDept ? selectedDept.id : '';
    }
}

// 处理文件选择
async function handleFileChange(itemId, input) {
    const files = input.files;
    if (!files || files.length === 0) return;
    
    try {
        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('file', files[i]);
        }
        
        // 上传文件
        const uploadResponse = await fetch(`/seeyon/rest/attachment?token=${encodeURIComponent(token)}&firstSave=true`, {
            method: 'POST',
            body: formData
        });
        
        if (!uploadResponse.ok) {
            throw new Error(`文件上传HTTP错误: ${uploadResponse.status}`);
        }
        
        let uploadData;
        try {
            uploadData = await uploadResponse.json();
        } catch (jsonError) {
            console.error('JSON解析错误:', jsonError);
            const textResponse = await uploadResponse.text();
            console.log('原始响应内容:', textResponse);
            throw new Error('服务器返回的数据格式不正确');
        }
        
        // 检查上传结果
        if (!uploadData) {
            throw new Error('服务器返回空数据');
        }
        
        // 检查是否有错误信息
        if (uploadData.error || uploadData.success === false) {
            throw new Error(uploadData.message || uploadData.error || '文件上传失败');
        }
        
        // 解析上传结果
        const uploadedFiles = [];
        if (uploadData.atts && Array.isArray(uploadData.atts)) {
            // 为每个上传的文件创建对应的文件对象
            for (let i = 0; i < uploadData.atts.length; i++) {
                const att = uploadData.atts[i];
                const originalFile = files[i]; // 对应的原始文件
                
                uploadedFiles.push({
                    ...att,
                    itemId: itemId,
                    fileName: att.filename || originalFile?.name || `文件${i + 1}`,
                    fileId: att.id,
                    fileUrl: att.fileUrl || att.reference || ''
                });
            }
        } else if (uploadData.id) {
            // 单个文件上传的情况
            const originalFile = files[0];
            uploadedFiles.push({
                ...uploadData,
                itemId: itemId,
                fileName: uploadData.filename || originalFile?.name || '文件',
                fileId: uploadData.id,
                fileUrl: uploadData.fileUrl || uploadData.reference || ''
            });
        } else {
            // 如果没有预期的数据结构，尝试使用整个响应
            const originalFile = files[0];
            uploadedFiles.push({
                ...uploadData,
                itemId: itemId,
                fileName: uploadData.filename || originalFile?.name || '文件',
                fileId: uploadData.id || uploadData.fileId || Date.now(),
                fileUrl: uploadData.fileUrl || uploadData.reference || ''
            });
        }
        
        // 添加到项目
        const item = items.find(item => item.id === itemId);
        if (item) {
            item.files.push(...uploadedFiles);
            renderItems();
        }
        
        // 清空文件输入
        input.value = '';
        
    } catch (error) {
        console.error('文件上传失败:', error);
        showModal('上传失败', `文件上传失败: ${error.message}`, 'error');
    }
}

// 删除文件
function removeFile(itemId, fileIndex) {
    const item = items.find(item => item.id === itemId);
    if (item && item.files) {
        item.files.splice(fileIndex, 1);
        renderItems();
    }
}

// 处理提交
async function handleSubmit() {
    const planCode = document.getElementById('planCode').value;
    const auditCode = document.getElementById('auditCodeDisplay').value;
    const projectName = document.getElementById('projectName').value;
    const uploadFlag = document.getElementById('uploadFlag').value;
    
    if (!auditCode) {
        showModal('提交失败', '缺少稽查项目名称', 'error');
        return;
    }
    
    if (items.length === 0) {
        showModal('提交失败', '请至少上传一条资料', 'error');
        return;
    }
    
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;
    
    try {
        const payload = {
            planCode: planCode,
            auditCode: auditCode,
            projectName: projectName,
            uploadFlag: uploadFlag,
            details: items.map(item => ({
                index: item.index || '',
                uploadDept: item.uploadDept || '',
                uploadDeptId: item.uploadDeptId || '',
                uploader: item.uploader || '',
                uploaderDept: item.uploaderDept || '',
                files: Array.isArray(item.files) ? item.files : [],
                itemRemark: item.remark || '',
                uploadTime: item.uploadTime || getCurrentTimeString()
            }))
        };
        
        const response = await fetch(`/seeyon/rest/capext/updateDataFormByCode?token=${encodeURIComponent(token)}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            throw new Error(`提交HTTP错误: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success !== false && result.code !== 1) {
            // 提交成功，显示成功消息并返回查询页面
            showModal('提交成功', '资料上传成功！', 'success');
            // 设置一个标志，表示提交成功
            window.submitSuccess = true;
        } else {
            showModal('上传失败', result.message || '资料上传失败，请稍后再试', 'error');
        }
        
    } catch (error) {
        console.error('提交失败:', error);
        showModal('上传失败', `网络错误: ${error.message}`, 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// 返回按钮
function handleBack() {
    showSearchPage();
    // 清空数据
    items = [];
    selectedIds.clear();
    document.getElementById('auditCode').value = '';
    document.getElementById('planCode').value = '';
    document.getElementById('auditCodeDisplay').value = '';
    document.getElementById('projectName').value = '';
    document.getElementById('uploadFlag').value = '';
}

// 显示弹窗
function showModal(title, message, type = 'info') {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    const modal = document.getElementById('modal');
    const modalContent = modal.querySelector('.modal-content');
    
    // 根据类型设置样式
    if (type === 'success') {
        modalContent.style.borderLeft = '4px solid #10b981';
    } else if (type === 'error') {
        modalContent.style.borderLeft = '4px solid #ef4444';
    }
    
    modal.style.display = 'flex';
}

// 关闭弹窗
function closeModal() {
    document.getElementById('modal').style.display = 'none';
    
    // 如果提交成功，返回查询页面
    if (window.submitSuccess) {
        window.submitSuccess = false;
        showSearchPage();
        // 清空数据
        items = [];
        selectedIds.clear();
        document.getElementById('auditCode').value = '';
        document.getElementById('planCode').value = '';
        document.getElementById('auditCodeDisplay').value = '';
        document.getElementById('projectName').value = '';
        document.getElementById('uploadFlag').value = '';
    }
}
