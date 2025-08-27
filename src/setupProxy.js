const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
	app.use(
		'/seeyon',
		createProxyMiddleware({
			target: 'http://localhost:8190',
			changeOrigin: true,
			secure: false,
		})
	);
};


