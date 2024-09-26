import { Component } from '@angular/core';
import * as math from 'mathjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button'; // Add this import
import { MatFormFieldModule } from '@angular/material/form-field'; // Add this import
import { MatInputModule } from '@angular/material/input'; // Add this import
import { MatCheckboxModule } from '@angular/material/checkbox'; // Add this import
import { MatTableModule } from '@angular/material/table'; // Add this import
import { MatSpinner } from '@angular/material/progress-spinner'; // Add this import

@Component({
  selector: 'app-checkbox-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatTableModule, MatSpinner],
  templateUrl: './checkbox-calculator.component.html',
  styleUrls: ['./checkbox-calculator.component.scss']
})
export class CheckboxCalculatorComponent {
  BASE = math.complex(-1, 1);
  numCheckboxes = 20;
  numPositive = 3;
  zeroPrecision = 1e-12;
  nearPrecision = 1e13;
  BASE_POWERS: any[] = [];
  checkboxes: boolean[] = Array(this.numCheckboxes).fill(false);
  result: string = '0';
  difference: string = '0';
  loading: boolean = false;
  inputComplex: string = '';

  constructor() {
    this.generateBasePowers();
  }

  generateBasePowers() {
    for (let n = this.numPositive + 1; n >= -(this.numCheckboxes - this.numPositive - 1); n--) {
      this.BASE_POWERS.push(math.pow(this.BASE, n));
    }
  }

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

  calculateResult() {
    let result = math.complex(0, 0);
    this.checkboxes.forEach((checked, index) => {
      if (checked) {
        result = math.add(result, math.pow(this.BASE, index - this.numPositive)) as math.Complex;
      }
    });
    const realPart = this.clampValue(result.re);
    const imagPart = this.clampValue(result.im);
    this.result = `${realPart} + ${imagPart}i`;
  }

  calculateDifference(inputComplex: any, resultComplex: any) {
    const difference = math.subtract(inputComplex, resultComplex);
    const realDiff = this.clampValue(difference.re);
    const imagDiff = this.clampValue(difference.im);
    this.difference = `${realDiff} + ${imagDiff}i`;
  }

  processInput() {
    this.loading = true;
    let targetComplex;
    try {
      targetComplex = math.complex(this.inputComplex);
    } catch (error) {
      alert('Please enter a valid complex number.');
      this.loading = false;
      return;
    }

    setTimeout(() => {
      const closestBinary = this.findClosestRepresentation(targetComplex);
      this.checkboxes = closestBinary.map(bit => bit === 1);
      this.loading = false;
      this.calculateResult();
      const resultComplex = this.binaryToComplex(closestBinary);
      this.calculateDifference(targetComplex, resultComplex);
    }, 100);
  }

  binaryToComplex(binaryRepresentation: number[]) {
    let result = math.complex(0, 0);
    binaryRepresentation.forEach((bit, index) => {
      if (bit === 1) {
        result = math.add(result, this.BASE_POWERS[index]);
      }
    });
    return result;
  }

  findClosestRepresentation(target: any) {
    const M = 4;
    const abs_base = math.abs(this.BASE);
    let abs_target = math.abs(target);
    let n = abs_target === 0 ? 0 : math.floor(math.log(abs_target * M) / math.log(abs_base as any)) + 1;

    const queue: {
        residual: any;
        coeffs: {
            k: number;
            a_k: number;
        }[];
        idx: number;
    }[] = [{ residual: target, coeffs: [], idx: 0 }];
    let bestCoefficients = null;
    let min_error = Infinity;

    while (queue.length > 0) {
      let { residual, coeffs, idx } = queue.shift()!;
      if (idx >= this.BASE_POWERS.length) {
        const error = math.abs(residual);
        if (error < min_error) {
          min_error = error;
          bestCoefficients = [...coeffs];
        }
        continue;
      }

      const bPower = this.BASE_POWERS[idx];
      queue.push({ residual, coeffs: [...coeffs, { k: (this.numPositive + 1) - idx, a_k: 0 }], idx: idx + 1 });
      queue.push({ residual: math.subtract(residual, bPower), coeffs: [...coeffs, { k: (this.numPositive + 1) - idx, a_k: 1 }], idx: idx + 1 });
    }

    if (bestCoefficients == null) {
      throw new Error("Cannot represent the number with the given precision.");
    }

    return bestCoefficients.slice(1).map(x => x.a_k);
  }
}