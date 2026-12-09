/** Estados admitidos por MarketplaceTransactionStatus del backend. */
export type MarketplaceTransactionStatus = 'RESERVADO' | 'COMPLETADO' | 'CANCELADO';

/** Representa una reserva o compra del marketplace. */
export interface MarketplaceTransaction {
    /** Identificador de la transacción. */
    transactionId: number;
    /** Identificador del artículo. */
    itemId: number;
    /** Identificador del comprador. */
    buyerId: number;
    /** Identificador del vendedor. */
    sellerId: number;
    /** Precio acordado al reservar. */
    amount: number;
    /** Estado actual de la transacción. */
    status: MarketplaceTransactionStatus;
    /** Fecha de creación de la reserva. */
    createdAt: string;
    /** Fecha de entrega, si se ha completado. */
    completedAt: string | null;
    /** Fecha de cancelación, si se ha cancelado. */
    cancelledAt: string | null;
}
