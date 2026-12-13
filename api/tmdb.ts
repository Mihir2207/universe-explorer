import { handle } from '../server/tmdb.js';

export const GET = (request: Request) => handle(request, process.env.TMDB_API_TOKEN);
