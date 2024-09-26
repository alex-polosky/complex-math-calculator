import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CheckboxCalculatorComponent } from './checkbox-calculator/checkbox-calculator.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CheckboxCalculatorComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'testapp';
}
