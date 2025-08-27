import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { uploadFile, submitAuditData } from '../services/api';

// 弹窗组件
function Modal({ isOpen, onClose, title, message, type = 'info' }) {
  if (!isOpen) return null;

  const bgColor = type === 'success' ? '#f0f9ff' : '#fef2f2';
  const borderColor = type === 'success' ? '#0ea5e9' : '#ef4444';
  const textColor = type === 'success' ? '#0c4a6e' : '#991b1b';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '400px',
        width: '90%',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{ margin: '0 0 16px 0', color: textColor }}>{title}</h3>
        <p style={{ margin: '0 0 24px 0', color: '#374151' }}>{message}</p>
        <div style={{ textAlign: 'right' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: borderColor,
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}

function AuditFormPage() {
  const [searchParams] = useSearchParams();
  const planCode = searchParams.get('planCode') || searchParams.get('计划编号') || '';
  const auditCode = searchParams.get('auditCode') || searchParams.get('稽查编号') || '';
  const initialProjectName = searchParams.get('name') || searchParams.get('项目名称') || '';
  const uploadFlag = searchParams.get('flag') || searchParams.get('文件上传标识') || '';
  
  // 从URL参数中获取部门列表
  const departListParam = searchParams.get('departList') || '';
  let urlDepartList = [];
  try {
    if (departListParam) {
      urlDepartList = JSON.parse(decodeURIComponent(departListParam));
    }
  } catch (error) {
    console.error('解析部门列表失败:', error);
  }
  const [projectName, setProjectName] = useState(initialProjectName);
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  
  // 部门列表 - 优先使用URL传递的，否则使用默认值
  const [departList, setDepartList] = useState(
    urlDepartList.length > 0 ? urlDepartList : [
      { name: "测试部门", id: "test001" },
      { name: "后端部门", id: "backend001" },
      { name: "前端部门", id: "frontend001" }
    ]
  );

  function handleAddItem() {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), index: (prev.length + 1).toString(), uploadDept: '', uploadDeptId: '', uploaderDept: '', uploader: '', files: [], remark: '', uploadTime: '' },
    ]);
  }

  function handleRemoveItem(id) {
    setItems((prev) => prev.filter((x) => x.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  function handleDeleteSelected() {
    if (selectedIds.size === 0) return;
    setItems((prev) => prev.filter((x) => !selectedIds.has(x.id)));
    setSelectedIds(new Set());
  }

  function handleDeleteAll() {
    setItems([]);
    setSelectedIds(new Set());
  }

  function handleCopySelected() {
    if (selectedIds.size === 0) return;
    setItems((prev) => {
      const copies = prev
        .filter((x) => selectedIds.has(x.id))
        .map((x) => ({ 
          ...x, 
          id: Date.now() + Math.random(), 
          index: (prev.length + 1).toString(),
          uploadDept: '',
          uploadDeptId: ''
        }));
      return [...prev, ...copies];
    });
  }

  async function handleFileChange(event, id) {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    try {
      const uploadedList = await uploadFile(files);
      setItems((prev) => prev.map((x) => (
        x.id === id
          ? { ...x, files: [...(x.files || []), ...uploadedList] }
          : x
      )));
      // 允许再次点击继续添加，因此清空 input 值
      event.target.value = '';
    } catch (error) {
      setErrorMessage('文件上传失败，请重试');
    }
  }

  function handleRemoveFile(itemId, fileIndex) {
    setItems((prev) => prev.map((x) => (
      x.id === itemId
        ? { ...x, files: (x.files || []).filter((_, idx) => idx !== fileIndex) }
        : x
    )));
  }

  async function handleSubmit() {
    if (!planCode) {
      setErrorMessage('缺少计划编号');
      return;
    }
    if (!auditCode) {
      setErrorMessage('缺少稽查编号');
      return;
    }
    if (items.length === 0) {
      setErrorMessage('请至少上传一条资料');
      return;
    }
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    const payload = {
      planCode,
      auditCode,
      projectName,
      details: items.map((x) => ({
        index: x.index || '',
        uploadDept: x.uploadDept || '',
        uploadDeptId: x.uploadDeptId || '',
        uploader: x.uploader || '',
        uploaderDept: x.uploaderDept || '',
        files: Array.isArray(x.files) ? x.files : [],
        itemRemark: x.remark || '',
        uploadTime: x.uploadTime || '',
      })),
    };

    try {
      const result = await submitAuditData(payload);
      
      if (result.success) {
        setModal({
          isOpen: true,
          title: '提交成功',
          message: '资料上传成功！',
          type: 'success'
        });
        setSuccessMessage('提交成功');
      } else {
        setModal({
          isOpen: true,
          title: '上传失败',
          message: result.message || '资料上传失败，请稍后再试',
          type: 'error'
        });
        setErrorMessage('提交失败，请稍后再试');
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: '上传失败',
        message: '网络错误，请稍后再试',
        type: 'error'
      });
      setErrorMessage('提交失败，请稍后再试');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ textAlign: 'center' }}>稽查资料上传表单</h2>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#2563eb', fontWeight: 700, textAlign: 'left' }}>项目基本信息</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 12, columnGap: 12, background: '#ffffff', border: '1px solid #e6e6e6', padding: 16, borderRadius: 12 }}>
          <label style={{ fontWeight: 600, alignSelf: 'center' }}>文件上传标识</label>
          <input value={uploadFlag || ''} readOnly style={{ padding: 8 }} />
          <div style={{ gridColumn: '1 / span 2', borderBottom: '2px solid #3b82f6', margin: '4px 0 8px 0' }} />
          <label style={{ fontWeight: 600, alignSelf: 'center' }}>计划编号</label>
          <input value={planCode || ''} readOnly style={{ padding: 8 }} />
          <label style={{ fontWeight: 600, alignSelf: 'center' }}>稽查编号</label>
          <input value={auditCode || ''} readOnly style={{ padding: 8 }} />
          <label style={{ fontWeight: 600, alignSelf: 'center' }}>项目名称</label>
          <input value={projectName} onChange={(e) => setProjectName(e.target.value)} style={{ padding: 8 }} />
        </div>

      <div style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, color: '#2563eb', fontWeight: 700, textAlign: 'left' }}>上传资料明细</h3>
          <div>
            <button onClick={handleAddItem} style={{ marginRight: 8 }}>新建</button>
            <button onClick={handleCopySelected} style={{ marginRight: 8 }}>复制</button>
            <button onClick={handleDeleteSelected} style={{ marginRight: 8 }}>删除</button>
            <button onClick={handleDeleteAll}>删除全部</button>
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          {items.length === 0 && <div style={{ padding: 12, color: '#888', border: '1px dashed #ddd', borderRadius: 6 }}>暂无明细，请点击“新建”添加</div>}
          {items.map((item, index) => (
            <div key={item.id} style={{ border: '1px solid #e6e6e6', background: '#fff', borderRadius: 6, padding: 12, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontWeight: 700, color: '#1f3569' }}>明细 #{index + 1}</div>
                <div>
                  <label style={{ marginRight: 12 }}>
                    <input type="checkbox" checked={selectedIds.has(item.id)} onChange={(e) => {
                      setSelectedIds((prev) => {
                        const next = new Set(prev);
                        if (e.target.checked) next.add(item.id); else next.delete(item.id);
                        return next;
                      });
                    }} /> 选择
                  </label>
                  <button onClick={() => handleRemoveItem(item.id)}>删除</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 120px 1fr', gap: 16 }}>
                <label style={{ fontWeight: 600 }}>序号</label>
                <input placeholder="请输入序号" value={item.index || ''} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, index: e.target.value } : x)))} style={{ padding: 6 }} />
                <label style={{ fontWeight: 600 }}>资料上传人</label>
                <input placeholder="资料上传人" value={item.uploader || ''} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, uploader: e.target.value } : x)))} style={{ padding: 6 }} />
                <label style={{ fontWeight: 600 }}>资料单位部门</label>
                <select 
                  value={item.uploadDept || ''} 
                  onChange={(e) => {
                    const selectedDept = departList.find(dept => dept.name === e.target.value);
                    setItems((prev) => prev.map((x) => (x.id === item.id ? { 
                      ...x, 
                      uploadDept: e.target.value,
                      uploadDeptId: selectedDept ? selectedDept.id : ''
                    } : x)));
                  }}
                  style={{ padding: 6, border: '1px solid #d9d9d9', borderRadius: '4px' }}
                >
                  <option value="">请选择部门</option>
                  {departList.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <label style={{ fontWeight: 600 }}>上传人单位部门</label>
                <input placeholder="上传人所属单位部门" value={item.uploaderDept || ''} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, uploaderDept: e.target.value } : x)))} style={{ padding: 6 }} />
                <label style={{ fontWeight: 600 }}>上传时间</label>
                <input type="date" value={item.uploadTime || ''} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, uploadTime: e.target.value } : x)))} style={{ padding: 6 }} />
                <label style={{ fontWeight: 600 }}>文件备注</label>
                <input placeholder="文件备注" value={item.remark || ''} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, remark: e.target.value } : x)))} style={{ padding: 6 }} />
              </div>
              
              {/* 资料文件单独一行 */}
              <div style={{ marginTop: 16 }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>资料文件</label>
                <div className="file-picker" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <input id={`file_${item.id}`} type="file" multiple onChange={(e) => handleFileChange(e, item.id)} style={{ display: 'none' }} />
                    <button type="button" className="file-btn" onClick={() => document.getElementById(`file_${item.id}`)?.click()} style={{ padding: '8px 16px', backgroundColor: '#1677ff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>选择/添加文件</button>
                    <span style={{ color: '#666', fontSize: '14px' }}>支持多文件上传</span>
                  </div>
                  <div className="file-list" style={{ minHeight: 60, maxHeight: 200, overflow: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', background: '#fafafa' }}>
                    {Array.isArray(item.files) && item.files.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {item.files.map((f, idx) => (
                          <div key={idx} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between',
                            padding: '8px 12px', 
                            border: '1px solid #e5e7eb', 
                            borderRadius: '6px', 
                            background: 'white',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                          }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 500, color: '#1f2937', marginBottom: '4px' }}>{f.fileName}</div>
                              
                            </div>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveFile(item.id, idx)} 
                              style={{ 
                                marginLeft: 8, 
                                border: 'none', 
                                background: '#ef4444', 
                                color: 'white',
                                cursor: 'pointer',
                                borderRadius: '4px',
                                padding: '4px 8px',
                                fontSize: '12px'
                              }}
                            >
                              删除
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', color: '#9ca3af', padding: '20px' }}>
                        <div style={{ fontSize: '16px', marginBottom: '4px' }}>📁</div>
                        <div>暂无文件，请点击上方按钮选择文件</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {errorMessage && <p style={{ color: 'red', marginTop: 12 }}>{errorMessage}</p>}
      {successMessage && <p style={{ color: 'green', marginTop: 12 }}>{successMessage}</p>}

      <div style={{ marginTop: 24 }}>
        <button onClick={handleSubmit} disabled={isSubmitting} style={{ padding: '8px 20px', background: '#1677ff', color: '#fff', border: '1px solid #1677ff', borderRadius: 4 }}>
          {isSubmitting ? '提交中...' : '提交'}
        </button>
        <Link style={{ marginLeft: 16 }} to={`/`}>返回</Link>
      </div>
      </div>
      
      {/* 弹窗组件 */}
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
}

export default AuditFormPage;


