@echo off
chcp 65001 >nul
echo ========================================
echo    荣盛稽查管理系统启动脚本
echo ========================================
echo.

echo 正在检查Node.js环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未检测到Node.js，请先安装Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js环境正常
echo.

echo 正在检查npm环境...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：npm不可用
    pause
    exit /b 1
)

echo ✅ npm环境正常
echo.

:install_choice
echo 请选择安装方式：
echo 1. 使用默认npm源安装（可能较慢）
echo 2. 使用国内镜像源安装（推荐）
echo 3. 使用cnpm安装（最快）
echo 4. 使用yarn安装
echo.
set /p choice="请输入选择 (1-4): "

if "%choice%"=="1" goto npm_default
if "%choice%"=="2" goto npm_mirror
if "%choice%"=="3" goto cnpm_install
if "%choice%"=="4" goto yarn_install
echo 无效选择，请重新输入
goto install_choice

:npm_default
echo.
echo 使用默认npm源安装...
npm install
if %errorlevel% equ 0 goto start_dev
goto install_failed

:npm_mirror
echo.
echo 切换到国内镜像源...
npm config set registry https://registry.npmmirror.com
echo 开始安装依赖...
npm install
if %errorlevel% equ 0 goto start_dev
goto install_failed

:cnpm_install
echo.
echo 安装cnpm...
npm install -g cnpm --registry=https://registry.npmmirror.com
if %errorlevel% neq 0 (
    echo ❌ cnpm安装失败，尝试其他方式
    goto npm_mirror
)
echo 使用cnpm安装依赖...
cnpm install
if %errorlevel% equ 0 goto start_dev
goto install_failed

:yarn_install
echo.
echo 安装yarn...
npm install -g yarn
if %errorlevel% neq 0 (
    echo ❌ yarn安装失败，尝试其他方式
    goto npm_mirror
)
echo 使用yarn安装依赖...
yarn install
if %errorlevel% equ 0 goto start_dev
goto install_failed

:install_failed
echo.
echo ❌ 依赖安装失败，尝试清除缓存后重试...
npm cache clean --force
echo 请手动运行以下命令之一：
echo   npm install
echo   cnpm install
echo   yarn install
pause
exit /b 1

:start_dev
echo.
echo ✅ 依赖安装完成！
echo.
echo 正在启动开发服务器...
echo 系统将在浏览器中自动打开
echo.
npm start
pause
