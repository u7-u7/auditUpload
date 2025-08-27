@echo off
chcp 65001 >nul
echo ========================================
echo    快速安装脚本 - 使用国内镜像源
echo ========================================
echo.

echo 🚀 正在切换到国内镜像源...
npm config set registry https://registry.npmmirror.com

echo 📦 开始安装依赖...
npm install

if %errorlevel% equ 0 (
    echo.
    echo ✅ 安装成功！正在启动项目...
    echo.
    npm start
) else (
    echo.
    echo ❌ 安装失败，尝试清除缓存后重试...
    npm cache clean --force
    echo 请重新运行此脚本
)

pause





