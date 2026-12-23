const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CONVENIENCE_FEE_RATE = 0.08; // 8% platform convenience fee

function getRowLetter(rowIndex) {
  return ROW_LETTERS[rowIndex] || `R${rowIndex + 1}`;
}

/**
 * Determine seat tier by row index relative to total rows.
 * Front rows (nearest screen): silver
 * Middle rows (best view): gold
 * Back rows (recliner/balcony): vip
 */
function getSeatTier(rowIndex, totalRows) {
  const vipRows = Math.max(1, Math.floor(totalRows * 0.2));
  const silverRows = Math.max(2, Math.floor(totalRows * 0.35));

  if (rowIndex >= totalRows - vipRows) return 'vip';
  if (rowIndex < silverRows) return 'silver';
  return 'gold';
}

function parseSeatId(seatId, totalRows, totalCols) {
  if (typeof seatId !== 'string') return null;
  const match = seatId.trim().toUpperCase().match(/^([A-Z])(\d{1,2})$/);
  if (!match) return null;

  const rowIndex = ROW_LETTERS.indexOf(match[1]);
  const colNumber = parseInt(match[2], 10);

  if (rowIndex < 0 || rowIndex >= totalRows) return null;
  if (colNumber < 1 || colNumber > totalCols) return null;

  return {
    seatId: `${match[1]}${colNumber}`,
    rowIndex,
    colIndex: colNumber - 1
  };
}

function calculateSeatPrice(seatId, showtime) {
  const parsed = parseSeatId(seatId, showtime.rows, showtime.cols);
  if (!parsed) return null;

  const tier = getSeatTier(parsed.rowIndex, showtime.rows);
  const price = showtime.tierPricing[tier] || showtime.tierPricing.gold || 250;

  return {
    seatId: parsed.seatId,
    tier,
    price
  };
}

function calculateBookingTotals(pricedSeats) {
  const subtotal = pricedSeats.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);
  const totalAmount = subtotal + convenienceFee;

  return { subtotal, convenienceFee, totalAmount };
}

function generateBookingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'IMV-';
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

module.exports = {
  ROW_LETTERS,
  CONVENIENCE_FEE_RATE,
  getRowLetter,
  getSeatTier,
  parseSeatId,
  calculateSeatPrice,
  calculateBookingTotals,
  generateBookingCode
};
