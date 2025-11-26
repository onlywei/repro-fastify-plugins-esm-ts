import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import { sessionRoute } from './routes/session.ts';

const server = Fastify({
	logger: true,
	routerOptions: { ignoreTrailingSlash: true },
	trustProxy: true,
});

// Register cookie plugin with signing secret
server.register(cookie, {
	secret: process.env.SESSION_SECRET,
	parseOptions: {},
});

server.register(sessionRoute);

try {
	await server.listen({
		host: process.env.SERVER_HOST || 'localhost',
		port: 3000,
	});
} catch (err) {
	server.log.error(err);
	process.exit(1);
}
