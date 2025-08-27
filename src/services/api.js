import axios from 'axios';

const PROJECT_INFO_URL = '/seeyon/rest/capext/getMessageByCode';

export async function fetchProjectInfo(planCode) {
	if (!planCode) {
		throw new Error('planCode is required');
	}

	// Java 接口：POST JSON { code } 到 /seeyon/rest/capext/getMessageByCode
	const response = await axios.post(
		PROJECT_INFO_URL,
		{ code: planCode },
		{ headers: { 'Content-Type': 'application/json' } }
	);

	// 兼容多种返回结构：
	// 1) { code: 1, data: [ { "项目名称": "..", "稽查编号": ".." } ] }
	// 2) { data: { auditCode, projectName } }
	// 3) headers 返回 code/name
	const headers = response && response.headers ? response.headers : {};
	const headerCode = headers['code'] || headers['x-code'] || null;
	const headerName = headers['name'] || headers['x-name'] || null;

	const body = response && response.data ? response.data : null;
	const responseCode = body && typeof body === 'object' ? (body.code ?? 0) : 0;
	let bodyData = body && typeof body === 'object' ? (body.data ?? body) : {};

	// 如果 data 是数组，取第一项
	if (Array.isArray(bodyData)) {
		bodyData = bodyData[0] || {};
	}

	// 解析字段：优先中文键
	const parsedPlanCode =
		bodyData['计划编号'] || bodyData['planCode'] || bodyData['code'] || headerCode || planCode || '';
	const parsedAuditCode =
		bodyData['稽查编号'] || bodyData['auditCode'] || bodyData['auditCode'] || '';
	const parsedProjectName =
		bodyData['项目名称'] || bodyData['projectName'] || bodyData['name'] || headerName || '';
	const parsedUploadFlag =
		bodyData['文件上传标识'] || bodyData['uploadFlag'] || '';

	// 解析部门列表
	const departList = bodyData['departList'] || bodyData['departmentList'] || bodyData['departments'] || [];
	
	return { 
		planCode: parsedPlanCode, 
		auditCode: parsedAuditCode,
		projectName: parsedProjectName, 
		uploadFlag: parsedUploadFlag,
		departList: departList,
		code: responseCode,
		success: responseCode !== 0
	};
}

export async function fetchRestToken() {
	// 根据提供的接口文档：POST /seeyon/rest/token，Body 为 JSON
	const body = {
		userName: 'xiao',
		password: 'c551e24d-9256-4223-bc07-920cf6c23cd6',
		loginName: 'long',
	};
	const resp = await axios.post('/seeyon/rest/token', body, {
		headers: { 'Content-Type': 'application/json' },
	});
	// 返回值中的 id 字段即 token
	return resp?.data?.id || resp?.data?.token || '';
}

export async function uploadFile(files) {
	if (!files) {
		throw new Error('file(s) is required');
	}

	const fileArray = Array.isArray(files) ? files : (files instanceof FileList ? Array.from(files) : [files]);

	async function uploadSingle(file) {
		const formData = new FormData();
		formData.append('file', file);

		// 获取 token：/seeyon/rest/token
		const token = await fetchRestToken();
		const firstSave = true;
		const url = `/seeyon/rest/attachment?token=${encodeURIComponent(token)}&firstSave=${firstSave}`;

		const response = await axios.post(url, formData, {
			headers: { 'Content-Type': 'multipart/form-data' },
		});

		// 兼容多种返回结构：优先从 atts[0] 中解析 id/filename/fileUrl
		const body = response?.data ?? {};
		let atts = [];
		if (Array.isArray(body.atts)) {
			atts = body.atts;
		} else if (body.atts && typeof body.atts === 'object') {
			atts = Object.values(body.atts);
		}
		const first = atts && atts.length > 0 ? atts[0] : {};
		const fileId = first.id || body.id || '';
		const fileName = first.filename || first.fileName || body.fileName || file.name;
		const fileUrl = first.fileUrl || first.url || body.url || '';

		return {
			raw: response?.data,
			fileId,
			fileName,
			fileUrl: fileUrl,
		};
	}

	const results = [];
	for (const f of fileArray) {
		// 顺序上传，避免并发 token/会话问题
		// eslint-disable-next-line no-await-in-loop
		const r = await uploadSingle(f);
		results.push(r);
	}
	return results;
}

export async function submitAuditData(payload) {
	// 发送 JSON，便于后端使用 JSONObject 接收
	const response = await axios.post(`/seeyon/rest/capext/updateDataFormByCode`, payload || {}, {
		headers: { 'Content-Type': 'application/json' },
	});
	
	const responseData = response?.data ?? {};
	const code = responseData.code ?? 0;
	const message = responseData.msg ?? responseData.message ?? '';
	
	return {
		success: code !== 1,
		code: code,
		message: message,
		data: responseData.data ?? responseData
	};
}

export default {
	fetchProjectInfo,
	uploadFile,
	submitAuditData,
	fetchRestToken,
};


