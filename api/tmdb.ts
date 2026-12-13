import { handle } from '../server/tmdb.js';

export const config = { runtime: 'edge' };
export default (request: Request) => handle(request, process.env.TMDB_API_TOKEN);
