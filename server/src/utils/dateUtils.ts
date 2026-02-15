import { Decimal } from '@prisma/client/runtime/library';

export const calculateNights = (checkIn: Date, checkOut: Date): number => {
  const diffTime = checkOut.getTime() - checkIn.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const calculatePrice = (
  checkIn: Date,
  checkOut: Date,
  pricePerNight: Decimal,
  pricePerWeek?: Decimal | null,
  pricePerMonth?: Decimal | null,
  cleaningFee?: Decimal | null
): {
  numberOfNights: number;
  nightlyRate: Decimal;
  subtotal: Decimal;
  cleaningFeeAmount: Decimal;
  totalPrice: Decimal;
} => {
  const numberOfNights = calculateNights(checkIn, checkOut);

  let nightlyRate: Decimal;

  if (pricePerMonth && numberOfNights >= 28) {
    // Use monthly rate divided by 30 for per-night calculation
    nightlyRate = new Decimal(pricePerMonth.toString()).div(30);
  } else if (pricePerWeek && numberOfNights >= 7) {
    // Use weekly rate divided by 7 for per-night calculation
    nightlyRate = new Decimal(pricePerWeek.toString()).div(7);
  } else {
    nightlyRate = new Decimal(pricePerNight.toString());
  }

  const subtotal = nightlyRate.mul(numberOfNights);
  const cleaningFeeAmount = cleaningFee
    ? new Decimal(cleaningFee.toString())
    : new Decimal(0);
  const totalPrice = subtotal.add(cleaningFeeAmount);

  return {
    numberOfNights,
    nightlyRate,
    subtotal,
    cleaningFeeAmount,
    totalPrice,
  };
};

export const datesOverlap = (
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean => {
  return start1 < end2 && start2 < end1;
};
