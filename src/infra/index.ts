import { barbeariaRepositoryDemo, reservaRepositoryDemo } from './demo/repositorios';
import { barbeariaRepositoryNeon, reservaRepositoryNeon } from './neon/repositorios';

/**
 * `npm run dev` usa dados locais (não há API no servidor do Vite); o build publicado usa o Neon.
 * `VITE_DADOS=demo` força dados locais também no build; `VITE_DADOS=neon` força a API.
 */
const usarDemo =
  import.meta.env.VITE_DADOS === 'demo' || (import.meta.env.DEV && import.meta.env.VITE_DADOS !== 'neon');

export const barbeariaRepository = usarDemo ? barbeariaRepositoryDemo : barbeariaRepositoryNeon;
export const reservaRepository = usarDemo ? reservaRepositoryDemo : reservaRepositoryNeon;
