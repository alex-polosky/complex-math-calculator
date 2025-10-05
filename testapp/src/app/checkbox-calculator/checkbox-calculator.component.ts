import { Component } from '@angular/core';
import * as math from 'mathjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { MatSpinner } from '@angular/material/progress-spinner';
import { ComplexCalculatorService } from '../services/complex-calculator.service';

@Component({
  selector: 'app-checkbox-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatGridListModule, MatInputModule, MatCheckboxModule, MatTableModule, MatSpinner],
  templateUrl: './checkbox-calculator.component.html',
  styleUrls: ['./checkbox-calculator.component.scss']
})
export class CheckboxCalculatorComponent {
  Math = Math;  // Make Math available in template
  numCheckboxes = 16;
  numPositive = 4;  // Updated to match Python reference (powers 3,2,1,0)
  numNegative = 12; // Updated to match Python reference (powers -1 to -16)
  checkboxes: boolean[] = Array(this.numCheckboxes).fill(false);
  result: string = '0';
  difference: string = '0';
  absoluteDistance: string = '0';
  loading: boolean = false;
  inputComplex: string = '';
  BASE_POWERS: math.Complex[] = [];
  resultsData = [
    { label: 'Sum of selected powers:', value: '0' },
    { label: 'Difference between input and sum:', value: '0' },
    { label: 'Absolute distance from target:', value: '0' }
  ];

  constructor(private calculatorService: ComplexCalculatorService) {
    this.updatePrecision();
  }

  toggleBit(index: number) {
    this.checkboxes[index] = !this.checkboxes[index];
    this.calculateResult();
  }

  updatePrecision() {
    this.numCheckboxes = this.numPositive + this.numNegative;
    this.checkboxes = Array(this.numCheckboxes).fill(false);
    this.generateBasePowers();
    this.calculateResult();
  }

  generateBasePowers() {
    const BASE = math.complex(-1, 1);
    this.BASE_POWERS = [];
    // Generate powers from numPositive-1 (e.g., 3) down to -numNegative (e.g., -16)
    for (let n = this.numPositive - 1; n >= -this.numNegative; n--) {
      this.BASE_POWERS.push(math.pow(BASE, n) as math.Complex);
    }
  }

  clampValue(value: number): number {
    return this.calculatorService.clampValue(value);
  }

  calculateResult() {
    // Build coefficients from checkboxes (highest power first)
    const coeffs = this.checkboxes.map((checked, index) => ({
      k: (this.numPositive - 1) - index,  // Maps index 0 to power 3, index 1 to power 2, etc.
      a_k: checked ? 1 : 0
    }));

    const resultComplex = this.calculatorService.reconstructNumber(coeffs);
    this.result = this.calculatorService.formatComplex(resultComplex);
    this.updateResultsData();
  }

  updateResultsData() {
    this.resultsData = [
      { label: 'Sum of selected powers:', value: this.result },
      { label: 'Difference between input and sum:', value: this.difference },
      { label: 'Absolute distance from target:', value: this.absoluteDistance }
    ];
  }

  processInput() {
    this.loading = true;
    let targetComplex;
    try {
      // Replace 'j' with 'i' to support both notations
      const normalizedInput = this.inputComplex.replace(/j/g, 'i');
      targetComplex = math.complex(normalizedInput);
    } catch (error) {
      alert('Please enter a valid complex number.');
      this.loading = false;
      return;
    }

    setTimeout(() => {
      const coeffs = this.calculatorService.findClosestRepresentation(
        targetComplex,
        this.numPositive,
        this.numNegative
      );

      // Convert coefficients to checkbox states
      // Coeffs are ordered from highest to lowest power
      this.checkboxes = coeffs.map(c => c.a_k === 1);

      this.loading = false;

      const resultComplex = this.calculatorService.reconstructNumber(coeffs);
      this.result = this.calculatorService.formatComplex(resultComplex);

      const difference = math.subtract(targetComplex, resultComplex) as math.Complex;
      this.difference = this.calculatorService.formatComplex(difference);

      const absDistance = math.abs(difference);
      this.absoluteDistance = absDistance.toString();
      this.updateResultsData();
    }, 100);
  }
}