import { handle } from '../../server/tmdb';

export default (request: Request) => handle(request, process.env.TMDB_API_TOKEN);
export const config = { path: '/api/tmdb' };
