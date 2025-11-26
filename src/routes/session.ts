import '@fastify/cookie';
import type { FastifyInstance } from 'fastify';


export async function sessionRoute(server: FastifyInstance) {
	server.get('/session', async (request, reply) => {
		const sessionCookie = request.cookies.__session;

		if (!sessionCookie) {
			return reply.status(401).send({ error: 'Not authenticated' });
		}

		const unsigned = request.unsignCookie(sessionCookie);
		if (!unsigned.valid || !unsigned.value) {
			return reply.status(401).send({ error: 'Invalid session' });
		}

		return reply.send({ message: 'Session is valid' });
	});
}
