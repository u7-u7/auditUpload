import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProjectInfo } from '../services/api';

function AuditUploadPage() {
  const [auditCode, setAuditCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  async function handleSearch(event) {
    event.preventDefault();
    if (!auditCode.trim()) {
      setErrorMessage('请输入计划编号');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const project = await fetchProjectInfo(auditCode.trim());
      
      // 检查返回的code是否为0，如果是0则不跳转
      if (project.code === 0) {
        setErrorMessage('未找到数据，请确认计划编号是否正确');
        return;
      }
      
      // 兼容中文键返回：计划编号 -> planCode，稽查编号 -> auditCode，项目名称 -> projectName，文件上传标识 -> uploadFlag
      const projectName = project?.projectName || '';
      const planCode = project?.planCode || auditCode.trim();
      const auditCodeValue = project?.auditCode || '';
      const flag = project?.uploadFlag || '';
      const departList = project?.departList || [];
      
      // 将部门列表编码后传递到URL参数
      const departListParam = encodeURIComponent(JSON.stringify(departList));
      navigate(`/upload-form?planCode=${encodeURIComponent(planCode)}&auditCode=${encodeURIComponent(auditCodeValue)}&name=${encodeURIComponent(projectName)}&flag=${encodeURIComponent(flag)}&departList=${departListParam}`);
          } catch (error) {
        setErrorMessage('未查询到稽查项目，请确认计划编号或稍后再试');
      } finally {
      setIsLoading(false);
    }
  }

  return (
    <div style={{ padding: 48, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h2 style={{ marginBottom: 32 }}>稽查项目资料上传</h2>
      <form onSubmit={handleSearch} style={{ width: '100%', maxWidth: 600 }}>
        <div style={{ display: 'flex' }}>
          <input
            type="text"
            placeholder="请输入计划编号"
            value={auditCode}
            onChange={(e) => setAuditCode(e.target.value)}
            style={{ flex: 1, padding: '12px 16px', fontSize: 16, border: '1px solid #d9d9d9', borderRight: 'none', borderRadius: '8px 0 0 8px' }}
          />
          <button type="submit" disabled={isLoading} style={{ padding: '0 20px', fontSize: 16, borderRadius: '0 8px 8px 0', border: '1px solid #1677ff', background: '#1677ff', color: '#fff' }}>
            {isLoading ? '查询中...' : '查询'}
          </button>
        </div>
      </form>
      {errorMessage && <p style={{ color: 'red', marginTop: 12 }}>{errorMessage}</p>}
      <p style={{ marginTop: 16, color: '#888' }}>示例：JC2024001</p>
    </div>
  );
}

export default AuditUploadPage;


