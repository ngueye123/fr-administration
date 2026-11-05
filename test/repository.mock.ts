//Ce fichier est pour éviter la répétition de la création de faux Repository
import { vi } from 'vitest';

//Faux Repository qui remplace la vraie base de données pendant les tests et des fausses fonctions (vi.fn) qui ne fait rien de réel
export const repositoryMockFactory = () => ({
  find: vi.fn(),
  findOne: vi.fn((entity) => entity),
  findBy: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
});