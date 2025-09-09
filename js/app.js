document.addEventListener('DOMContentLoaded', function() {
    // 元素获取
    const passwordContainer = document.getElementById('password-container');
    const mainContainer = document.getElementById('main-container');
    const passwordInput = document.getElementById('password-input');
    const passwordSubmit = document.getElementById('password-submit');
    const linkInput = document.getElementById('link-input');
    const parseButton = document.getElementById('parse-button');
    const resultContainer = document.getElementById('result-container');
    const loadingContainer = document.getElementById('loading-container');
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    const videoTitle = document.getElementById('video-title');
    const coverImage = document.getElementById('cover-image');
    const videoSource = document.getElementById('video-source');
    const videoPlayer = document.getElementById('video-player');
    const downloadCover = document.getElementById('download-cover');
    const downloadVideo = document.getElementById('download-video');
    
    // 确保加载容器在初始状态下是隐藏的
    loadingContainer.classList.add('hidden');

    // 密码验证
    const correctPassword = '123456';
    
    passwordSubmit.addEventListener('click', function() {
        validatePassword();
    });

    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            validatePassword();
        }
    });

    function validatePassword() {
        const password = passwordInput.value.trim();
        
        if (password === correctPassword) {
            passwordContainer.classList.add('hidden');
            mainContainer.classList.remove('hidden');
            // 存储验证状态到本地存储，有效期1小时
            const expiryTime = Date.now() + 3600000; // 1小时 = 3600000毫秒
            localStorage.setItem('passwordVerified', expiryTime);
        } else {
            alert('密码错误，请重试！');
            passwordInput.value = '';
            passwordInput.focus();
        }
    }

    // 检查是否已验证密码
    function checkPasswordVerification() {
        const verifiedUntil = localStorage.getItem('passwordVerified');
        
        if (verifiedUntil && parseInt(verifiedUntil) > Date.now()) {
            // 验证有效
            passwordContainer.classList.add('hidden');
            mainContainer.classList.remove('hidden');
        } else {
            // 验证无效或已过期
            localStorage.removeItem('passwordVerified');
            passwordContainer.classList.remove('hidden');
            mainContainer.classList.add('hidden');
        }
    }

    // 页面加载时检查密码验证状态
    checkPasswordVerification();

    // 链接解析
    parseButton.addEventListener('click', function() {
        parseLink();
    });

    linkInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            parseLink();
        }
    });

    function parseLink() {
        const inputText = linkInput.value.trim();
        if (!inputText) {
            showError('请输入分享链接');
            return;
        }

        // 使用正则表达式提取链接
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const matches = inputText.match(urlRegex);

        if (!matches || matches.length === 0) {
            showError('未找到有效链接，请检查输入');
            return;
        }

        const extractedUrl = matches[0];
        // 移除可能的结尾标点符号
        const cleanUrl = extractedUrl.replace(/[.,;!?]$/, '');
        
        // 开始解析
        startParsing(cleanUrl);
    }

    function startParsing(url) {
        // 显示加载状态
        resultContainer.classList.add('hidden');
        errorContainer.classList.add('hidden');
        loadingContainer.classList.remove('hidden');

        // 构建API请求URL
        // 注意：实际使用时需要替换为真实的API密钥
        const apiKey = 'a7c75eaf0c9048f28dd639ab8f5e2ec7'; // 这里需要替换为实际的API密钥
        const apiUrl = `https://api.guijianpan.com/waterRemoveDetail/xxmQsyByAk?ak=${apiKey}&link=${encodeURIComponent(url)}`;

        // 发送API请求
        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                loadingContainer.classList.add('hidden');
                
                if (data.code === '10000' && data.content && data.content.success) {
                    // 解析成功
                    displayResult(data.content);
                } else {
                    // 解析失败
                    showError(data.msg || '解析失败，请检查链接是否正确');
                }
            })
            .catch(error => {
                loadingContainer.classList.add('hidden');
                showError('网络错误，请稍后再试');
                console.error('API请求错误:', error);
            });
    }

    function displayResult(content) {
        // 获取并显示标题
        const title = content.title || '无标题';
        videoTitle.textContent = title;
        
        // 保存标题用于下载文件命名
        downloadCover.dataset.title = title;
        downloadVideo.dataset.title = title;
        
        // 显示封面
        if (content.cover) {
            coverImage.src = content.cover;
            coverImage.alt = title || '视频封面';
            downloadCover.dataset.url = content.cover;
            downloadCover.disabled = false;
        } else {
            coverImage.src = '';
            coverImage.alt = '无封面';
            downloadCover.disabled = true;
        }
        
        // 显示视频
        if (content.url) {
            videoSource.src = content.url;
            videoPlayer.load();
            downloadVideo.dataset.url = content.url;
            downloadVideo.disabled = false;
        } else {
            videoSource.src = '';
            videoPlayer.load();
            downloadVideo.disabled = true;
        }
        
        // 显示结果容器
        resultContainer.classList.remove('hidden');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorContainer.classList.remove('hidden');
        loadingContainer.classList.add('hidden');
    }

    // 下载功能
    downloadCover.addEventListener('click', function() {
        if (this.dataset.url) {
            // 使用视频标题作为文件名，添加.jpg扩展名
            const fileName = (this.dataset.title || '封面') + '.jpg';
            // 替换文件名中的非法字符
            const safeFileName = getSafeFileName(fileName);
            downloadFile(this.dataset.url, safeFileName);
        }
    });

    downloadVideo.addEventListener('click', function() {
        if (this.dataset.url) {
            // 使用视频标题作为文件名，添加.mp4扩展名
            const fileName = (this.dataset.title || '视频') + '.mp4';
            // 替换文件名中的非法字符
            const safeFileName = getSafeFileName(fileName);
            downloadFile(this.dataset.url, safeFileName);
        }
    });
    
    // 处理文件名，移除不允许的字符
    function getSafeFileName(fileName) {
        // 替换Windows文件系统不允许的字符: \ / : * ? " < > |
        return fileName.replace(/[\\/:*?"<>|]/g, '_');
    }

    function downloadFile(url, fileName) {
        // 显示加载状态
        loadingContainer.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        
        // 设置超时保护，确保加载状态不会一直显示
        const loadingTimeout = setTimeout(() => {
            loadingContainer.classList.add('hidden');
            resultContainer.classList.remove('hidden');
        }, 30000); // 30秒超时保护
        
        // 使用fetch获取文件内容
        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.blob();
            })
            .then(blob => {
                // 清除超时保护
                clearTimeout(loadingTimeout);
                
                // 创建blob链接
                const blobUrl = URL.createObjectURL(blob);
                
                // 创建一个隐藏的a标签用于下载
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = blobUrl;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                
                // 清理
                setTimeout(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(blobUrl);
                    loadingContainer.classList.add('hidden');
                    resultContainer.classList.remove('hidden');
                }, 1000); // 增加延迟，确保下载开始
            })
            .catch(error => {
                // 清除超时保护
                clearTimeout(loadingTimeout);
                
                console.error('下载文件时出错:', error);
                showError('下载文件时出错，请稍后再试');
                loadingContainer.classList.add('hidden');
                resultContainer.classList.remove('hidden');
            });
    }
});