/**
 * Calculates delivery charge based on Sri Lankan districts.
 * Colombo, Gampaha, Kalutara = LKR 300
 * Other districts = LKR 400
 */
export const calculateDeliveryCharge = (district: string): number => {
  if (!district) return 400;
  
  const normalized = district.trim().toLowerCase();
  const westernDistricts = ['colombo', 'gampaha', 'kalutara'];
  
  if (westernDistricts.includes(normalized)) {
    return 300;
  }
  return 400;
};

/**
 * Generates a unique order ID in the format: ATC-YYYYMMDD-XXXX
 * where XXXX is a random 4-character uppercase alphanumeric string.
 */
export const generateOrderId = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomPart = '';
  for (let i = 0; i < 4; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return `ATC-${year}${month}${day}-${randomPart}`;
};
