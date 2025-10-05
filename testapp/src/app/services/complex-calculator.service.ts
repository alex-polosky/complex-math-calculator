import { Injectable } from '@angular/core';
import * as math from 'mathjs';

export interface ComplexRepresentation {
  k: number;
  a_k: number;
}

@Injectable({
  providedIn: 'root'
})
export class ComplexCalculatorService {
  private BASE = math.complex(-1, 1);
  private zeroPrecision = 1e-12;
  private nearPrecision = 1e13;

  constructor() { }

  /**
   * Clamp value to handle floating point precision issues
   */
  clampValue(value: number): number {
    if (Math.abs(value) <= this.zeroPrecision) {
      return 0;
    }
    const roundedValue = Math.round(value * this.nearPrecision) / this.nearPrecision;
    if (Math.abs(roundedValue - value) < this.zeroPrecision) {
      return roundedValue;
    }
    return value;
  }

  /**
   * Find the closest binary representation of a complex number in base (-1+i)
   * @param target The complex number to represent
   * @param numPositive Number of positive powers (including 0, so 4 means powers 3,2,1,0)
   * @param numNegative Number of negative powers
   * @returns Array of coefficients (0 or 1) ordered from highest to lowest power
   */
  findClosestRepresentation(target: math.Complex, numPositive: number, numNegative: number): ComplexRepresentation[] {
    // Use the configured precision limits instead of calculating n
    const maxPower = numPositive - 1; // e.g., if numPositive=4, maxPower=3 (powers 3,2,1,0)
    const minPower = -numNegative;

    // Generate powers from high to low
    const powers_k: number[] = [];
    const b_powers: Map<number, math.Complex> = new Map();

    for (let k = maxPower; k >= minPower; k--) {
      powers_k.push(k);
      b_powers.set(k, math.pow(this.BASE, k) as math.Complex);
    }

    const queue: {
      residual: math.Complex;
      coeffs: ComplexRepresentation[];
      idx: number;
    }[] = [{ residual: target, coeffs: [], idx: 0 }];

    let bestCoefficients: ComplexRepresentation[] | null = null;
    let min_error = Infinity;

    while (queue.length > 0) {
      let { residual, coeffs, idx } = queue.shift()!;

      // Prune branches that already exceed our best error
      const currentError = Number(math.abs(residual));
      if (currentError > min_error && min_error < Infinity) {
        continue;
      }

      if (idx >= powers_k.length) {
        if (currentError < min_error) {
          min_error = currentError;
          bestCoefficients = [...coeffs];
        }
        continue;
      }

      const k = powers_k[idx];
      const bPower = b_powers.get(k)!;

      // Option 1: coefficient = 0
      queue.push({
        residual,
        coeffs: [...coeffs, { k, a_k: 0 }],
        idx: idx + 1
      });

      // Option 2: coefficient = 1
      queue.push({
        residual: math.subtract(residual, bPower) as math.Complex,
        coeffs: [...coeffs, { k, a_k: 1 }],
        idx: idx + 1
      });
    }

    if (bestCoefficients == null) {
      throw new Error("Cannot represent the number with the given precision.");
    }

    return bestCoefficients;
  }

  /**
   * Reconstruct a complex number from its binary representation
   */
  reconstructNumber(coefficients: ComplexRepresentation[]): math.Complex {
    let result = math.complex(0, 0);
    coefficients.forEach(({ k, a_k }) => {
      if (a_k === 1) {
        result = math.add(result, math.pow(this.BASE, k)) as math.Complex;
      }
    });
    return result;
  }

  /**
   * Format a complex number for display
   */
  formatComplex(c: math.Complex): string {
    const realPart = this.clampValue(c.re);
    const imagPart = this.clampValue(c.im);
    return `${realPart} + ${imagPart}i`;
  }
}
