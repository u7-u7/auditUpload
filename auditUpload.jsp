<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>稽查所需资料上传</title>
    <link rel="stylesheet" href="${path}/seeyon/apps_res/audit/css/auditUpload.css">
</head>
<body>
    <div class="container">
        <!-- 查询页面 -->
        <input type="hidden" id="token" value="${token}"/>
        <div id="searchPage" class="search-page">
            <h2>稽查所需资料上传</h2>
            <form id="searchForm" class="search-form">
                <div class="search-input-group">
                    <input type="text" id="auditCode" name="auditCode" placeholder="请输入文件上传标识" required>
                    <button type="submit" id="searchBtn">查询</button>
                </div>
            </form>
            <div id="errorMessage" class="error-message" style="display: none;"></div>
            <p class="example-text">示例：项目测试88[2025]16号</p>
        </div>

        <!-- 上传表单页面 -->
        <div id="uploadPage" class="upload-page" style="display: none;">
            <h2>稽查所需资料上传</h2>
            
            <!-- 隐藏字段存储计划编号和文件上传标识 -->
            <input type="hidden" id="planCode" value="">
            <input type="hidden" id="uploadFlag" value="">
            
            <!-- 项目基本信息 -->
            <div class="project-info">
                <h3>项目基本信息</h3>
                <div class="info-grid">
                    <label>稽查编号</label>
                    <input type="text" id="auditCodeDisplay" readonly>
                    
                    <label class="required-label">稽查项目名称</label>
                    <input type="text" id="projectName" class="required-field" onblur="validateField(this, this.value)">
                </div>
            </div>

            <!-- 上传资料明细 -->
            <div class="upload-details">
                <div class="details-header">
                    <h3>上传资料明细</h3>
                    <div class="action-buttons">
                        <button type="button" id="addItemBtn">新建</button>
                        <button type="button" id="copySelectedBtn">复制</button>
                        <button type="button" id="deleteSelectedBtn">删除</button>
                        <button type="button" id="deleteAllBtn">删除全部</button>
                    </div>
                </div>
                
                <div id="itemsContainer" class="items-container">
                    <!-- 明细项目将在这里动态生成 -->
                </div>
            </div>

            <!-- 提交按钮 -->
            <div class="submit-section">
                <button type="button" id="submitBtn">提交</button>
                <button type="button" id="backBtn">返回</button>
            </div>
        </div>
    </div>

    <!-- 弹窗 -->
    <div id="modal" class="modal" style="display: none;">
        <div class="modal-content">
            <h3 id="modalTitle"></h3>
            <p id="modalMessage"></p>
            <div class="modal-actions">
                <button type="button" id="modalConfirmBtn">确定</button>
            </div>
        </div>
    </div>

    <script type="text/javascript" src="${path}/seeyon/apps_res/audit/js/auditUpload.js"></script>
</body>
</html>
