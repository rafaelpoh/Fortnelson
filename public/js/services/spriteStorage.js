// Sprite Status LocalStorage Persistence Manager
// Manages key-value map: { [spriteId]: "desconhecido" | "encontrado" | "dominado" }

const SPRITE_STORAGE_KEY = 'fortnelson_sprites_status';

export const SPRITE_STATUS = {
  UNKNOWN: 'desconhecido',
  FOUND: 'encontrado',
  MASTERED: 'dominado'
};

/**
 * Recupera o objeto de status salvos no localStorage
 * @returns {Record<string, 'desconhecido' | 'encontrado' | 'dominado'>}
 */
export function getStoredSpriteStatuses() {
  try {
    const raw = localStorage.getItem(SPRITE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.error('[SpriteStorage] Erro ao carregar status do localStorage:', err);
    return {};
  }
}

/**
 * Persiste o objeto completo de status no localStorage
 * @param {Record<string, string>} statuses 
 */
export function saveSpriteStatuses(statuses) {
  try {
    localStorage.setItem(SPRITE_STORAGE_KEY, JSON.stringify(statuses));
  } catch (err) {
    console.error('[SpriteStorage] Erro ao salvar status no localStorage:', err);
  }
}

/**
 * Cruza a lista dinâmica da API com os status salvos no localStorage.
 * Atribui 'desconhecido' por padrão para novos sprites sem registro.
 * @param {Array<Object>} fetchedSprites 
 * @returns {Array<Object>}
 */
export function syncSpritesWithStorage(fetchedSprites) {
  if (!Array.isArray(fetchedSprites)) return [];

  const currentStatuses = getStoredSpriteStatuses();
  let storageNeedsUpdate = false;

  const syncedSprites = fetchedSprites.map(sprite => {
    const spriteId = sprite.id;
    const existingStatus = currentStatuses[spriteId];

    if (existingStatus && [SPRITE_STATUS.UNKNOWN, SPRITE_STATUS.FOUND, SPRITE_STATUS.MASTERED].includes(existingStatus)) {
      return { ...sprite, status: existingStatus };
    }

    // Atribuir status padrão 'desconhecido' para novos Sprites
    currentStatuses[spriteId] = SPRITE_STATUS.UNKNOWN;
    storageNeedsUpdate = true;
    return { ...sprite, status: SPRITE_STATUS.UNKNOWN };
  });

  if (storageNeedsUpdate) {
    saveSpriteStatuses(currentStatuses);
  }

  return syncedSprites;
}

/**
 * Transita o estado de um Sprite em ciclo:
 * "desconhecido" ➔ "encontrado" ➔ "dominado" ➔ "desconhecido"
 * @param {string} spriteId 
 * @returns {'desconhecido' | 'encontrado' | 'dominado'} Novo status atribuído
 */
export function cycleSpriteStatus(spriteId) {
  const currentStatuses = getStoredSpriteStatuses();
  const currentStatus = currentStatuses[spriteId] || SPRITE_STATUS.UNKNOWN;

  let nextStatus = SPRITE_STATUS.UNKNOWN;
  if (currentStatus === SPRITE_STATUS.UNKNOWN) {
    nextStatus = SPRITE_STATUS.FOUND;
  } else if (currentStatus === SPRITE_STATUS.FOUND) {
    nextStatus = SPRITE_STATUS.MASTERED;
  } else {
    nextStatus = SPRITE_STATUS.UNKNOWN;
  }

  currentStatuses[spriteId] = nextStatus;
  saveSpriteStatuses(currentStatuses);
  return nextStatus;
}
