import type { MarketplaceTransaction } from './MarketplaceTransaction';

/** Datos que necesita el backend para crear una reserva como administrador. */
export type MarketplaceTransactionInput = Pick<MarketplaceTransaction, 'itemId' | 'buyerId'>;
